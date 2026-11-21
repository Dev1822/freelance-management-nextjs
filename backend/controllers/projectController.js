const Project = require('../models/Project');
const Task = require('../models/Task');
const Deliverable = require('../models/Deliverable');
const Payment = require('../models/Payment');

exports.getProjects = async (req, res) => {
  try {
    const { search, status, priority, clientId } = req.query;
    let filter = {};

    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }
    if (status && status !== 'All') {
      filter.status = status;
    }
    if (priority && priority !== 'All') {
      filter.priority = priority;
    }
    if (clientId) {
      filter.clientId = clientId;
    }

    const projects = await Project.find(filter)
      .populate('clientId', 'name email companyName')
      .sort({ createdAt: -1 });

    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate('clientId');
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const tasks = await Task.find({ projectId: project._id }).sort({ createdAt: -1 });
    const deliverables = await Deliverable.find({ projectId: project._id }).sort({ createdAt: -1 });
    const payments = await Payment.find({ projectId: project._id }).sort({ paymentDate: -1 });

    const totalPaid = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const outstanding = Math.max(0, (project.budget || 0) - totalPaid);

    res.json({
      project,
      tasks,
      deliverables,
      payments,
      financials: {
        budget: project.budget || 0,
        totalPaid,
        outstanding,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createProject = async (req, res) => {
  try {
    const project = await Project.create(req.body);
    const populated = await project.populate('clientId', 'name email companyName');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.updateProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('clientId', 'name email companyName');

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    res.json(project);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    // Cascade delete associated tasks, deliverables, payments
    await Task.deleteMany({ projectId: req.params.id });
    await Deliverable.deleteMany({ projectId: req.params.id });
    await Payment.deleteMany({ projectId: req.params.id });

    res.json({ message: 'Project and associated records deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
