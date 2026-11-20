import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Client from '@/models/Client';
import Project from '@/models/Project';
import Task from '@/models/Task';
import Payment from '@/models/Payment';

export const dynamic = 'force-dynamic';

// GET /api/dashboard - Calculates real dashboard statistics and chart data
export async function GET() {
  try {
    await dbConnect();

    // 1. Client counts
    const totalClients = await Client.countDocuments();

    // 2. Project counts
    const totalProjects = await Project.countDocuments();
    const activeProjects = await Project.countDocuments({ status: 'In Progress' });
    const completedProjects = await Project.countDocuments({ status: 'Completed' });

    // 3. Financial calculations
    const [allProjects, allPayments] = await Promise.all([
      Project.find({}, '_id budget status title deadline').populate('clientId', 'name'),
      Payment.find({}, 'amount paymentDate projectId'),
    ]);

    const totalEarnings = allPayments.reduce((sum, p) => sum + (p.amount || 0), 0);

    // Group payments by project to calculate outstanding balances
    const paymentsByProject: Record<string, number> = {};
    allPayments.forEach((p) => {
      const pId = p.projectId ? p.projectId.toString() : '';
      paymentsByProject[pId] = (paymentsByProject[pId] || 0) + (p.amount || 0);
    });

    let outstandingPayments = 0;
    allProjects.forEach((proj) => {
      const budget = proj.budget || 0;
      const paid = paymentsByProject[proj._id.toString()] || 0;
      const diff = budget - paid;
      if (diff > 0) {
        outstandingPayments += diff;
      }
    });

    // 4. Projects grouped by status (for Status Chart)
    const statuses = ['Planning', 'In Progress', 'On Hold', 'Completed', 'Cancelled'];
    const projectsByStatus = statuses.map((statusName) => {
      const count = allProjects.filter((p) => p.status === statusName).length;
      return { status: statusName, count };
    });

    // 5. Monthly earnings (last 6 months or grouped by month)
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyMap: Record<string, number> = {};

    // Initialize the last 6 months with 0
    const today = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const key = `${monthNames[d.getMonth()]} ${d.getFullYear().toString().slice(-2)}`;
      monthlyMap[key] = 0;
    }

    allPayments.forEach((payment) => {
      if (payment.paymentDate) {
        const pDate = new Date(payment.paymentDate);
        const key = `${monthNames[pDate.getMonth()]} ${pDate.getFullYear().toString().slice(-2)}`;
        if (monthlyMap[key] !== undefined) {
          monthlyMap[key] += payment.amount || 0;
        }
      }
    });

    const monthlyEarnings = Object.keys(monthlyMap).map((month) => ({
      month,
      earnings: monthlyMap[month],
    }));

    // 6. Upcoming deadlines (projects & tasks)
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const upcomingProjects = await Project.find({
      deadline: { $gte: now },
      status: { $ne: 'Completed' },
    })
      .sort({ deadline: 1 })
      .limit(5)
      .populate('clientId', 'name');

    const upcomingTasks = await Task.find({
      deadline: { $gte: now },
      status: { $ne: 'Completed' },
    })
      .sort({ deadline: 1 })
      .limit(5)
      .populate('projectId', 'title');

    return NextResponse.json({
      success: true,
      data: {
        stats: {
          totalClients,
          totalProjects,
          activeProjects,
          completedProjects,
          totalEarnings,
          outstandingPayments,
        },
        charts: {
          projectsByStatus,
          monthlyEarnings,
        },
        upcomingDeadlines: {
          projects: upcomingProjects,
          tasks: upcomingTasks,
        },
        recentProjects: allProjects.slice(0, 5),
      },
    });
  } catch (error: any) {
    console.error('Error loading dashboard data:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to load dashboard data' },
      { status: 500 }
    );
  }
}
