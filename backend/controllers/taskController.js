const Task = require('../models/Task');
const Project = require('../models/Project');

async function updateProjectProgress(projectId) {
  try {
    const tasks = await Task.find({ projectId });
    if (!tasks || tasks.length === 0) return;
    const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
    const progress = Math.round((completedTasks / tasks.length) * 100);
    await Project.findByIdAndUpdate(projectId, { progress });
  } catch (err) {
    console.error('Error updating project progress:', err);
  }
}

exports.getTasks = async (req, res) => {
  try {
    const { projectId, status, priority } = req.query;
    let filter = {};

    if (projectId) {
      filter.projectId = projectId;
    }
    if (status && status !== 'All') {
      filter.status = status;
    }
    if (priority && priority !== 'All') {
      filter.priority = priority;
    }

    const tasks = await Task.find(filter)
      .populate('projectId', 'title status deadline')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('projectId', 'title status');
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createTask = async (req, res) => {
  try {
    const task = await Task.create(req.body);
    await updateProjectProgress(task.projectId);
    const populated = await task.populate('projectId', 'title status');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('projectId', 'title status');

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    await updateProjectProgress(task.projectId);
    res.json(task);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    await updateProjectProgress(task.projectId);
    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
