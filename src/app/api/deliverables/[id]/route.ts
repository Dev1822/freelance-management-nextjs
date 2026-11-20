import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Deliverable from '@/models/Deliverable';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: {
    id: string;
  };
}

// GET /api/deliverables/[id] - Get single deliverable
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect();
    const { id } = params;

    const deliverable = await Deliverable.findById(id).populate('projectId', 'title');
    if (!deliverable) {
      return NextResponse.json({ success: false, message: 'Deliverable not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: deliverable });
  } catch (error: any) {
    console.error('Error fetching deliverable:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Server error' },
      { status: 500 }
    );
  }
}

// PUT /api/deliverables/[id] - Update deliverable
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect();
    const { id } = params;
    const body = await request.json();

    const deliverable = await Deliverable.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    }).populate('projectId', 'title');

    if (!deliverable) {
      return NextResponse.json({ success: false, message: 'Deliverable not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: deliverable });
  } catch (error: any) {
    console.error('Error updating deliverable:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update deliverable' },
      { status: 400 }
    );
  }
}

// DELETE /api/deliverables/[id] - Delete deliverable
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect();
    const { id } = params;

    const deliverable = await Deliverable.findByIdAndDelete(id);
    if (!deliverable) {
      return NextResponse.json({ success: false, message: 'Deliverable not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Deliverable deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting deliverable:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete deliverable' },
      { status: 500 }
    );
  }
}
