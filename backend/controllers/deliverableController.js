const Deliverable = require('../models/Deliverable');

exports.getDeliverables = async (req, res) => {
  try {
    const { projectId, status } = req.query;
    let filter = {};

    if (projectId) {
      filter.projectId = projectId;
    }
    if (status && status !== 'All') {
      filter.status = status;
    }

    const deliverables = await Deliverable.find(filter)
      .populate('projectId', 'title status deadline')
      .sort({ createdAt: -1 });

    res.json(deliverables);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getDeliverableById = async (req, res) => {
  try {
    const deliverable = await Deliverable.findById(req.params.id).populate('projectId', 'title status');
    if (!deliverable) {
      return res.status(404).json({ error: 'Deliverable not found' });
    }
    res.json(deliverable);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createDeliverable = async (req, res) => {
  try {
    const deliverable = await Deliverable.create(req.body);
    const populated = await deliverable.populate('projectId', 'title status');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.updateDeliverable = async (req, res) => {
  try {
    const deliverable = await Deliverable.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('projectId', 'title status');

    if (!deliverable) {
      return res.status(404).json({ error: 'Deliverable not found' });
    }
    res.json(deliverable);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteDeliverable = async (req, res) => {
  try {
    const deliverable = await Deliverable.findByIdAndDelete(req.params.id);
    if (!deliverable) {
      return res.status(404).json({ error: 'Deliverable not found' });
    }
    res.json({ message: 'Deliverable deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
