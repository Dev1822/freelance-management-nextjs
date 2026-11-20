import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Task from '@/models/Task';
import { recalculateProjectProgress } from '@/lib/projectHelper';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: {
    id: string;
  };
}

// GET /api/tasks/[id] - Get single task
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect();
    const { id } = params;

    const task = await Task.findById(id).populate('projectId', 'title');
    if (!task) {
      return NextResponse.json({ success: false, message: 'Task not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: task });
  } catch (error: any) {
    console.error('Error fetching task:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Server error' },
      { status: 500 }
    );
  }
}

// PUT /api/tasks/[id] - Update task
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect();
    const { id } = params;
    const body = await request.json();

    const task: any = await Task.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    }).populate('projectId', 'title');

    if (!task) {
      return NextResponse.json({ success: false, message: 'Task not found' }, { status: 404 });
    }

    // Automatically update the parent project's progress
    await recalculateProjectProgress(task.projectId._id || task.projectId);

    return NextResponse.json({ success: true, data: task });
  } catch (error: any) {
    console.error('Error updating task:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update task' },
      { status: 400 }
    );
  }
}

// DELETE /api/tasks/[id] - Delete task
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect();
    const { id } = params;

    const task = await Task.findById(id);
    if (!task) {
      return NextResponse.json({ success: false, message: 'Task not found' }, { status: 404 });
    }

    const projectId = task.projectId;
    await Task.findByIdAndDelete(id);

    // Recalculate progress for the remaining tasks
    await recalculateProjectProgress(projectId);

    return NextResponse.json({ success: true, message: 'Task deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting task:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete task' },
      { status: 500 }
    );
  }
}
