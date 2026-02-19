import { NextRequest, NextResponse } from 'next/server';
import { strictly } from '@/lib/strictly';

// ── POST: Create a payment link ────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { amount, patientName, patientEmail, patientPhone, description,
            agentId, invoiceNumber, dueDate, sendEmail, sendSms } = body;

    if (!amount || !patientName || !description) {
      return NextResponse.json({
        success: false,
        error: 'Missing required fields: amount, patientName, description',
      }, { status: 400 });
    }

    // ── Live mode: call Strictly API ──
    if (strictly.isConfigured) {
      const result = await strictly.createPaymentLink({
        amount: parseFloat(amount),
        description,
        customer: {
          name: patientName,
          email: patientEmail || undefined,
          phone: patientPhone || undefined,
        },
        invoiceNumber: invoiceNumber || undefined,
        dueDate: dueDate || undefined,
        sendEmail: sendEmail ?? true,
        sendSms: sendSms ?? true,
        metadata: { agent_id: agentId || 'collector' },
      });

      if (result.ok && result.link) {
        if ((sendEmail || sendSms) && result.link.id) {
          await strictly.sendPaymentLink({
            paymentLinkId: result.link.id,
            method: (sendEmail && sendSms) ? 'both' : sendEmail ? 'email' : 'sms',
            email: patientEmail,
            phone: patientPhone,
          });
        }

        return NextResponse.json({
          success: true, mode: 'live',
          paymentLink: {
            id: result.link.id, url: result.link.url, amount: result.link.amount,
            status: 'active', createdAt: result.link.createdAt,
            patientName, description, agentId: agentId || 'collector',
            deliveredVia: [sendEmail && 'email', sendSms && 'sms'].filter(Boolean),
          },
        });
      }

      return NextResponse.json({
        success: false, mode: 'live',
        error: result.error || 'Failed to create payment link via Strictly API',
      }, { status: 502 });
    }

    // ── Sandbox mode ──
    const demoId = `pl_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    return NextResponse.json({
      success: true, mode: 'sandbox',
      paymentLink: {
        id: demoId, url: `https://pay.strictlyzero.com/link/${demoId}`,
        amount: parseFloat(amount), status: 'active',
        createdAt: new Date().toISOString(), patientName, description,
        agentId: agentId || 'collector',
        deliveredVia: [sendEmail && 'email', sendSms && 'sms'].filter(Boolean),
      },
    });

  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// ── GET: List payment links ────────────────────────────────────
export async function GET() {
  try {
    if (strictly.isConfigured) {
      const result = await strictly.listPaymentLinks(undefined, 50);
      if (result.ok) return NextResponse.json({ success: true, mode: 'live', paymentLinks: result.links });
    }
    return NextResponse.json({ success: true, mode: 'sandbox', paymentLinks: DEMO_LINKS });
  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

const DEMO_LINKS = [
  { id: 'pl_demo_001', url: 'https://pay.strictlyzero.com/link/pl_demo_001', amount: 2340, status: 'paid', createdAt: '2026-02-18T09:30:00Z', patientName: 'David R.', description: 'Crown restoration — 6-month payment plan ($390/mo)', agentId: 'collector', paidAt: '2026-02-18T10:15:00Z', deliveredVia: ['email','sms'] },
  { id: 'pl_demo_002', url: 'https://pay.strictlyzero.com/link/pl_demo_002', amount: 890, status: 'sent', createdAt: '2026-02-18T08:45:00Z', patientName: 'Nancy T.', description: 'Patient responsibility after MetLife ERA — Claim #6834', agentId: 'collector', paidAt: null, deliveredVia: ['sms'] },
  { id: 'pl_demo_003', url: 'https://pay.strictlyzero.com/link/pl_demo_003', amount: 1200, status: 'sent', createdAt: '2026-02-17T14:20:00Z', patientName: 'Tony M.', description: 'Crown procedure — benefits exhausted, self-pay', agentId: 'eligibility', paidAt: null, deliveredVia: ['email','sms'] },
  { id: 'pl_demo_004', url: 'https://pay.strictlyzero.com/link/pl_demo_004', amount: 375, status: 'paid', createdAt: '2026-02-17T11:00:00Z', patientName: 'Tony M.', description: 'Payment plan installment 1 of 4 — Crown', agentId: 'collector', paidAt: '2026-02-17T11:32:00Z', deliveredVia: ['sms'] },
  { id: 'pl_demo_005', url: 'https://pay.strictlyzero.com/link/pl_demo_005', amount: 450, status: 'expired', createdAt: '2026-02-15T09:00:00Z', patientName: 'Angela S.', description: 'Outstanding balance — cleaning + X-rays', agentId: 'collector', paidAt: null, deliveredVia: ['email'] },
  { id: 'pl_demo_006', url: 'https://pay.strictlyzero.com/link/pl_demo_006', amount: 185, status: 'paid', createdAt: '2026-02-16T16:00:00Z', patientName: 'Jennifer K.', description: 'Co-pay balance after insurance adjustment', agentId: 'frontdesk', paidAt: '2026-02-16T16:45:00Z', deliveredVia: ['email','sms'] },
  { id: 'pl_demo_007', url: 'https://pay.strictlyzero.com/link/pl_demo_007', amount: 1500, status: 'sent', createdAt: '2026-02-18T07:00:00Z', patientName: 'Robert L.', description: 'Implant deposit — pre-auth approved by Delta Dental', agentId: 'casemanager', paidAt: null, deliveredVia: ['email','sms'] },
  { id: 'pl_demo_008', url: 'https://pay.strictlyzero.com/link/pl_demo_008', amount: 150, status: 'paid', createdAt: '2026-02-18T10:30:00Z', patientName: 'Terrence J.', description: 'Payment plan installment 1 of 8 — Implant balance', agentId: 'collector', paidAt: '2026-02-18T11:05:00Z', deliveredVia: ['sms'] },
];
