import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export type PaymentType = 'Advance' | 'Milestone' | 'Final';
export type PaymentMethod = 'Bank Transfer' | 'Credit Card' | 'PayPal' | 'Stripe' | 'Cash' | 'Other';

export interface IPayment extends Document {
  projectId: Types.ObjectId;
  amount: number;
  paymentDate: Date;
  paymentType: PaymentType;
  paymentMethod: PaymentMethod;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project reference is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Payment amount is required'],
      min: [0, 'Payment amount cannot be negative'],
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
      enum: ['Bank Transfer', 'Credit Card', 'PayPal', 'Stripe', 'Cash', 'Other'],
      default: 'Bank Transfer',
    },
    notes: {
      type: String,
      default: '',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const Payment: Model<IPayment> =
  mongoose.models.Payment || mongoose.model<IPayment>('Payment', PaymentSchema);

export default Payment;
