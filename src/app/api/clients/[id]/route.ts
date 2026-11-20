import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Client from '@/models/Client';
import Project from '@/models/Project';

export const dynamic = 'force-dynamic';

interface RouteParams {
  params: {
    id: string;
  };
}

// GET /api/clients/[id] - Get single client details and all their associated projects
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect();
    const { id } = params;

    const client = await Client.findById(id);
    if (!client) {
      return NextResponse.json({ success: false, message: 'Client not found' }, { status: 404 });
    }

    // Fetch all projects associated with this client
    const projects = await Project.find({ clientId: id }).sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      data: {
        client,
        projects,
      },
    });
  } catch (error: any) {
    console.error('Error fetching client details:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Server error' },
      { status: 500 }
    );
  }
}

// PUT /api/clients/[id] - Update client details
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect();
    const { id } = params;
    const body = await request.json();

    const updatedClient = await Client.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    });

    if (!updatedClient) {
      return NextResponse.json({ success: false, message: 'Client not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updatedClient });
  } catch (error: any) {
    console.error('Error updating client:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update client' },
      { status: 400 }
    );
  }
}

// DELETE /api/clients/[id] - Delete a client
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect();
    const { id } = params;

    const client = await Client.findById(id);
    if (!client) {
      return NextResponse.json({ success: false, message: 'Client not found' }, { status: 404 });
    }

    // Check if client has associated projects
    const projectCount = await Project.countDocuments({ clientId: id });
    if (projectCount > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `Cannot delete client with ${projectCount} active project(s). Delete or reassign projects first.`,
        },
        { status: 400 }
      );
    }

    await Client.findByIdAndDelete(id);

    return NextResponse.json({ success: true, message: 'Client deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting client:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete client' },
      { status: 500 }
    );
  }
}
