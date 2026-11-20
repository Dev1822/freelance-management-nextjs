import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Task from '@/models/Task';
import Project from '@/models/Project';
import { recalculateProjectProgress } from '@/lib/projectHelper';

export const dynamic = 'force-dynamic';

// GET /api/tasks - Fetch all tasks or filter by project, status, priority
export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);

    const projectId = searchParams.get('projectId');
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');

    const filter: Record<string, unknown> = {};
    if (projectId) filter.projectId = projectId;
    if (status && status !== 'All') filter.status = status;
    if (priority && priority !== 'All') filter.priority = priority;

    const tasks = await Task.find(filter)
      .populate('projectId', 'title')
      .sort({ deadline: 1 });

    return NextResponse.json({ success: true, count: tasks.length, data: tasks });
  } catch (error: any) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch tasks' },
      { status: 500 }
    );
  }
}

// POST /api/tasks - Create a new task
export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const body = await request.json();

    const { title, description, projectId, deadline, priority, status } = body;

    if (!title || !projectId || !deadline) {
      return NextResponse.json(
        { success: false, message: 'Title, project, and deadline are required.' },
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

    const task = await Task.create({
      title,
      description: description || '',
      projectId,
      deadline,
      priority: priority || 'Medium',
      status: status || 'To Do',
    });

    // Recalculate project progress based on completed tasks
    await recalculateProjectProgress(projectId);

    const populatedTask = await Task.findById(task._id).populate('projectId', 'title');

    return NextResponse.json({ success: true, data: populatedTask }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating task:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create task' },
      { status: 400 }
    );
  }
}
