import { NextRequest, NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';
import { getUserFromRequest } from '@/lib/auth';

// POST /api/workers/toggle — Toggle worker online/offline + update GPS
// workerId always comes from the JWT — never from request body
export async function POST(req: NextRequest) {
  try {
    const jwt = await getUserFromRequest(req.cookies);
    if (!jwt?.sub) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }
    if (jwt.userType !== 'worker') {
      return NextResponse.json({ success: false, error: 'Only workers can toggle availability' }, { status: 403 });
    }

    const body = await req.json();
    const { isOnline, latitude, longitude } = body;

    const updateData: Record<string, unknown> = {
      is_online: isOnline,
      updated_at: new Date().toISOString(),
    };

    if (isOnline && latitude && longitude) {
      updateData.latitude = latitude;
      updateData.longitude = longitude;
      updateData.last_online_at = new Date().toISOString();
    }

    let onlineCount = isOnline ? 1 : 0;
    try {
      const supabase = getSupabase();

      // Check if weekly liveness verification is required before going online (RSK-07 / T-23)
      if (isOnline && !jwt.sub.startsWith('local-')) {
        const { data: wp } = await supabase
          .from('worker_profiles')
          .select('last_liveness_verified_at')
          .eq('id', jwt.sub)
          .single();

        if (wp?.last_liveness_verified_at) {
          const daysSince = (Date.now() - new Date(wp.last_liveness_verified_at).getTime()) / 86400000;
          if (daysSince >= 7) {
            return NextResponse.json({
              success: false,
              error: 'Weekly liveness verification required before going online',
              requiresLiveness: true,
            }, { status: 403 });
          }
        }
      }

      if (!jwt.sub.startsWith('local-')) {
        await supabase
          .from('worker_profiles')
          .update(updateData)
          .eq('id', jwt.sub);
      }

      const { count } = await supabase
        .from('worker_profiles')
        .select('id', { count: 'exact', head: true })
        .eq('is_online', true);
      if (typeof count === 'number') onlineCount = count;
    } catch {
      // Resilient fallback when Supabase is unreachable
    }

    return NextResponse.json({
      success: true,
      data: {
        isOnline,
        onlineCount,
        message: isOnline ? 'You are now online! Jobs will be sent to you.' : 'You are offline.',
      },
    });
  } catch (error) {
    console.error('[workers/toggle error]', error);
    return NextResponse.json({ success: false, error: 'Failed to toggle status' }, { status: 500 });
  }
}

// GET — Get online worker count (public, no auth needed)
export async function GET() {
  try {
    const supabase = getSupabase();
    const { count } = await supabase
      .from('worker_profiles')
      .select('id', { count: 'exact', head: true })
      .eq('is_online', true);

    return NextResponse.json({ success: true, data: { onlineCount: count || 0 } });
  } catch {
    return NextResponse.json({ success: false, data: { onlineCount: 0 } });
  }
}
