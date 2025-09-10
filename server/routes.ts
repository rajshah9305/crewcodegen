import type { WebSocketMessage } from "@shared/schema";
import { insertJobSchema } from "@shared/schema";
import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocket, WebSocketServer } from "ws";
import { crewAISimulator } from "./services/crewai-simulator";
import { storage } from "./storage";

interface WebSocketClient extends WebSocket {
  clientId?: string;
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  });

  // WebSocket server setup
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });
  const clients = new Map<string, WebSocketClient>();

  // WebSocket connection handling
  wss.on("connection", (ws: WebSocketClient, req) => {
    const url = new URL(req.url!, `http://${req.headers.host}`);
    const clientId = url.searchParams.get("clientId") || `client_${Date.now()}`;

    ws.clientId = clientId;
    clients.set(clientId, ws);

    console.log(`WebSocket client connected: ${clientId}`);

    // Send connection confirmation
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          type: "connection_status",
          data: { clientId, status: "connected" },
        } as WebSocketMessage)
      );
    }

    ws.on("close", () => {
      console.log(`WebSocket client disconnected: ${clientId}`);
      clients.delete(clientId);
    });

    ws.on("error", error => {
      console.error(`WebSocket error for client ${clientId}:`, error);
      clients.delete(clientId);
    });
  });

  // Broadcast function for simulator
  function broadcastMessage(message: WebSocketMessage) {
    const messageStr = JSON.stringify(message);
    clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(messageStr);
      }
    });
  }

  // Set up simulator event listeners
  crewAISimulator.on("message", broadcastMessage);

  // Job Management Routes (No Authentication Required)
  app.post("/api/generate", async (req, res) => {
    try {
      // Parse base request data
      const baseData = req.body;

      // Generate title if not provided
      if (!baseData.title && baseData.framework && baseData.language) {
        baseData.title = `${baseData.framework} ${baseData.language} Application`;
      }

      // Set default values for required fields
      const jobData = {
        ...baseData,
        priority: baseData.priority || "normal",
        title: baseData.title || "Code Generation Project",
      };

      const validatedData = insertJobSchema.parse(jobData);

      // Create new job with all required fields
      const job = await storage.createJob(validatedData);

      // Start code generation asynchronously
      setImmediate(() => {
        crewAISimulator.startCodeGeneration(
          job.id,
          validatedData.requirements,
          validatedData.framework,
          validatedData.language
        );
      });

      res.json({
        success: true,
        jobId: job.id,
        message: "Code generation started",
      });
    } catch (error) {
      console.error("Error starting code generation:", error);
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : "Invalid request data",
        code: "GENERATION_ERROR",
      });
    }
  });

  app.get("/api/jobs/:id", async (req, res) => {
    try {
      const job = await storage.getJob(req.params.id);
      if (!job) {
        return res.status(404).json({
          success: false,
          error: "Job not found",
          code: "JOB_NOT_FOUND",
        });
      }

      res.json({
        success: true,
        data: job,
      });
    } catch (error) {
      console.error("Error fetching job:", error);
      res.status(500).json({
        success: false,
        error: "Internal server error",
        code: "JOB_FETCH_ERROR",
      });
    }
  });

  app.get("/api/jobs/:id/tasks", async (req, res) => {
    try {
      // Check if job exists
      const job = await storage.getJob(req.params.id);
      if (!job) {
        return res.status(404).json({
          success: false,
          error: "Job not found",
          code: "JOB_NOT_FOUND",
        });
      }

      const tasks = await storage.getTasksByJob(req.params.id);
      res.json({
        success: true,
        data: tasks,
      });
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({
        success: false,
        error: "Internal server error",
        code: "TASKS_FETCH_ERROR",
      });
    }
  });

  app.get("/api/jobs/:id/messages", async (req, res) => {
    try {
      // Check if job exists
      const job = await storage.getJob(req.params.id);
      if (!job) {
        return res.status(404).json({
          success: false,
          error: "Job not found",
          code: "JOB_NOT_FOUND",
        });
      }

      const messages = await storage.getMessagesByJob(req.params.id);
      res.json({
        success: true,
        data: messages,
      });
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({
        success: false,
        error: "Internal server error",
        code: "MESSAGES_FETCH_ERROR",
      });
    }
  });

  return httpServer;
}
