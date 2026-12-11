import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { getUserFromRequest } from '@/lib/auth';
import { createNotification } from '@/lib/push-server';

// ════════════════════════════════════════════════════════════
// POST /api/payments/release
// Releases escrow payment to worker upon hirer confirmation
// ════════════════════════════════════════════════════════════

export async function POST(req: NextRequest) {
  try {
    const jwt = await getUserFromRequest(req.cookies);
    if (!jwt?.sub) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { bookingId } = body;

    if (!bookingId) {
      return NextResponse.json({ success: false, error: 'bookingId is required' }, { status: 400 });
    }

    const { data: booking, error: fetchErr } = await supabaseAdmin
      .from('bookings')
      .select('id, hirer_id, worker_id, status, payment_status, net_to_worker, total_amount, jobs(hirer_id)')
      .eq('id', bookingId)
      .single();

    if (fetchErr || !booking) {
      return NextResponse.json({ success: false, error: 'Booking not found' }, { status: 404 });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const hirerId = booking.hirer_id || (booking as any).jobs?.hirer_id;
    if (hirerId !== jwt.sub) {
      return NextResponse.json({ success: false, error: 'Only the hirer can release payment' }, { status: 403 });
    }

    if (booking.payment_status === 'released') {
      return NextResponse.json({
        success: true,
        alreadyReleased: true,
        message: 'Payment already released',
      });
    }

    const nowIso = new Date().toISOString();

    const { error: updateErr } = await supabaseAdmin
      .from('bookings')
      .update({
        status: 'completed',
        payment_status: 'released',
        completed_at: nowIso,
        updated_at: nowIso,
      })
      .eq('id', bookingId);

    if (updateErr) {
      console.error('[payments/release update error]', updateErr);
      return NextResponse.json({ success: false, error: 'Failed to release payment' }, { status: 500 });
    }

    const payoutAmount = Number(booking.net_to_worker) || Number(booking.total_amount) || 0;

    if (booking.worker_id && payoutAmount > 0) {
      await supabaseAdmin
        .from('earnings')
        .update({ status: 'released', updated_at: nowIso })
        .eq('booking_id', bookingId);

      await createNotification(
        booking.worker_id,
        'PAYMENT_RECEIVED',
        `💰 ₹${payoutAmount} released to your UPI!`,
        `Hirer confirmed job completion. Payout is on the way.`,
        { bookingId, amount: payoutAmount }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        bookingId,
        amount: payoutAmount,
        paymentStatus: 'released',
        releasedAt: nowIso,
      },
    });
  } catch (error) {
    console.error('[payments/release error]', error);
    return NextResponse.json({ success: false, error: 'Failed to release payment' }, { status: 500 });
  }
}
