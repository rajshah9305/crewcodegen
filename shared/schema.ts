import { pgTable, varchar, text, timestamp, jsonb, integer, boolean, index, decimal } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';

// ==================== ENHANCED USER MANAGEMENT ====================

// Users table - Enhanced with proper authentication fields
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  avatar: text("avatar_url"),
  role: text("role").notNull().default("user"), // user, admin, premium
  emailVerified: boolean("email_verified").default(false),
  isActive: boolean("is_active").default(true),
  twoFactorEnabled: boolean("two_factor_enabled").default(false),
  twoFactorSecret: text("two_factor_secret"),
  preferences: jsonb("preferences").$type<UserPreferences>(),
  lastLoginAt: timestamp("last_login_at"),
  lastLoginIP: text("last_login_ip"),
  failedLoginAttempts: integer("failed_login_attempts").default(0),
  lockedUntil: timestamp("locked_until"),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
}, (table) => ({
  emailIdx: index("users_email_idx").on(table.email),
  usernameIdx: index("users_username_idx").on(table.username),
  roleIdx: index("users_role_idx").on(table.role),
}));

// User sessions for JWT token blacklisting and session management
export const userSessions = pgTable("user_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  refreshToken: text("refresh_token").notNull().unique(),
  deviceInfo: text("device_info"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  location: jsonb("location").$type<{ country?: string; city?: string; }>(),
  isRevoked: boolean("is_revoked").default(false),
  expiresAt: timestamp("expires_at").notNull(),
  refreshExpiresAt: timestamp("refresh_expires_at").notNull(),
  lastUsedAt: timestamp("last_used_at").default(sql`now()`),
  createdAt: timestamp("created_at").default(sql`now()`),
}, (table) => ({
  userIdIdx: index("sessions_user_id_idx").on(table.userId),
  tokenIdx: index("sessions_token_idx").on(table.token),
  refreshTokenIdx: index("sessions_refresh_token_idx").on(table.refreshToken),
}));

// Password reset tokens
export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
  createdAt: timestamp("created_at").default(sql`now()`),
}, (table) => ({
  tokenIdx: index("reset_tokens_token_idx").on(table.token),
  userIdIdx: index("reset_tokens_user_id_idx").on(table.userId),
}));

// Email verification tokens
export const emailVerificationTokens = pgTable("email_verification_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
  createdAt: timestamp("created_at").default(sql`now()`),
}, (table) => ({
  tokenIdx: index("verification_tokens_token_idx").on(table.token),
}));

// ==================== AUDIT & SECURITY ====================

// Audit log for security and compliance
export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id, { onDelete: "set null" }),
  action: text("action").notNull(), // login, logout, password_change, job_create, etc.
  resource: text("resource"), // job, user, etc.
  resourceId: text("resource_id"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  success: boolean("success").default(true),
  errorMessage: text("error_message"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").default(sql`now()`),
}, (table) => ({
  userIdIdx: index("audit_logs_user_id_idx").on(table.userId),
  actionIdx: index("audit_logs_action_idx").on(table.action),
  resourceIdx: index("audit_logs_resource_idx").on(table.resource),
  createdAtIdx: index("audit_logs_created_at_idx").on(table.createdAt),
}));

// API Rate limiting
export const rateLimits = pgTable("rate_limits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  identifier: text("identifier").notNull(), // IP address or user ID
  endpoint: text("endpoint").notNull(),
  requestCount: integer("request_count").default(1),
  windowStart: timestamp("window_start").default(sql`now()`),
  resetAt: timestamp("reset_at").notNull(),
  createdAt: timestamp("created_at").default(sql`now()`),
}, (table) => ({
  identifierEndpointIdx: index("rate_limits_identifier_endpoint_idx").on(table.identifier, table.endpoint),
  resetAtIdx: index("rate_limits_reset_at_idx").on(table.resetAt),
}));

// ==================== JOB MANAGEMENT ====================

