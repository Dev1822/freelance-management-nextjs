import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Payment from '@/models/Payment';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: {
    id: string;
  };
}

// GET /api/payments/[id] - Get single payment
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect();
    const { id } = params;

    const payment = await Payment.findById(id).populate('projectId', 'title budget');
    if (!payment) {
      return NextResponse.json({ success: false, message: 'Payment not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: payment });
  } catch (error: any) {
    console.error('Error fetching payment:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Server error' },
      { status: 500 }
    );
  }
}

// PUT /api/payments/[id] - Update payment
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect();
    const { id } = params;
    const body = await request.json();

    if (body.amount !== undefined && Number(body.amount) < 0) {
      return NextResponse.json(
        { success: false, message: 'Payment amount cannot be negative' },
        { status: 400 }
      );
    }

    const payment = await Payment.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    }).populate('projectId', 'title budget');

    if (!payment) {
      return NextResponse.json({ success: false, message: 'Payment not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: payment });
  } catch (error: any) {
    console.error('Error updating payment:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update payment' },
      { status: 400 }
    );
  }
}

// DELETE /api/payments/[id] - Delete payment
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect();
    const { id } = params;

    const payment = await Payment.findByIdAndDelete(id);
    if (!payment) {
      return NextResponse.json({ success: false, message: 'Payment not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Payment deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting payment:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete payment' },
      { status: 500 }
    );
  }
}
