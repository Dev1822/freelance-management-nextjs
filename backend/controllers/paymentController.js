const Payment = require('../models/Payment');
const Project = require('../models/Project');

exports.getPayments = async (req, res) => {
  try {
    const { projectId, paymentType, paymentMethod } = req.query;
    let filter = {};

    if (projectId) {
      filter.projectId = projectId;
    }
    if (paymentType && paymentType !== 'All') {
      filter.paymentType = paymentType;
    }
    if (paymentMethod && paymentMethod !== 'All') {
      filter.paymentMethod = paymentMethod;
    }

    const payments = await Payment.find(filter)
      .populate('projectId', 'title budget status')
      .sort({ paymentDate: -1 });

    const totalAmount = payments.reduce((sum, p) => sum + (p.amount || 0), 0);

    res.json({ payments, totalAmount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id).populate('projectId', 'title budget status');
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    res.json(payment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createPayment = async (req, res) => {
  try {
    const payment = await Payment.create(req.body);
    const populated = await payment.populate('projectId', 'title budget status');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.updatePayment = async (req, res) => {
  try {
    const payment = await Payment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('projectId', 'title budget status');

    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    res.json(payment);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deletePayment = async (req, res) => {
  try {
    const payment = await Payment.findByIdAndDelete(req.params.id);
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }
    res.json({ message: 'Payment deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
