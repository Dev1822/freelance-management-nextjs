import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Client from '@/models/Client';
import Project from '@/models/Project';
import Task from '@/models/Task';
import Deliverable from '@/models/Deliverable';
import Payment from '@/models/Payment';
import { recalculateProjectProgress } from '@/lib/projectHelper';

export const dynamic = 'force-dynamic';

// POST or GET /api/seed - Prepopulate realistic data for evaluation & demonstration
export async function POST() {
  return handleSeed();
}

export async function GET() {
  return handleSeed();
}

async function handleSeed() {
  try {
    await dbConnect();

    // Clear existing sample collections
    await Promise.all([
      Client.deleteMany({}),
      Project.deleteMany({}),
      Task.deleteMany({}),
      Deliverable.deleteMany({}),
      Payment.deleteMany({}),
    ]);

    // 1. Create Clients
    const client1 = await Client.create({
      name: 'Sarah Jenkins',
      email: 'sarah.jenkins@acmecorp.com',
      phone: '+1 (555) 234-5678',
      company: 'Acme Corporation',
      address: '100 Market St, San Francisco, CA',
      notes: 'Prefers weekly Monday status updates via Slack.',
    });

    const client2 = await Client.create({
      name: 'David Kim',
      email: 'david@nexusmedia.io',
      phone: '+1 (555) 876-5432',
      company: 'Nexus Media Studios',
      address: '450 Broadway, New York, NY',
      notes: 'Fast approvals, requires high-fidelity interactive Figma prototypes.',
    });

    const client3 = await Client.create({
      name: 'Elena Rostova',
      email: 'elena@horizonfin.com',
      phone: '+1 (555) 345-9876',
      company: 'Horizon FinTech',
      address: '77 King St, Toronto, ON',
      notes: 'Strict compliance and security testing requirements.',
    });

    // 2. Create Projects
    const project1 = await Project.create({
      title: 'E-Commerce Website Redesign',
      description: 'Modern storefront built with Next.js, Tailwind CSS, and Stripe checkout.',
      clientId: client1._id,
      budget: 4500,
      startDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
      deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      status: 'In Progress',
      priority: 'High',
      progress: 60,
    });

    const project2 = await Project.create({
      title: 'Mobile App Design System & Prototype',
      description: 'Complete iOS and Android design system with reusable Figma components.',
      clientId: client2._id,
      budget: 3200,
      startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      deadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
      status: 'In Progress',
      priority: 'Medium',
      progress: 33,
    });

    const project3 = await Project.create({
      title: 'Fintech API Integration & Security Audit',
      description: 'Bank account connection, webhook listener, and security compliance verification.',
      clientId: client3._id,
      budget: 6000,
      startDate: new Date(),
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      status: 'Planning',
      priority: 'High',
      progress: 0,
    });

    const project4 = await Project.create({
      title: 'SaaS Marketing Landing Page',
      description: 'High-converting responsive landing page with customer testimonials and lead capture.',
      clientId: client1._id,
      budget: 1800,
      startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      deadline: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      status: 'Completed',
      priority: 'Low',
      progress: 100,
    });

    // 3. Create Tasks
    await Task.create([
      // Project 1 tasks
      {
        title: 'Design high-converting product detail page',
        description: 'Wireframes and desktop/mobile layout variations',
        projectId: project1._id,
        deadline: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        priority: 'High',
        status: 'Completed',
      },
      {
        title: 'Integrate Stripe Payment Gateway',
        description: 'Implement serverless checkout session and webhook verification',
        projectId: project1._id,
        deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        priority: 'High',
        status: 'In Progress',
      },
      {
        title: 'End-to-end cart and checkout testing',
        description: 'Test with sandbox credit cards on mobile Safari and Chrome',
        projectId: project1._id,
        deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        priority: 'Medium',
        status: 'To Do',
      },

      // Project 2 tasks
      {
        title: 'Color palette, typography & iconography system',
        description: 'Establish design tokens and accessible contrast ratios',
        projectId: project2._id,
        deadline: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        priority: 'Medium',
        status: 'Completed',
      },
      {
        title: 'Create onboarding & authentication user flow',
        description: 'Sign up, login, and forgot password wireframes',
        projectId: project2._id,
        deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        priority: 'High',
        status: 'In Progress',
      },
      {
        title: 'Interactive prototype and user test preparation',
        description: 'Connect screens and conduct client review walkthrough',
        projectId: project2._id,
        deadline: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
        priority: 'Medium',
        status: 'To Do',
      },

      // Project 4 tasks (Completed project)
      {
        title: 'Draft copy & header illustrations',
        description: 'Align hero copy with value proposition',
        projectId: project4._id,
        deadline: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
        priority: 'Low',
        status: 'Completed',
      },
      {
        title: 'Deploy to Vercel production with custom domain',
        description: 'Configure DNS records and SSL certificate',
        projectId: project4._id,
        deadline: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        priority: 'Low',
        status: 'Completed',
      },
    ]);

    // Recalculate progress for all seeded projects based on completed tasks
    await Promise.all([
      recalculateProjectProgress(project1._id as any),
      recalculateProjectProgress(project2._id as any),
      recalculateProjectProgress(project3._id as any),
      recalculateProjectProgress(project4._id as any),
    ]);

    // 4. Create Deliverables
    await Deliverable.create([
      {
        title: 'Figma UI Wireframes v1.2',
        description: 'Approved wireframes for storefront navigation and catalog filter.',
        projectId: project1._id,
        submissionDate: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
        fileUrl: 'https://figma.com/file/sample-ecommerce-design',
        status: 'Approved',
      },
      {
        title: 'Stripe Webhook Handler & Integration Repo',
        description: 'GitHub pull request containing API route handlers and test suite.',
        projectId: project1._id,
        submissionDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        fileUrl: 'https://github.com/freelancer/ecommerce-stripe-integration',
        status: 'Submitted',
      },
      {
        title: 'Mobile Design Tokens & UI Kit',
        description: 'Figma component library with auto-layout buttons, forms, and cards.',
        projectId: project2._id,
        submissionDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        fileUrl: 'https://figma.com/file/nexus-mobile-ui-kit',
        status: 'Approved',
      },
      {
        title: 'Production Website Link',
        description: 'Live deployed landing page with analytics installed.',
        projectId: project4._id,
        submissionDate: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
        fileUrl: 'https://acmecorp-landing.vercel.app',
        status: 'Approved',
      },
    ]);

    // 5. Create Payments
    await Payment.create([
      {
        projectId: project1._id,
        amount: 1500,
        paymentDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
        paymentType: 'Advance',
        paymentMethod: 'Bank Transfer',
        notes: 'Initial 33% deposit upon contract signing.',
      },
      {
        projectId: project1._id,
        amount: 1500,
        paymentDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
        paymentType: 'Milestone',
        paymentMethod: 'Bank Transfer',
        notes: 'Milestone 1 approval payment.',
      },
      {
        projectId: project2._id,
        amount: 1200,
        paymentDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        paymentType: 'Advance',
        paymentMethod: 'Credit Card',
        notes: 'Upfront deposit for mobile design system.',
      },
      {
        projectId: project4._id,
        amount: 900,
        paymentDate: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000),
        paymentType: 'Advance',
        paymentMethod: 'Stripe',
        notes: '50% project kickoff deposit.',
      },
      {
        projectId: project4._id,
        amount: 900,
        paymentDate: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
        paymentType: 'Final',
        paymentMethod: 'Stripe',
        notes: 'Final payment upon live domain deployment.',
      },
    ]);

    return NextResponse.json({
      success: true,
      message: 'Database seeded successfully with sample clients, projects, tasks, deliverables, and payments!',
    });
  } catch (error: any) {
    console.error('Error seeding database:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Seeding failed' },
      { status: 500 }
    );
  }
}