// Code Generation Jobs - Enhanced with user association and priority system
export const codeGenerationJobs = pgTable("code_generation_jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  requirements: text("requirements").notNull(),
  framework: text("framework").notNull(),
  language: text("language").notNull(),
  priority: text("priority").notNull().default("normal"), // low, normal, high, urgent
  status: text("status").notNull().default("pending"), // pending, queued, running, completed, failed, cancelled
  progress: integer("progress").default(0),
  estimatedDuration: integer("estimated_duration_seconds"),
  actualDuration: integer("actual_duration_seconds"),
  generatedCode: jsonb("generated_code"),
  fileTree: jsonb("file_tree"),
  errorMessage: text("error_message"),
  costCredits: decimal("cost_credits", { precision: 10, scale: 2 }),
  qualityScore: integer("quality_score"), // 1-100
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
}, (table) => ({
  userIdIdx: index("jobs_user_id_idx").on(table.userId),
  statusIdx: index("jobs_status_idx").on(table.status),
  priorityIdx: index("jobs_priority_idx").on(table.priority),
  createdAtIdx: index("jobs_created_at_idx").on(table.createdAt),
}));

// Workflow Tasks - Enhanced with better tracking and agent management
export const workflowTasks = pgTable("workflow_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull().references(() => codeGenerationJobs.id, { onDelete: "cascade" }),
  parentTaskId: varchar("parent_task_id"),
  agentType: text("agent_type").notNull(),
  taskName: text("task_name").notNull(),
  description: text("description"),
  status: text("status").notNull().default("pending"), // pending, running, completed, failed, cancelled
  progress: integer("progress").default(0),
  output: jsonb("output"),
  errorMessage: text("error_message"),
  retryCount: integer("retry_count").default(0),
  maxRetries: integer("max_retries").default(3),
  estimatedDuration: integer("estimated_duration_seconds"),
  actualDuration: integer("actual_duration_seconds"),
  dependencies: jsonb("dependencies").$type<string[]>(),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
}, (table) => ({
  jobIdIdx: index("tasks_job_id_idx").on(table.jobId),
  statusIdx: index("tasks_status_idx").on(table.status),
  agentTypeIdx: index("tasks_agent_type_idx").on(table.agentType),
  parentTaskIdx: index("tasks_parent_task_idx").on(table.parentTaskId),
}));

// Agent Messages - Enhanced with better structure and metadata
export const agentMessages = pgTable("agent_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull().references(() => codeGenerationJobs.id, { onDelete: "cascade" }),
  taskId: varchar("task_id").references(() => workflowTasks.id, { onDelete: "set null" }),
  agentType: text("agent_type").notNull(),
  messageType: text("message_type").notNull().default("info"), // info, warning, error, success
  message: text("message").notNull(),
  metadata: jsonb("metadata"),
  isInternal: boolean("is_internal").default(false), // internal agent communications
  timestamp: timestamp("timestamp").default(sql`now()`),
}, (table) => ({
  jobIdIdx: index("messages_job_id_idx").on(table.jobId),
  taskIdIdx: index("messages_task_id_idx").on(table.taskId),
  agentTypeIdx: index("messages_agent_type_idx").on(table.agentType),
  timestampIdx: index("messages_timestamp_idx").on(table.timestamp),
}));

// ==================== SYSTEM MONITORING ====================

// System metrics and monitoring
export const systemMetrics = pgTable("system_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  metricType: text("metric_type").notNull(), // cpu_usage, memory_usage, job_completion_rate, etc.
  value: jsonb("value").notNull(),
  tags: jsonb("tags").$type<Record<string, string>>(),
  timestamp: timestamp("timestamp").default(sql`now()`),
}, (table) => ({
  metricTypeIdx: index("metrics_type_idx").on(table.metricType),
  timestampIdx: index("metrics_timestamp_idx").on(table.timestamp),
}));

// Application health checks
export const healthChecks = pgTable("health_checks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  service: text("service").notNull(),
  status: text("status").notNull(), // healthy, degraded, unhealthy
  responseTime: integer("response_time_ms"),
  errorMessage: text("error_message"),
  metadata: jsonb("metadata"),
  timestamp: timestamp("timestamp").default(sql`now()`),
}, (table) => ({
  serviceIdx: index("health_checks_service_idx").on(table.service),
  statusIdx: index("health_checks_status_idx").on(table.status),
  timestampIdx: index("health_checks_timestamp_idx").on(table.timestamp),
}));

