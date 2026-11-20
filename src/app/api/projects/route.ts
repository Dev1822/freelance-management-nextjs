import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Project from '@/models/Project';
import Client from '@/models/Client'; // Ensure Client model is registered

export const dynamic = 'force-dynamic';

// GET /api/projects - Fetch projects with search and filters
export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);

    const search = searchParams.get('search');
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const clientId = searchParams.get('clientId');

    const filter: Record<string, unknown> = {};

    if (status && status !== 'All') {
      filter.status = status;
    }

    if (priority && priority !== 'All') {
      filter.priority = priority;
    }

    if (clientId) {
      filter.clientId = clientId;
    }

    if (search && search.trim() !== '') {
      filter.title = { $regex: search.trim(), $options: 'i' };
    }

    const projects = await Project.find(filter)
      .populate('clientId', 'name email company')
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, count: projects.length, data: projects });
  } catch (error: any) {
    console.error('Error fetching projects:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch projects' },
      { status: 500 }
    );
  }
}

// POST /api/projects - Create a new project
export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const body = await request.json();

    const { title, description, clientId, budget, startDate, deadline, status, priority, progress } = body;

    if (!title || !clientId || budget === undefined || !deadline) {
      return NextResponse.json(
        { success: false, message: 'Title, client, budget, and deadline are required.' },
        { status: 400 }
      );
    }

    // Verify client exists
    const clientExists = await Client.findById(clientId);
    if (!clientExists) {
      return NextResponse.json(
        { success: false, message: 'Referenced client does not exist.' },
        { status: 400 }
      );
    }

    const project = await Project.create({
      title,
      description: description || '',
      clientId,
      budget: Number(budget) || 0,
      startDate: startDate || new Date(),
      deadline,
      status: status || 'Planning',
      priority: priority || 'Medium',
      progress: Number(progress) || 0,
    });

    const populatedProject = await Project.findById(project._id).populate('clientId', 'name email company');

    return NextResponse.json({ success: true, data: populatedProject }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating project:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create project' },
      { status: 400 }
    );
  }
}
