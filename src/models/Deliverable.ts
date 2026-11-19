import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export type DeliverableStatus = 'Pending' | 'Submitted' | 'Approved' | 'Revision Required';

export interface IDeliverable extends Document {
  title: string;
  description?: string;
  projectId: Types.ObjectId;
  submissionDate: Date;
  fileUrl: string;
  status: DeliverableStatus;
  createdAt: Date;
  updatedAt: Date;
}

const DeliverableSchema = new Schema<IDeliverable>(
  {
    title: {
      type: String,
      required: [true, 'Deliverable title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project reference is required'],
    },
    submissionDate: {
      type: Date,
      default: Date.now,
    },
    fileUrl: {
      type: String,
      required: [true, 'File URL or external link is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Submitted', 'Approved', 'Revision Required'],
      default: 'Pending',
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

const Deliverable: Model<IDeliverable> =
  mongoose.models.Deliverable || mongoose.model<IDeliverable>('Deliverable', DeliverableSchema);

export default Deliverable;
