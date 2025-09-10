import { type User, type InsertUser, type UserSession, type CodeGenerationJob, type InsertJob, type WorkflowTask, type AgentMessage } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserPassword(userId: string, hashedPassword: string): Promise<void>;
  updateUserLastLogin(userId: string, ipAddress: string): Promise<void>;
  incrementFailedLoginAttempts(userId: string): Promise<void>;
  resetFailedLoginAttempts(userId: string): Promise<void>;
  lockUser(userId: string, lockUntil: Date): Promise<void>;
  
  // Session management
  createSession(sessionData: {
    userId: string;
    token: string;
    refreshToken: string;
    deviceInfo?: string;
    ipAddress?: string;
    userAgent?: string;
    expiresAt: Date;
    refreshExpiresAt: Date;
  }): Promise<UserSession>;
  getSessionByToken(token: string): Promise<UserSession | undefined>;
  getSessionByRefreshToken(refreshToken: string): Promise<UserSession | undefined>;
  updateSessionLastUsed(sessionId: string): Promise<void>;
  revokeSession(sessionId: string): Promise<void>;
  revokeAllUserSessions(userId: string): Promise<void>;
  cleanupExpiredSessions(): Promise<void>;
  
  // Job management
  createJob(job: InsertJob & { userId: string }): Promise<CodeGenerationJob>;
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
  private sessions: Map<string, UserSession>;
  private jobs: Map<string, CodeGenerationJob>;
  private tasks: Map<string, WorkflowTask>;
  private messages: Map<string, AgentMessage>;

  constructor() {
    this.users = new Map();
    this.sessions = new Map();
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

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const now = new Date();
    const user: User = { 
      ...insertUser, 
      id,
      firstName: insertUser.firstName || null,
      lastName: insertUser.lastName || null,
      avatar: insertUser.avatar || null,
      preferences: insertUser.preferences as any || null,
      emailVerified: false,
      isActive: true,
      role: 'user',
      twoFactorEnabled: false,
      twoFactorSecret: null,
      failedLoginAttempts: 0,
      lastLoginAt: null,
      lastLoginIP: null,
      lockedUntil: null,
      createdAt: now,
      updatedAt: now
    };
    this.users.set(id, user);
    return user;
  }

  async updateUserPassword(userId: string, hashedPassword: string): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.password = hashedPassword;
      user.updatedAt = new Date();
      this.users.set(userId, user);
    }
  }

  async updateUserLastLogin(userId: string, ipAddress: string): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.lastLoginAt = new Date();
      user.lastLoginIP = ipAddress;
      user.updatedAt = new Date();
      this.users.set(userId, user);
    }
  }

  async incrementFailedLoginAttempts(userId: string): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
      user.updatedAt = new Date();
      this.users.set(userId, user);
    }
  }

  async resetFailedLoginAttempts(userId: string): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.failedLoginAttempts = 0;
      user.lockedUntil = null;
      user.updatedAt = new Date();
      this.users.set(userId, user);
    }
  }

  async lockUser(userId: string, lockUntil: Date): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.lockedUntil = lockUntil;
      user.updatedAt = new Date();
      this.users.set(userId, user);
    }
  }

  async createJob(insertJob: InsertJob & { userId: string }): Promise<CodeGenerationJob> {
    const id = randomUUID();
    const now = new Date();
    const job: CodeGenerationJob = {
      id,
      userId: insertJob.userId,
      title: insertJob.title,
      requirements: insertJob.requirements,
      framework: insertJob.framework,
      language: insertJob.language,
      priority: insertJob.priority,
      status: 'pending',
      progress: 0,
      estimatedDuration: null,
      actualDuration: null,
      generatedCode: null,
      fileTree: null,
      errorMessage: null,
      costCredits: null,
      qualityScore: null,
      startedAt: null,
      completedAt: null,
      createdAt: now,
      updatedAt: now,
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
    const now = new Date();
    const task: WorkflowTask = {
      id,
      jobId,
      parentTaskId: null,
      agentType,
      taskName,
      description: null,
      status: 'pending',
      progress: 0,
      output: null,
      errorMessage: null,
      retryCount: 0,
      maxRetries: 3,
      estimatedDuration: null,
      actualDuration: null,
      dependencies: null,
      startedAt: null,
      completedAt: null,
      createdAt: now,
      updatedAt: now,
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
      taskId: null,
      agentType: messageData.agentType,
      messageType: 'info',
      message: messageData.message,
      metadata: null,
      isInternal: false,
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

  // Session management methods
  async createSession(sessionData: {
    userId: string;
    token: string;
    refreshToken: string;
    deviceInfo?: string;
    ipAddress?: string;
    userAgent?: string;
    expiresAt: Date;
    refreshExpiresAt: Date;
  }): Promise<UserSession> {
    const id = randomUUID();
    const now = new Date();
    const session: UserSession = {
      id,
      userId: sessionData.userId,
      token: sessionData.token,
      refreshToken: sessionData.refreshToken,
      deviceInfo: sessionData.deviceInfo || null,
      ipAddress: sessionData.ipAddress || null,
      userAgent: sessionData.userAgent || null,
      location: null,
      isRevoked: false,
      expiresAt: sessionData.expiresAt,
      refreshExpiresAt: sessionData.refreshExpiresAt,
      lastUsedAt: now,
      createdAt: now,
    };
    this.sessions.set(id, session);
    return session;
  }

  async getSessionByToken(token: string): Promise<UserSession | undefined> {
    return Array.from(this.sessions.values()).find(
      (session) => session.token === token && !session.isRevoked && session.expiresAt > new Date(),
    );
  }

  async getSessionByRefreshToken(refreshToken: string): Promise<UserSession | undefined> {
    return Array.from(this.sessions.values()).find(
      (session) => session.refreshToken === refreshToken && !session.isRevoked && session.refreshExpiresAt > new Date(),
    );
  }

  async updateSessionLastUsed(sessionId: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.lastUsedAt = new Date();
      this.sessions.set(sessionId, session);
    }
  }

  async revokeSession(sessionId: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.isRevoked = true;
      this.sessions.set(sessionId, session);
    }
  }

  async revokeAllUserSessions(userId: string): Promise<void> {
    Array.from(this.sessions.entries()).forEach(([sessionId, session]) => {
      if (session.userId === userId) {
        session.isRevoked = true;
        this.sessions.set(sessionId, session);
      }
    });
  }

  async cleanupExpiredSessions(): Promise<void> {
    const now = new Date();
    Array.from(this.sessions.entries()).forEach(([sessionId, session]) => {
      if (session.refreshExpiresAt < now) {
        this.sessions.delete(sessionId);
      }
    });
  }
}

export const storage = new MemStorage();
