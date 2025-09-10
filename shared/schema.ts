import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const codeGenerationJobs = pgTable("code_generation_jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requirements: text("requirements").notNull(),
  framework: text("framework").notNull(),
  language: text("language").notNull(),
  status: text("status").notNull(), // 'pending', 'running', 'completed', 'failed'
  progress: integer("progress").default(0),
  generatedCode: jsonb("generated_code"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const workflowTasks = pgTable("workflow_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull(),
  agentType: text("agent_type").notNull(),
  taskName: text("task_name").notNull(),
  status: text("status").notNull(), // 'pending', 'in_progress', 'completed', 'failed'
  progress: integer("progress").default(0),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const agentMessages = pgTable("agent_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull(),
  agentType: text("agent_type").notNull(),
  message: text("message").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertJobSchema = createInsertSchema(codeGenerationJobs).pick({
  requirements: true,
  framework: true,
  language: true,
});

export const insertTaskSchema = createInsertSchema(workflowTasks).pick({
  jobId: true,
  agentType: true,
  taskName: true,
});

export const insertMessageSchema = createInsertSchema(agentMessages).pick({
  jobId: true,
  agentType: true,
  message: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type CodeGenerationJob = typeof codeGenerationJobs.$inferSelect;
export type InsertJob = z.infer<typeof insertJobSchema>;
export type WorkflowTask = typeof workflowTasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type AgentMessage = typeof agentMessages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

// WebSocket Message Types
export interface TaskUpdateMessage {
  taskId: string;
  status: string;
  progress: number;
  agentType: string;
  taskName: string;
}

export interface AgentMessageData {
  agentType: string;
  message: string;
  timestamp: string;
}

export interface JobStatusMessage {
  jobId: string;
  status: string;
  progress: number;
}

export interface CodeUpdateMessage {
  filename: string;
  content: string;
  language: string;
}

export interface ConnectionStatusMessage {
  clientId: string;
  status: string;
}

export type WebSocketMessage = 
  | { type: 'task_update'; data: TaskUpdateMessage }
  | { type: 'agent_message'; data: AgentMessageData }
  | { type: 'job_status'; data: JobStatusMessage }
  | { type: 'code_update'; data: CodeUpdateMessage }
  | { type: 'connection_status'; data: ConnectionStatusMessage };
