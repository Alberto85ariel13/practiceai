import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/payments/webhook
 *
 * Strictly sends webhooks for real-time payment status updates:
 * - payment_link.paid     → Patient completed payment
 * - payment_link.expired  → Payment link expired
 * - payment_link.clicked  → Patient clicked the link
 * - subscription.payment_success → Recurring installment paid
 * - subscription.payment_failed  → Recurring installment failed
 *
 * Configure in Strictly Merchant Portal:
 * Settings → Webhooks → Add URL → https://your-domain.com/api/payments/webhook
 */
export async function POST(request: NextRequest) {
  try {
    const event = await request.json();
    const { type, data } = event;

    console.log(`[Strictly Webhook] ${type}`, JSON.stringify(data));

    switch (type) {
      case 'payment_link.paid': {
        // Payment received — update patient record, notify agents
        console.log(`[Payment Received] Link ${data.paymentLinkId} — $${(data.amount || 0) / 100} from ${data.customer?.name}`);
        // TODO: Update OpenDental ledger, notify Collector Agent, log activity
        break;
      }

      case 'payment_link.expired': {
        // Link expired — Collector Agent should create a new one
        console.log(`[Link Expired] ${data.paymentLinkId} — need to resend`);
        // TODO: Trigger Collector Agent to create a replacement link
        break;
      }

      case 'payment_link.clicked': {
        // Patient engaged with the link
        console.log(`[Link Clicked] ${data.paymentLinkId}`);
        // TODO: Log engagement metric for Optimizer Agent
        break;
      }

      case 'subscription.payment_success': {
        // Recurring installment paid
        console.log(`[Installment Paid] Sub ${data.subscriptionId} — $${(data.amount || 0) / 100}`);
        // TODO: Update payment plan progress, notify patient of remaining balance
        break;
      }

      case 'subscription.payment_failed': {
        // Recurring payment failed — Collector should follow up
        console.log(`[Payment Failed] Sub ${data.subscriptionId}`);
        // TODO: Trigger Collector Agent to contact patient
        break;
      }

      default:
        console.log(`[Strictly Webhook] Unknown event type: ${type}`);
    }

    // Always return 200 to acknowledge receipt
    return NextResponse.json({ received: true });

  } catch {
    // Still return 200 to prevent Strictly from retrying
    return NextResponse.json({ received: true, error: 'Parse error' });
  }
}
