import { NextRequest, NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';
import { getUserFromRequest } from '@/lib/auth';

// ═══════════════════════════════════════
// POST /api/payments/create-order — Create Razorpay order
// ═══════════════════════════════════════

export async function POST(req: NextRequest) {
  try {
    const jwt = await getUserFromRequest(req.cookies);
    if (!jwt?.sub) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    const { bookingId } = await req.json();
    if (!bookingId) {
      return NextResponse.json({ success: false, error: 'bookingId is required' }, { status: 400 });
    }
    const supabaseAdmin = getSupabase();

    const { data: booking } = await supabaseAdmin
      .from('bookings')
      .select('*')
      .eq('id', bookingId)
      .single();

    if (!booking) {
      return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 });
    }
    if (booking.hirer_id !== jwt.sub) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const amountPaise = Math.round(booking.total_amount * 100);

    // Create Razorpay order
    const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64');

    const rzpResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: { 'Authorization': `Basic ${auth}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt: `kaizy_${bookingId.substring(0, 8)}`,
        notes: { bookingId, hirerId: booking.hirer_id, workerId: booking.worker_id },
      }),
    });

    const order = await rzpResponse.json();

    if (order.error) {
      console.error('[razorpay error]', order.error);
      return NextResponse.json({ success: false, error: 'Payment setup failed' }, { status: 500 });
    }

    // Update booking with order ID
    await supabaseAdmin
      .from('bookings')
      .update({ razorpay_order_id: order.id, payment_status: 'order_created' })
      .eq('id', bookingId);

    return NextResponse.json({
      success: true,
      data: {
        orderId: order.id,
        amount: amountPaise,
        currency: 'INR',
        keyId: process.env.RAZORPAY_KEY_ID,
      },
    });
  } catch (error) {
    console.error('[payments/create-order error]', error);
    return NextResponse.json({ success: false, error: 'Payment creation failed' }, { status: 500 });
  }
}