// ==================== FEATURE FLAGS & ANALYTICS ====================

// Feature flags for gradual rollouts
export const featureFlags = pgTable("feature_flags", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  description: text("description"),
  enabled: boolean("enabled").default(false),
  rolloutPercentage: integer("rollout_percentage").default(0), // 0-100
  conditions: jsonb("conditions").$type<Record<string, any>>(),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
}, (table) => ({
  nameIdx: index("feature_flags_name_idx").on(table.name),
}));

// Analytics events
export const analyticsEvents = pgTable("analytics_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id, { onDelete: "set null" }),
  sessionId: varchar("session_id"),
  event: text("event").notNull(),
  properties: jsonb("properties"),
  timestamp: timestamp("timestamp").default(sql`now()`),
}, (table) => ({
  userIdIdx: index("analytics_user_id_idx").on(table.userId),
  eventIdx: index("analytics_event_idx").on(table.event),
  timestampIdx: index("analytics_timestamp_idx").on(table.timestamp),
}));

// User feedback and ratings
export const jobFeedback = pgTable("job_feedback", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").notNull().references(() => codeGenerationJobs.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(), // 1-5 stars
  feedback: text("feedback"),
  tags: jsonb("tags").$type<string[]>(),
  createdAt: timestamp("created_at").default(sql`now()`),
}, (table) => ({
  jobIdIdx: index("feedback_job_id_idx").on(table.jobId),
  userIdIdx: index("feedback_user_id_idx").on(table.userId),
  ratingIdx: index("feedback_rating_idx").on(table.rating),
}));

// ==================== ENHANCED VALIDATION SCHEMAS ====================

// User preferences interface
export interface UserPreferences {
  theme?: 'light' | 'dark' | 'system';
  notifications?: {
    email?: boolean;
    push?: boolean;
    jobComplete?: boolean;
    jobFailed?: boolean;
    weeklyReport?: boolean;
  };
  defaultFramework?: string;
  defaultLanguage?: string;
  codeStyle?: {
    indentation?: 'spaces' | 'tabs';
    indentSize?: number;
    maxLineLength?: number;
  };
}

// Enhanced Zod schemas for validation
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastLoginAt: true,
  lastLoginIP: true,
  failedLoginAttempts: true,
  lockedUntil: true,
  twoFactorSecret: true,
}).extend({
  username: z.string().min(3, "Username must be at least 3 characters").max(50, "Username must be less than 50 characters").regex(/^[a-zA-Z0-9_-]+$/, "Username can only contain letters, numbers, hyphens, and underscores"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, "Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character"),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional(),
  twoFactorCode: z.string().optional(),
});

export const insertJobSchema = createInsertSchema(codeGenerationJobs).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
  startedAt: true,
  completedAt: true,
  actualDuration: true,
  costCredits: true,
  qualityScore: true,
}).extend({
  title: z.string().min(3, "Title must be at least 3 characters").max(200, "Title must be less than 200 characters"),
  requirements: z.string().min(10, "Requirements must be at least 10 characters").max(10000, "Requirements must be less than 10,000 characters"),
  framework: z.string().min(1, "Framework is required"),
  language: z.string().min(1, "Language is required"),
  priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"),
});

export const passwordResetSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Reset token is required"),
  password: z.string().min(8, "Password must be at least 8 characters").regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, "Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "Password must be at least 8 characters").regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, "Password must contain at least one lowercase letter, one uppercase letter, one number, and special character"),
});

