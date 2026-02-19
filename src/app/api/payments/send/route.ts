import { NextRequest, NextResponse } from 'next/server';
import { strictly } from '@/lib/strictly';

/**
 * POST /api/payments/send
 * Send or re-send a payment link to a patient via email, SMS, or both.
 *
 * Body: { paymentLinkId, method: 'email'|'sms'|'both', email?, phone?, message? }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { paymentLinkId, method, email, phone, message } = body;

    if (!paymentLinkId || !method) {
      return NextResponse.json({
        success: false,
        error: 'Missing required fields: paymentLinkId, method',
      }, { status: 400 });
    }

    if (strictly.isConfigured) {
      const result = await strictly.sendPaymentLink({
        paymentLinkId,
        method,
        email,
        phone,
        message,
      });

      return NextResponse.json({
        success: result.ok,
        mode: 'live',
        error: result.error,
      });
    }

    // Sandbox
    return NextResponse.json({
      success: true,
      mode: 'sandbox',
      message: `Payment link ${paymentLinkId} sent via ${method}${email ? ` to ${email}` : ''}${phone ? ` to ${phone}` : ''}`,
    });

  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
