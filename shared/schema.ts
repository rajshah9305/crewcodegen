// Simplified schema for core functionality
import { z } from "zod";

// ==================== CODE GENERATION ====================

export const jobSchema = z.object({
  id: z.string(),
  title: z.string(),
  requirements: z.string(),
  framework: z.string(),
  language: z.string(),
  status: z
    .enum(["pending", "running", "completed", "failed"])
    .default("pending"),
  progress: z.number().min(0).max(100).default(0),
  generatedCode: z.record(z.string()).optional(),
  error: z.string().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const insertJobSchema = jobSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const taskSchema = z.object({
  id: z.string(),
  jobId: z.string(),
  agentType: z.string(),
  taskName: z.string(),
  status: z
    .enum(["pending", "in_progress", "completed", "failed"])
    .default("pending"),
  progress: z.number().min(0).max(100).default(0),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const messageSchema = z.object({
  id: z.string(),
  jobId: z.string(),
  agentType: z.string(),
  message: z.string(),
  timestamp: z.date(),
});

// ==================== WEBSOCKET MESSAGES ====================

export interface WebSocketMessage {
  type:
    | "task_update"
    | "agent_message"
    | "job_status"
    | "code_update"
    | "connection_status";
  data: any;
  timestamp?: string;
  userId?: string;
}

export interface TaskUpdateMessage {
  taskId: string;
  jobId: string;
  status: string;
  progress: number;
  agentType: string;
  taskName: string;
  error?: string;
}

export interface AgentMessageData {
  agentType: string;
  message: string;
  messageType: "info" | "warning" | "error" | "success";
  timestamp: string;
}

export interface JobStatusMessage {
  jobId: string;
  status: string;
  progress: number;
  error?: string;
}

export interface CodeUpdateMessage {
  filename: string;
  content: string;
  language: string;
  jobId: string;
}

export interface ConnectionStatusMessage {
  clientId: string;
  status: string;
}

// ==================== TYPES ====================

export type CodeGenerationJob = z.infer<typeof jobSchema>;
export type InsertJob = z.infer<typeof insertJobSchema>;
export type WorkflowTask = z.infer<typeof taskSchema>;
export type AgentMessage = z.infer<typeof messageSchema>;

// ==================== API RESPONSES ====================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  code?: string;
}
