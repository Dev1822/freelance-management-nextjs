const Client = require('../models/Client');
const Project = require('../models/Project');
const Task = require('../models/Task');
const Payment = require('../models/Payment');

exports.getDashboardStats = async (req, res) => {
  try {
    const totalClients = await Client.countDocuments();
    const totalProjects = await Project.countDocuments();
    const activeProjects = await Project.countDocuments({
      status: { $in: ['In Progress', 'Planning'] },
    });
    const completedProjects = await Project.countDocuments({
      status: 'Completed',
    });

    const allPayments = await Payment.find();
    const totalEarnings = allPayments.reduce((acc, curr) => acc + (curr.amount || 0), 0);

    const allProjects = await Project.find();
    const totalBudget = allProjects.reduce((acc, curr) => acc + (curr.budget || 0), 0);
    const outstandingPayments = Math.max(0, totalBudget - totalEarnings);

    // Upcoming deadlines: projects and tasks within the next 30 days
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(now.getDate() + 30);

    const upcomingProjects = await Project.find({
      deadline: { $gte: now, $lte: futureDate },
      status: { $nin: ['Completed', 'Cancelled'] },
    })
      .populate('clientId', 'name')
      .sort({ deadline: 1 })
      .limit(5);

    const upcomingTasks = await Task.find({
      deadline: { $gte: now, $lte: futureDate },
      status: { $ne: 'Completed' },
    })
      .populate('projectId', 'title')
      .sort({ deadline: 1 })
      .limit(5);

    const upcomingDeadlines = [
      ...upcomingProjects.map((p) => ({
        _id: p._id,
        title: p.title,
        deadline: p.deadline,
        status: p.status,
        type: 'project',
        clientName: p.clientId ? p.clientId.name : 'Unknown',
      })),
      ...upcomingTasks.map((t) => ({
        _id: t._id,
        title: t.title,
        deadline: t.deadline,
        status: t.status,
        type: 'task',
        projectTitle: t.projectId ? t.projectId.title : 'Unknown',
      })),
    ].sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());

    // Project status chart data
    const statuses = ['Planning', 'In Progress', 'On Hold', 'Completed', 'Cancelled'];
    const statusCounts = await Promise.all(
      statuses.map(async (st) => {
        const count = await Project.countDocuments({ status: st });
        return { status: st, count };
      })
    );

    // Monthly earnings chart data for the last 6 months
    const monthlyEarnings = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const year = d.getFullYear();
      const month = d.getMonth();

      const startOfMonth = new Date(year, month, 1);
      const endOfMonth = new Date(year, month + 1, 0, 23, 59, 59, 999);

      const monthPayments = await Payment.find({
        paymentDate: { $gte: startOfMonth, $lte: endOfMonth },
      });

      const monthTotal = monthPayments.reduce((acc, curr) => acc + (curr.amount || 0), 0);
      const monthName = startOfMonth.toLocaleString('default', { month: 'short' });

      monthlyEarnings.push({
        month: monthName,
        earnings: monthTotal,
      });
    }

    res.json({
      totalClients,
      totalProjects,
      activeProjects,
      completedProjects,
      totalEarnings,
      outstandingPayments,
      upcomingDeadlines,
      statusChartData: statusCounts,
      earningsChartData: monthlyEarnings,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
