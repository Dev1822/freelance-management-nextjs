import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Payment from '@/models/Payment';
import Project from '@/models/Project';

export const dynamic = 'force-dynamic';

// GET /api/payments - Fetch all payments or filter by project
export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);

    const projectId = searchParams.get('projectId');
    const filter = projectId ? { projectId } : {};

    const payments = await Payment.find(filter)
      .populate('projectId', 'title budget clientId')
      .sort({ paymentDate: -1 });

    return NextResponse.json({ success: true, count: payments.length, data: payments });
  } catch (error: any) {
    console.error('Error fetching payments:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch payments' },
      { status: 500 }
    );
  }
}

// POST /api/payments - Record a new payment
export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const body = await request.json();

    const { projectId, amount, paymentDate, paymentType, paymentMethod, notes } = body;

    if (!projectId || amount === undefined) {
      return NextResponse.json(
        { success: false, message: 'Project reference and payment amount are required.' },
        { status: 400 }
      );
    }

    if (Number(amount) < 0) {
      return NextResponse.json(
        { success: false, message: 'Payment amount cannot be negative.' },
        { status: 400 }
      );
    }

    // Verify project exists
    const projectExists = await Project.findById(projectId);
    if (!projectExists) {
      return NextResponse.json(
        { success: false, message: 'Referenced project does not exist.' },
        { status: 400 }
      );
    }

    const payment = await Payment.create({
      projectId,
      amount: Number(amount),
      paymentDate: paymentDate || new Date(),
      paymentType: paymentType || 'Milestone',
      paymentMethod: paymentMethod || 'Bank Transfer',
      notes: notes || '',
    });

    const populated = await Payment.findById(payment._id).populate('projectId', 'title budget');

    return NextResponse.json({ success: true, data: populated }, { status: 201 });
  } catch (error: any) {
    console.error('Error recording payment:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to record payment' },
      { status: 400 }
    );
  }
}
