import Project from '@/models/Project';
import Task from '@/models/Task';
import { Types } from 'mongoose';

/**
 * Helper function to calculate and update a project's progress percentage
 * based on the number of completed tasks versus total tasks.
 * Formula: (Completed Tasks / Total Tasks) * 100
 */
export async function recalculateProjectProgress(
  projectId: string | Types.ObjectId
): Promise<void> {
  try {
    const tasks = await Task.find({ projectId });
    if (tasks.length === 0) {
      return;
    }
    const completedCount = tasks.filter((t) => t.status === 'Completed').length;
    const progress = Math.round((completedCount / tasks.length) * 100);

    await Project.findByIdAndUpdate(projectId, { progress });
  } catch (error) {
    console.error('Error recalculating project progress:', error);
  }
}
