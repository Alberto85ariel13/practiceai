import { NextRequest, NextResponse } from 'next/server';
import { strictly } from '@/lib/strictly';

/**
 * POST /api/payments/subscription
 * Create a recurring payment plan via Strictly API.
 * Used by Collector Agent for installment plans.
 *
 * Body: { patientName, patientEmail?, patientPhone?, amount, frequency,
 *         totalInstallments, description, startDate?, agentId? }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { patientName, patientEmail, patientPhone, amount,
            frequency, totalInstallments, description, startDate, agentId } = body;

    if (!patientName || !amount || !frequency || !totalInstallments || !description) {
      return NextResponse.json({
        success: false,
        error: 'Missing required fields: patientName, amount, frequency, totalInstallments, description',
      }, { status: 400 });
    }

    if (strictly.isConfigured) {
      const result = await strictly.createSubscription({
        customer: {
          name: patientName,
          email: patientEmail || undefined,
          phone: patientPhone || undefined,
        },
        amount: parseFloat(amount),
        frequency,
        totalInstallments: parseInt(totalInstallments),
        description,
        startDate,
        metadata: { agent_id: agentId || 'collector' },
      });

      if (result.ok && result.subscription) {
        return NextResponse.json({
          success: true,
          mode: 'live',
          subscription: result.subscription,
        });
      }

      return NextResponse.json({
        success: false,
        mode: 'live',
        error: result.error || 'Failed to create subscription',
      }, { status: 502 });
    }

    // Sandbox
    const demoId = `sub_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const installmentAmount = parseFloat(amount);
    return NextResponse.json({
      success: true,
      mode: 'sandbox',
      subscription: {
        id: demoId,
        status: 'active',
        amount: installmentAmount,
        frequency,
        totalInstallments: parseInt(totalInstallments),
        completedInstallments: 0,
        nextPaymentDate: startDate || new Date().toISOString(),
        totalPlanAmount: installmentAmount * parseInt(totalInstallments),
        customer: { name: patientName, email: patientEmail, phone: patientPhone },
        paymentLinks: [],
        description,
        agentId: agentId || 'collector',
      },
    });

  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
