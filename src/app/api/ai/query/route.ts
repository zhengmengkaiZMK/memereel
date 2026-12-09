import { respErr } from '@/shared/lib/resp';
import {
  findAITaskById,
  UpdateAITask,
  updateAITaskById,
  type AITask,
} from '@/shared/models/ai_task';
import { getUserInfo } from '@/shared/models/user';
import { getAIService } from '@/shared/services/ai';
import { falVideoTaskResponse, isFalVideoTask } from '@/shared/services/private-fal-videos';
import { ensureVideoShare, safeShareWork } from '@/shared/models/video-share';

async function respond(task: AITask) {
  if (task.mediaType === 'video' && task.status === 'success' && !task.deletedAt) {
    await safeShareWork(async () => {
      await ensureVideoShare(task);
    });
  }
  return falVideoTaskResponse(task);
}

export async function POST(req: Request) {
  try {
    const { taskId } = await req.json();
    if (!taskId) {
      return respErr('invalid params');
    }

    const user = await getUserInfo();
    if (!user) {
      return respErr('no auth, please sign in');
    }

    const task = await findAITaskById(taskId);
    if (!task || !task.taskId) {
      return respErr('task not found');
    }

    if (task.userId !== user.id) {
      return respErr('no permission');
    }

    if (['media-relay', 'task-relay'].includes(task.provider) && ['success', 'failed', 'canceled'].includes(task.status)) {
      if (['failed', 'canceled'].includes(task.status) && task.creditId) {
        await updateAITaskById(task.id, { status: task.status, creditId: task.creditId });
      }
      return respond(task);
    }

    if (isFalVideoTask(task) && task.status === 'success') {
      return respond(task);
    }

    const aiService = await getAIService();
    const aiProvider = aiService.getProvider(task.provider);
    if (!aiProvider) {
      return respErr('invalid ai provider');
    }

    const result = await aiProvider?.query?.({
      taskId: task.taskId,
      mediaType: task.mediaType,
      model: task.model,
      taskResult: task.taskResult ? JSON.parse(task.taskResult) : undefined,
    });

    if (!result?.taskStatus) {
      return respErr('query ai task failed');
    }

    // update ai task
    const updateAITask: UpdateAITask = {
      status: result.taskStatus,
      taskInfo: result.taskInfo ? JSON.stringify(result.taskInfo) : null,
      taskResult: result.taskResult ? JSON.stringify(result.taskResult) : null,
      creditId: task.creditId, // credit consumption record id
    };
    if (
      updateAITask.status !== task.status ||
      updateAITask.taskInfo !== task.taskInfo ||
      updateAITask.taskResult !== task.taskResult
    ) {
      await updateAITaskById(task.id, updateAITask);
    }

    task.status = updateAITask.status || '';
    task.taskInfo = updateAITask.taskInfo || null;
    task.taskResult = updateAITask.taskResult || null;

    return respond(task);
  } catch (e: any) {
    console.log('ai query failed', e);
    return respErr(e.message);
  }
}
