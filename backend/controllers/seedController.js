const Client = require('../models/Client');
const Project = require('../models/Project');
const Task = require('../models/Task');
const Deliverable = require('../models/Deliverable');
const Payment = require('../models/Payment');

exports.seedDatabase = async (req, res) => {
  try {
    // Clear existing collections
    await Client.deleteMany({});
    await Project.deleteMany({});
    await Task.deleteMany({});
    await Deliverable.deleteMany({});
    await Payment.deleteMany({});

    // 1. Create Sample Clients
    const clients = await Client.create([
      {
        name: 'Alex Johnson',
        email: 'alex@novatech.io',
        phone: '+1 (555) 234-5678',
        companyName: 'NovaTech Solutions',
        address: '100 Innovation Way, Suite 400, San Francisco, CA',
        notes: 'Enterprise SaaS client. Values clear documentation and bi-weekly milestone demos.',
      },
      {
        name: 'Sarah Williams',
        email: 'sarah@artisanbakery.com',
        phone: '+1 (555) 876-5432',
        companyName: 'Artisan Bloom Foods',
        address: '42 Baker Street, Austin, TX',
        notes: 'E-commerce website upgrade. Needs mobile-first responsive checkout.',
      },
      {
        name: 'Marcus Chen',
        email: 'marcus@chenventure.com',
        phone: '+1 (555) 345-6789',
        companyName: 'Chen Ventures LLC',
        address: '77 Wall Street, 12th Floor, New York, NY',
        notes: 'Fintech client. High security, compliance, and strict deadlines.',
      },
    ]);

    // 2. Create Sample Projects
    const projects = await Project.create([
      {
        title: 'NovaTech Cloud Dashboard Revamp',
        description: 'Complete UI/UX redesign and Next.js frontend implementation of NovaTech user cloud portal.',
        clientId: clients[0]._id,
        budget: 6500,
        startDate: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
        deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
        status: 'In Progress',
        priority: 'High',
        progress: 67,
      },
      {
        title: 'Artisan Bloom Shopify E-Commerce Store',
        description: 'Modern storefront design, custom theme, and online ordering system for organic bakery.',
        clientId: clients[1]._id,
        budget: 4200,
        startDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
        status: 'In Progress',
        priority: 'Medium',
        progress: 33,
      },
      {
        title: 'Chen Ventures Investor Portal',
        description: 'Secure portfolio management portal with real-time analytics and investor reporting.',
        clientId: clients[2]._id,
        budget: 8000,
        startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
        deadline: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        status: 'Completed',
        priority: 'High',
        progress: 100,
      },
    ]);

    // 3. Create Sample Tasks
    await Task.create([
      {
        title: 'Design System & Component Library',
        description: 'Create reusable Tailwind components matching the new Figma design system.',
        projectId: projects[0]._id,
        deadline: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        priority: 'High',
        status: 'Completed',
      },
      {
        title: 'REST API & Webhook Integration',
        description: 'Connect frontend screens to backend REST endpoints and handle error states.',
        projectId: projects[0]._id,
        deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        priority: 'High',
        status: 'Completed',
      },
      {
        title: 'End-to-End Testing & QA',
        description: 'Write integration tests and verify cross-browser responsiveness.',
        projectId: projects[0]._id,
        deadline: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
        priority: 'Medium',
        status: 'In Progress',
      },
      {
        title: 'Product Catalog & Filter System',
        description: 'Implement dynamic filtering by category, dietary preferences, and price.',
        projectId: projects[1]._id,
        deadline: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
        priority: 'High',
        status: 'Completed',
      },
      {
        title: 'Stripe Payment Gateway Integration',
        description: 'Set up Stripe checkout session and order confirmation email webhooks.',
        projectId: projects[1]._id,
        deadline: new Date(Date.now() + 16 * 24 * 60 * 60 * 1000),
        priority: 'High',
        status: 'To Do',
      },
      {
        title: 'Deliver Production Build & Source Handover',
        description: 'Complete codebase audit, package repository, and transfer deployment tokens.',
        projectId: projects[2]._id,
        deadline: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
        priority: 'High',
        status: 'Completed',
      },
    ]);

    // 4. Create Sample Deliverables
    await Deliverable.create([
      {
        title: 'Figma UI/UX Mockups & Specifications',
        description: 'Interactive high-fidelity prototypes for client portal.',
        projectId: projects[0]._id,
        submissionDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        fileUrl: 'https://figma.com/@novatech-preview',
        status: 'Approved',
      },
      {
        title: 'Beta Staging Deployment Link',
        description: 'Working preview deployed on Vercel for client acceptance testing.',
        projectId: projects[0]._id,
        submissionDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        fileUrl: 'https://staging.novatech-demo.vercel.app',
        status: 'Submitted',
      },
      {
        title: 'Brand Assets & Photography Package',
        description: 'High-res bakery imagery and curated icon set.',
        projectId: projects[1]._id,
        submissionDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        fileUrl: 'https://drive.google.com/drive/folders/artisan-bloom-assets',
        status: 'Approved',
      },
      {
        title: 'Final Production Deployment & Docs',
        description: 'Live production URL and developer handover documentation.',
        projectId: projects[2]._id,
        submissionDate: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
        fileUrl: 'https://investor.chenventure.com',
        status: 'Approved',
      },
    ]);

    // 5. Create Sample Payments
    await Payment.create([
      {
        projectId: projects[0]._id,
        amount: 3250,
        paymentDate: new Date(Date.now() - 22 * 24 * 60 * 60 * 1000),
        paymentType: 'Advance',
        paymentMethod: 'Bank Transfer',
        notes: '50% initial deposit upon contract signing.',
      },
      {
        projectId: projects[1]._id,
        amount: 1400,
        paymentDate: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000),
        paymentType: 'Advance',
        paymentMethod: 'Credit Card',
        notes: 'Deposit received before design kickoff.',
      },
      {
        projectId: projects[2]._id,
        amount: 4000,
        paymentDate: new Date(Date.now() - 55 * 24 * 60 * 60 * 1000),
        paymentType: 'Advance',
        paymentMethod: 'Bank Transfer',
        notes: 'Initial 50% deposit.',
      },
      {
        projectId: projects[2]._id,
        amount: 4000,
        paymentDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        paymentType: 'Final',
        paymentMethod: 'Bank Transfer',
        notes: 'Final settlement on project signoff.',
      },
    ]);

    res.json({
      success: true,
      message: 'Database seeded successfully with sample clients, projects, tasks, deliverables, and payments.',
      clientsCount: clients.length,
      projectsCount: projects.length,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
