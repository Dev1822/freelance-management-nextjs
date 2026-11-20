import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Deliverable from '@/models/Deliverable';
import Project from '@/models/Project';

export const dynamic = 'force-dynamic';

// GET /api/deliverables - Fetch all deliverables or filter by project/status
export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);

    const projectId = searchParams.get('projectId');
    const status = searchParams.get('status');

    const filter: Record<string, unknown> = {};
    if (projectId) filter.projectId = projectId;
    if (status && status !== 'All') filter.status = status;

    const deliverables = await Deliverable.find(filter)
      .populate('projectId', 'title')
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, count: deliverables.length, data: deliverables });
  } catch (error: any) {
    console.error('Error fetching deliverables:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch deliverables' },
      { status: 500 }
    );
  }
}

// POST /api/deliverables - Create a new deliverable
export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const body = await request.json();

    const { title, description, projectId, submissionDate, fileUrl, status } = body;

    if (!title || !projectId || !fileUrl) {
      return NextResponse.json(
        { success: false, message: 'Title, project, and file URL/link are required.' },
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

    const deliverable = await Deliverable.create({
      title,
      description: description || '',
      projectId,
      submissionDate: submissionDate || new Date(),
      fileUrl,
      status: status || 'Pending',
    });

    const populated = await Deliverable.findById(deliverable._id).populate('projectId', 'title');

    return NextResponse.json({ success: true, data: populated }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating deliverable:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create deliverable' },
      { status: 400 }
    );
  }
}
