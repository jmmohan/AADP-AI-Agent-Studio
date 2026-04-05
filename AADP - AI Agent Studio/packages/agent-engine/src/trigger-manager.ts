import { Queue, Worker, type Job } from "bullmq";
import type { Redis } from "ioredis";

export interface TriggerJobData {
  flowId: string;
  triggerRef: string;
  payload: Record<string, unknown>;
  triggerType: string;
}

export class TriggerManager {
  private flowQueue: Queue<TriggerJobData>;
  private worker: Worker<TriggerJobData> | null = null;

  constructor(private redis: Redis) {
    this.flowQueue = new Queue<TriggerJobData>("aadp:flow-executions", {
      connection: redis,
    });
  }

  async registerSchedule(
    flowSlug: string,
    flowId: string,
    cronExpression: string
  ): Promise<void> {
    await this.flowQueue.add(
      `schedule:${flowSlug}`,
      {
        flowId,
        triggerRef: `scheduled-${Date.now()}`,
        payload: {},
        triggerType: "SCHEDULE",
      },
      {
        repeat: { pattern: cronExpression },
        jobId: `schedule:${flowSlug}`,
      }
    );
  }

  async removeSchedule(flowSlug: string): Promise<void> {
    const repeatableJobs = await this.flowQueue.getRepeatableJobs();
    for (const job of repeatableJobs) {
      if (job.name === `schedule:${flowSlug}`) {
        await this.flowQueue.removeRepeatableByKey(job.key);
      }
    }
  }

  async enqueueExecution(
    flowId: string,
    triggerRef: string,
    payload: Record<string, unknown>,
    triggerType: string
  ): Promise<string> {
    const job = await this.flowQueue.add(
      "flow-execution",
      { flowId, triggerRef, payload, triggerType },
      {
        attempts: 1,
        removeOnComplete: 100,
        removeOnFail: 50,
      }
    );
    return job.id ?? "";
  }

  startWorker(
    handler: (job: Job<TriggerJobData>) => Promise<void>
  ): void {
    this.worker = new Worker<TriggerJobData>(
      "aadp:flow-executions",
      handler,
      {
        connection: this.redis,
        concurrency: 5,
        limiter: { max: 10, duration: 60_000 },
      }
    );
  }

  async shutdown(): Promise<void> {
    await this.worker?.close();
    await this.flowQueue.close();
  }
}