export const updateUserProfileSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  avatar: z.string().url().optional(),
  preferences: z.object({
    theme: z.enum(['light', 'dark', 'system']).optional(),
    notifications: z.object({
      email: z.boolean().optional(),
      push: z.boolean().optional(),
      jobComplete: z.boolean().optional(),
      jobFailed: z.boolean().optional(),
      weeklyReport: z.boolean().optional(),
    }).optional(),
    defaultFramework: z.string().optional(),
    defaultLanguage: z.string().optional(),
    codeStyle: z.object({
      indentation: z.enum(['spaces', 'tabs']).optional(),
      indentSize: z.number().min(2).max(8).optional(),
      maxLineLength: z.number().min(80).max(200).optional(),
    }).optional(),
  }).optional(),
});

export const jobFeedbackSchema = z.object({
  rating: z.number().min(1).max(5),
  feedback: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

// ==================== TYPE EXPORTS ====================

// Database table types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type LoginCredentials = z.infer<typeof loginSchema>;
export type UserSession = typeof userSessions.$inferSelect;
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;
export type EmailVerificationToken = typeof emailVerificationTokens.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
export type RateLimit = typeof rateLimits.$inferSelect;

export type CodeGenerationJob = typeof codeGenerationJobs.$inferSelect;
export type InsertJob = z.infer<typeof insertJobSchema>;
export type WorkflowTask = typeof workflowTasks.$inferSelect;
export type AgentMessage = typeof agentMessages.$inferSelect;

export type SystemMetric = typeof systemMetrics.$inferSelect;
export type HealthCheck = typeof healthChecks.$inferSelect;
export type FeatureFlag = typeof featureFlags.$inferSelect;
export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;
export type JobFeedback = typeof jobFeedback.$inferSelect;

// Authentication types
export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  sessionId: string;
  iat?: number;
  exp?: number;
}

export interface AuthenticatedUser extends User {
  sessionId: string;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  code?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Job Queue types
export interface JobQueueData {
  jobId: string;
  userId: string;
  title: string;
  requirements: string;
  framework: string;
  language: string;
  priority: string;
}

// Email types
export interface EmailData {
  to: string;
  subject: string;
  template: string;
  data: Record<string, any>;
}

// Enhanced WebSocket message types
export interface WebSocketMessage {
  type: 'task_update' | 'agent_message' | 'job_status' | 'code_update' | 'connection_status' | 'system_metric' | 'user_notification' | 'rate_limit_warning';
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
  estimatedTimeRemaining?: number;
  error?: string;
}

export interface AgentMessageData {
  agentType: string;
  message: string;
  messageType: 'info' | 'warning' | 'error' | 'success';
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface JobStatusMessage {
  jobId: string;
  status: string;
  progress: number;
  estimatedTimeRemaining?: number;
  error?: string;
}

export interface CodeUpdateMessage {
  filename: string;
  content: string;
  language: string;
  jobId: string;
  taskId?: string;
}

export interface SystemMetricMessage {
  metricType: string;
  value: any;
  timestamp: string;
}

export interface UserNotificationMessage {
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  actionUrl?: string;
}

export interface RateLimitWarningMessage {
  endpoint: string;
  remainingRequests: number;
  resetTime: string;
}

export interface ConnectionStatusMessage {
  clientId: string;
  status: string;
}

// Health check types
export interface HealthCheckResult {
  service: string;
  status: 'healthy' | 'degraded' | 'unhealthy';
  responseTime?: number;
  error?: string;
  metadata?: Record<string, any>;
}

export interface SystemHealth {
  status: 'healthy' | 'degraded' | 'unhealthy';
  checks: HealthCheckResult[];
  timestamp: Date;
  uptime: number;
  version: string;
}

// Analytics event types
export interface AnalyticsEventData {
  userId?: string;
  sessionId?: string;
  event: string;
  properties: Record<string, any>;
}

// Error types
export interface AppError extends Error {
  statusCode?: number;
  code?: string;
  isOperational?: boolean;
}

// Request context types
export interface RequestContext {
  requestId: string;
  userId?: string;
  sessionId?: string;
  ipAddress?: string;
  userAgent?: string;
  startTime: number;
}

// Performance monitoring types
export interface PerformanceMetric {
  name: string;
  value: number;
  unit: string;
  tags?: Record<string, string>;
  timestamp: Date;
}