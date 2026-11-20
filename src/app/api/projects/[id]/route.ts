import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Project from '@/models/Project';
import Client from '@/models/Client';
import Task from '@/models/Task';
import Deliverable from '@/models/Deliverable';
import Payment from '@/models/Payment';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: {
    id: string;
  };
}

// GET /api/projects/[id] - Fetch project with client, tasks, deliverables, payments, and financial calculations
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect();
    const { id } = params;

    const project = await Project.findById(id).populate('clientId', 'name email phone company address');
    if (!project) {
      return NextResponse.json({ success: false, message: 'Project not found' }, { status: 404 });
    }

    // Fetch related records in parallel
    const [tasks, deliverables, payments] = await Promise.all([
      Task.find({ projectId: id }).sort({ deadline: 1 }),
      Deliverable.find({ projectId: id }).sort({ createdAt: -1 }),
      Payment.find({ projectId: id }).sort({ paymentDate: -1 }),
    ]);

    // Financial calculations
    const totalBudget = project.budget || 0;
    const totalPaid = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const outstandingAmount = Math.max(0, totalBudget - totalPaid);

    // Task completion metrics
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
    const calculatedProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : project.progress;

    return NextResponse.json({
      success: true,
      data: {
        project,
        tasks,
        deliverables,
        payments,
        finances: {
          totalBudget,
          totalPaid,
          outstandingAmount,
        },
        taskStats: {
          totalTasks,
          completedTasks,
          calculatedProgress,
        },
      },
    });
  } catch (error: any) {
    console.error('Error fetching project details:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Server error' },
      { status: 500 }
    );
  }
}

// PUT /api/projects/[id] - Update project
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect();
    const { id } = params;
    const body = await request.json();

    const updatedProject = await Project.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    }).populate('clientId', 'name email company');

    if (!updatedProject) {
      return NextResponse.json({ success: false, message: 'Project not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updatedProject });
  } catch (error: any) {
    console.error('Error updating project:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update project' },
      { status: 400 }
    );
  }
}

// DELETE /api/projects/[id] - Delete project and cascade-delete related records
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect();
    const { id } = params;

    const project = await Project.findById(id);
    if (!project) {
      return NextResponse.json({ success: false, message: 'Project not found' }, { status: 404 });
    }

    // Clean up related tasks, deliverables, and payments
    await Promise.all([
      Task.deleteMany({ projectId: id }),
      Deliverable.deleteMany({ projectId: id }),
      Payment.deleteMany({ projectId: id }),
      Project.findByIdAndDelete(id),
    ]);

    return NextResponse.json({
      success: true,
      message: 'Project and all related tasks, deliverables, and payments have been deleted.',
    });
  } catch (error: any) {
    console.error('Error deleting project:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete project' },
      { status: 500 }
    );
  }
}
