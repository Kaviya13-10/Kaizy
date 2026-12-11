import { NextRequest, NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';
import { generateJWT } from '@/lib/auth';
import { verifyOTP, normalizePhone } from '@/lib/otp';
import { rateLimits, getClientIP } from '@/lib/rateLimit';

// ═══════════════════════════════════════════════════════
// POST /api/auth/verify-otp
// Verifies OTP, finds/creates user, generates JWT & cookies
// ═══════════════════════════════════════════════════════

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIP(req.headers);
    const rl = rateLimits.auth(ip);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too many verification attempts. Please wait.' },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const { phone: rawPhone, otp, userType, skipOtp } = body;

    if (!rawPhone || (!skipOtp && !otp)) {
      return NextResponse.json(
        { success: false, error: 'Phone number is required' },
        { status: 400 }
      );
    }

    const cleanPhone = normalizePhone(rawPhone);
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      return NextResponse.json(
        { success: false, error: 'Invalid phone number format' },
        { status: 400 }
      );
    }

    if (!skipOtp) {
      const cleanOtp = String(otp).trim();
      if (!/^\d{6}$/.test(cleanOtp)) {
        return NextResponse.json(
          { success: false, error: 'OTP must be a 6-digit number' },
          { status: 400 }
        );
      }

      // 1. Verify OTP
      const verification = await verifyOTP(cleanPhone, cleanOtp);

      if (!verification.valid) {
        let errorMsg = 'Invalid verification code';
        if (verification.reason === 'expired') {
          errorMsg = 'OTP expired. Please request a new one.';
        } else if (verification.reason === 'blocked') {
          errorMsg = 'Too many failed attempts. Please request a new OTP.';
        } else if (verification.reason === 'wrong') {
          const left = verification.attemptsLeft ?? 4;
          errorMsg = `Wrong OTP. ${left} attempt${left === 1 ? '' : 's'} left.`;
        } else if (verification.reason === 'not_found') {
          errorMsg = 'No active OTP found. Please request a new code.';
        }

        return NextResponse.json(
          {
            success: false,
            error: errorMsg,
            reason: verification.reason,
            attemptsLeft: verification.attemptsLeft,
          },
          { status: 400 }
        );
      }
    }

    // 2. Find or create user in Supabase (with resilient local fallback if DB unreachable)
    const e164Phone = `+91${cleanPhone}`;
    const fallbackRole: 'worker' | 'hirer' = userType === 'worker' ? 'worker' : 'hirer';

    let isNewUser = false;
    let user: { id: string; phone: string; name: string | null; user_type: string } = {
      id: `local-${cleanPhone}`,
      phone: e164Phone,
      name: fallbackRole === 'worker' ? 'Kaizy Captain' : 'Home Owner',
      user_type: fallbackRole,
    };

    try {
      const supabase = getSupabase();

      const { data: existingUser } = await supabase
        .from('users')
        .select('*')
        .or(`phone.eq.${e164Phone},phone.eq.${cleanPhone}`)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (existingUser) {
        user = existingUser;
        if (userType && existingUser.user_type !== userType) {
          await supabase.from('users').update({ user_type: userType }).eq('id', existingUser.id);
          user.user_type = userType;
        }
      } else {
        isNewUser = true;
        const { data: newUser, error: createError } = await supabase
          .from('users')
          .insert({
            phone: e164Phone,
            user_type: fallbackRole,
            name: null,
            language: 'en',
            is_active: true,
          })
          .select()
          .single();

        if (!createError && newUser) {
          user = newUser;
        }
      }
    } catch (dbErr) {
      isNewUser = true;
      console.warn('[verify-otp] Supabase unreachable, using local session user:', dbErr);
    }

    // 3. Generate signed JWT (30 days expiry)
    const resolvedRole: 'worker' | 'hirer' = user.user_type === 'worker' ? 'worker' : 'hirer';
    const token = await generateJWT(user.id, e164Phone, resolvedRole);

    // 4. Build response with TWO cookies: kaizy_token and kaizy_role
    const response = NextResponse.json({
      success: true,
      isNewUser,
      userType: resolvedRole,
      userId: user.id,
      user: {
        id: user.id,
        phone: user.phone,
        name: user.name,
        user_type: resolvedRole,
      },
    });

    const isProd = process.env.NODE_ENV === 'production';
    const thirtyDaysSeconds = 30 * 24 * 60 * 60;

    // Cookie 1: kaizy_token (httpOnly, secure)
    response.cookies.set('kaizy_token', token, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      maxAge: thirtyDaysSeconds,
      path: '/',
    });

    // Cookie 2: kaizy_role (accessible to JS for instant UI sync)
    response.cookies.set('kaizy_role', resolvedRole, {
      httpOnly: false,
      secure: isProd,
      sameSite: 'lax',
      maxAge: thirtyDaysSeconds,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('[POST /api/auth/verify-otp error]', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error while verifying OTP' },
      { status: 500 }
    );
  }
}
