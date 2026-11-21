const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project reference is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Payment amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    paymentDate: {
      type: Date,
      default: Date.now,
    },
    paymentType: {
      type: String,
      enum: ['Advance', 'Milestone', 'Final'],
      default: 'Milestone',
    },
    paymentMethod: {
      type: String,
      enum: ['Bank Transfer', 'PayPal', 'Stripe', 'Credit Card', 'Cash', 'Other'],
      default: 'Bank Transfer',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.models.Payment || mongoose.model('Payment', PaymentSchema);
