import { type User, type InsertUser, type CodeGenerationJob, type InsertJob, type WorkflowTask, type InsertTask, type AgentMessage, type InsertMessage } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Job management
  createJob(job: InsertJob): Promise<CodeGenerationJob>;
  getJob(id: string): Promise<CodeGenerationJob | undefined>;
  updateJobStatus(id: string, status: string, progress: number): Promise<void>;
  updateJobCode(id: string, generatedCode: any): Promise<void>;
  
  // Task management
  createTask(jobId: string, agentType: string, taskName: string): Promise<WorkflowTask>;
  getTasksByJob(jobId: string): Promise<WorkflowTask[]>;
  updateTask(id: string, status: string, progress: number): Promise<void>;
  
  // Message management
  addMessage(jobId: string, messageData: { agentType: string; message: string }): Promise<AgentMessage>;
  getMessagesByJob(jobId: string): Promise<AgentMessage[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private jobs: Map<string, CodeGenerationJob>;
  private tasks: Map<string, WorkflowTask>;
  private messages: Map<string, AgentMessage>;

  constructor() {
    this.users = new Map();
    this.jobs = new Map();
    this.tasks = new Map();
    this.messages = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createJob(insertJob: InsertJob): Promise<CodeGenerationJob> {
    const id = randomUUID();
    const job: CodeGenerationJob = {
      ...insertJob,
      id,
      status: 'pending',
      progress: 0,
      generatedCode: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.jobs.set(id, job);
    return job;
  }

  async getJob(id: string): Promise<CodeGenerationJob | undefined> {
    return this.jobs.get(id);
  }

  async updateJobStatus(id: string, status: string, progress: number): Promise<void> {
    const job = this.jobs.get(id);
    if (job) {
      job.status = status;
      job.progress = progress;
      job.updatedAt = new Date();
      this.jobs.set(id, job);
    }
  }

  async updateJobCode(id: string, generatedCode: any): Promise<void> {
    const job = this.jobs.get(id);
    if (job) {
      job.generatedCode = generatedCode;
      job.updatedAt = new Date();
      this.jobs.set(id, job);
    }
  }

  async createTask(jobId: string, agentType: string, taskName: string): Promise<WorkflowTask> {
    const id = randomUUID();
    const task: WorkflowTask = {
      id,
      jobId,
      agentType,
      taskName,
      status: 'pending',
      progress: 0,
      startedAt: null,
      completedAt: null,
      createdAt: new Date(),
    };
    this.tasks.set(id, task);
    return task;
  }

  async getTasksByJob(jobId: string): Promise<WorkflowTask[]> {
    return Array.from(this.tasks.values()).filter(task => task.jobId === jobId);
  }

  async updateTask(id: string, status: string, progress: number): Promise<void> {
    const task = this.tasks.get(id);
    if (task) {
      task.status = status;
      task.progress = progress;
      if (status === 'in_progress' && !task.startedAt) {
        task.startedAt = new Date();
      }
      if (status === 'completed' && !task.completedAt) {
        task.completedAt = new Date();
      }
      this.tasks.set(id, task);
    }
  }

  async addMessage(jobId: string, messageData: { agentType: string; message: string }): Promise<AgentMessage> {
    const id = randomUUID();
    const message: AgentMessage = {
      id,
      jobId,
      agentType: messageData.agentType,
      message: messageData.message,
      timestamp: new Date(),
    };
    this.messages.set(id, message);
    return message;
  }

  async getMessagesByJob(jobId: string): Promise<AgentMessage[]> {
    return Array.from(this.messages.values())
      .filter(message => message.jobId === jobId)
      .sort((a, b) => (a.timestamp?.getTime() || 0) - (b.timestamp?.getTime() || 0));
  }
}

export const storage = new MemStorage();
