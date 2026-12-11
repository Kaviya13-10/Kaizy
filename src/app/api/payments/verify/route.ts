import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { getUserFromRequest } from '@/lib/auth';
import { createNotification } from '@/lib/push-server';
import crypto from 'crypto';

// ═══════════════════════════════════════
// POST /api/payments/verify — Verify Razorpay payment
// ═══════════════════════════════════════

export async function POST(req: NextRequest) {
  try {
    const jwt = await getUserFromRequest(req.cookies);
    if (!jwt?.sub) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    const { bookingId, orderId, paymentId, signature } = await req.json();

    const { data: existingBooking } = await supabaseAdmin
      .from('bookings')
      .select('id, hirer_id, worker_id')
      .eq('id', bookingId)
      .single();

    if (!existingBooking) {
      return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 });
    }
    if (existingBooking.hirer_id !== jwt.sub && existingBooking.worker_id !== jwt.sub) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      console.error('[CRITICAL] RAZORPAY_KEY_SECRET is not configured');
      return NextResponse.json({ success: false, error: 'Payment gateway configuration error' }, { status: 500 });
    }

    // Verify Razorpay signature
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    if (expectedSignature !== signature) {
      return NextResponse.json({ success: false, error: 'Payment verification failed' }, { status: 400 });
    }

    // Update booking
    const { data: booking } = await supabaseAdmin
      .from('bookings')
      .update({
        razorpay_payment_id: paymentId,
        payment_status: 'captured',
      })
      .eq('id', bookingId)
      .select()
      .single();

    // Notify worker about payment
    if (booking?.worker_id) {
      await createNotification(
        booking.worker_id,
        'PAYMENT_RECEIVED',
        `💰 ₹${booking.net_to_worker} payment secured!`,
        `Payment will be released after job completion.`,
        { bookingId, amount: booking.net_to_worker }
      );
    }

    // Add to earnings ledger
    if (booking) {
      await supabaseAdmin.from('earnings').insert({
        worker_id: booking.worker_id,
        booking_id: bookingId,
        amount: booking.net_to_worker,
        type: 'job_payment',
        status: 'pending',
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Payment verified successfully',
    });
  } catch (error) {
    console.error('[payments/verify error]', error);
    return NextResponse.json({ success: false, error: 'Verification failed' }, { status: 500 });
  }
}
