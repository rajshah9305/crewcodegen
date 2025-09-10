// Simplified in-memory storage
import {
  type AgentMessage,
  type CodeGenerationJob,
  type InsertJob,
  type WorkflowTask,
} from "@shared/schema";

export interface IStorage {
  // Job management
  createJob(job: InsertJob): Promise<CodeGenerationJob>;
  getJob(id: string): Promise<CodeGenerationJob | undefined>;
  updateJobStatus(id: string, status: string, progress: number): Promise<void>;
  updateJobCode(id: string, generatedCode: any): Promise<void>;

  // Task management
  createTask(
    jobId: string,
    agentType: string,
    taskName: string
  ): Promise<WorkflowTask>;
  getTasksByJob(jobId: string): Promise<WorkflowTask[]>;
  updateTask(id: string, status: string, progress: number): Promise<void>;

  // Message management
  addMessage(
    jobId: string,
    messageData: { agentType: string; message: string }
  ): Promise<AgentMessage>;
  getMessagesByJob(jobId: string): Promise<AgentMessage[]>;
}

export class MemStorage implements IStorage {
  private jobs: Map<string, CodeGenerationJob>;
  private tasks: Map<string, WorkflowTask>;
  private messages: Map<string, AgentMessage>;

  constructor() {
    this.jobs = new Map();
    this.tasks = new Map();
    this.messages = new Map();
  }

  async createJob(insertJob: InsertJob): Promise<CodeGenerationJob> {
    const job: CodeGenerationJob = {
      id: `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ...insertJob,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.jobs.set(job.id, job);
    return job;
  }

  async getJob(id: string): Promise<CodeGenerationJob | undefined> {
    return this.jobs.get(id);
  }

  async updateJobStatus(
    id: string,
    status: string,
    progress: number
  ): Promise<void> {
    const job = this.jobs.get(id);
    if (job) {
      job.status = status as any;
      job.progress = progress;
      job.updatedAt = new Date();
    }
  }

  async updateJobCode(id: string, generatedCode: any): Promise<void> {
    const job = this.jobs.get(id);
    if (job) {
      job.generatedCode = generatedCode;
      job.updatedAt = new Date();
    }
  }

  async createTask(
    jobId: string,
    agentType: string,
    taskName: string
  ): Promise<WorkflowTask> {
    const task: WorkflowTask = {
      id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      jobId,
      agentType,
      taskName,
      status: "pending",
      progress: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.tasks.set(task.id, task);
    return task;
  }

  async getTasksByJob(jobId: string): Promise<WorkflowTask[]> {
    return Array.from(this.tasks.values()).filter(task => task.jobId === jobId);
  }

  async updateTask(
    id: string,
    status: string,
    progress: number
  ): Promise<void> {
    const task = this.tasks.get(id);
    if (task) {
      task.status = status as any;
      task.progress = progress;
      task.updatedAt = new Date();
    }
  }

  async addMessage(
    jobId: string,
    messageData: { agentType: string; message: string }
  ): Promise<AgentMessage> {
    const message: AgentMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      jobId,
      agentType: messageData.agentType,
      message: messageData.message,
      timestamp: new Date(),
    };

    this.messages.set(message.id, message);
    return message;
  }

  async getMessagesByJob(jobId: string): Promise<AgentMessage[]> {
    return Array.from(this.messages.values()).filter(
      message => message.jobId === jobId
    );
  }
}

export const storage = new MemStorage();
