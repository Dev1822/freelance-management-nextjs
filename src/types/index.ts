export interface IClient {
  _id?: string;
  name: string;
  email: string;
  phone?: string;
  companyName?: string;
  address?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type ProjectStatus = 'Planning' | 'In Progress' | 'On Hold' | 'Completed' | 'Cancelled';
export type ProjectPriority = 'Low' | 'Medium' | 'High';

export interface IProject {
  _id?: string;
  title: string;
  description?: string;
  clientId: string | IClient;
  budget: number;
  startDate?: string;
  deadline?: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  progress: number;
  createdAt?: string;
  updatedAt?: string;
}

export type TaskStatus = 'To Do' | 'In Progress' | 'Completed';
export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface ITask {
  _id?: string;
  title: string;
  description?: string;
  projectId: string | IProject;
  deadline?: string;
  priority: TaskPriority;
  status: TaskStatus;
  createdAt?: string;
  updatedAt?: string;
}

export type DeliverableStatus = 'Pending' | 'Submitted' | 'Approved' | 'Revision Required';

export interface IDeliverable {
  _id?: string;
  title: string;
  description?: string;
  projectId: string | IProject;
  submissionDate?: string;
  fileUrl?: string;
  status: DeliverableStatus;
  createdAt?: string;
  updatedAt?: string;
}

export type PaymentType = 'Advance' | 'Milestone' | 'Final';
export type PaymentMethod = 'Bank Transfer' | 'PayPal' | 'Stripe' | 'Credit Card' | 'Cash' | 'Other';

export interface IPayment {
  _id?: string;
  projectId: string | IProject;
  amount: number;
  paymentDate?: string;
  paymentType: PaymentType;
  paymentMethod: PaymentMethod;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface IDashboardStats {
  totalClients: number;
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalEarnings: number;
  outstandingPayments: number;
  upcomingDeadlines: Array<{
    _id: string;
    title: string;
    deadline: string;
    status: string;
    type: 'project' | 'task';
    clientName?: string;
    projectTitle?: string;
  }>;
  statusChartData: Array<{
    status: string;
    count: number;
  }>;
  earningsChartData: Array<{
    month: string;
    earnings: number;
  }>;
}
