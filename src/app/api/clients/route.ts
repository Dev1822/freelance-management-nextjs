import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Client from '@/models/Client';

export const dynamic = 'force-dynamic';

// GET /api/clients - Fetch all clients or search by name / email
export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');

    let query: Record<string, unknown> = {};
    if (search && search.trim() !== '') {
      const regex = new RegExp(search.trim(), 'i');
      query = {
        $or: [{ name: regex }, { email: regex }, { company: regex }],
      };
    }

    const clients = await Client.find(query).sort({ createdAt: -1 });

    return NextResponse.json({ success: true, count: clients.length, data: clients });
  } catch (error: any) {
    console.error('Error fetching clients:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch clients' },
      { status: 500 }
    );
  }
}

// POST /api/clients - Create a new client
export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const body = await request.json();

    const { name, email, phone, company, address, notes } = body;

    if (!name || !email) {
      return NextResponse.json(
        { success: false, message: 'Name and email are required fields.' },
        { status: 400 }
      );
    }

    const client = await Client.create({
      name,
      email,
      phone: phone || '',
      company: company || '',
      address: address || '',
      notes: notes || '',
    });

    return NextResponse.json({ success: true, data: client }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating client:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create client' },
      { status: 400 }
    );
  }
}
