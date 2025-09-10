import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { crewAISimulator } from "./services/crewai-simulator";
import { insertJobSchema } from "@shared/schema";
import type { WebSocketMessage } from "@shared/schema";

interface WebSocketClient extends WebSocket {
  clientId?: string;
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // WebSocket server setup
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  const clients = new Map<string, WebSocketClient>();

  // WebSocket connection handling
  wss.on('connection', (ws: WebSocketClient, req) => {
    const url = new URL(req.url!, `http://${req.headers.host}`);
    const clientId = url.searchParams.get('clientId') || `client_${Date.now()}`;
    
    ws.clientId = clientId;
    clients.set(clientId, ws);

    console.log(`WebSocket client connected: ${clientId}`);

    // Send connection confirmation
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'connection_status',
        data: { clientId, status: 'connected' }
      } as WebSocketMessage));
    }

    ws.on('close', () => {
      console.log(`WebSocket client disconnected: ${clientId}`);
      clients.delete(clientId);
    });

    ws.on('error', (error) => {
      console.error(`WebSocket error for client ${clientId}:`, error);
      clients.delete(clientId);
    });
  });

  // Broadcast function for simulator
  function broadcastMessage(message: WebSocketMessage) {
    const messageStr = JSON.stringify(message);
    clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(messageStr);
      }
    });
  }

  // Set up simulator event listeners
  crewAISimulator.on('message', broadcastMessage);

  // API Routes
  app.post('/api/generate', async (req, res) => {
    try {
      const validatedData = insertJobSchema.parse(req.body);
      
      // Create new job with all required fields
      const job = await storage.createJob(validatedData);
      
      // Start code generation asynchronously
      setImmediate(() => {
        crewAISimulator.startCodeGeneration(job.id, validatedData.requirements, validatedData.framework, validatedData.language);
      });

      res.json({
        success: true,
        jobId: job.id,
        message: 'Code generation started'
      });
    } catch (error) {
      console.error('Error starting code generation:', error);
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Invalid request data'
      });
    }
  });

  app.get('/api/jobs/:id', async (req, res) => {
    try {
      const job = await storage.getJob(req.params.id);
      if (!job) {
        return res.status(404).json({ error: 'Job not found' });
      }
      res.json(job);
    } catch (error) {
      console.error('Error fetching job:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.get('/api/jobs/:id/tasks', async (req, res) => {
    try {
      const tasks = await storage.getTasksByJob(req.params.id);
      res.json(tasks);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.get('/api/jobs/:id/messages', async (req, res) => {
    try {
      const messages = await storage.getMessagesByJob(req.params.id);
      res.json(messages);
    } catch (error) {
      console.error('Error fetching messages:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  return httpServer;
}
