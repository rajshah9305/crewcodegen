// server/index.ts
import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import { nanoid } from "nanoid";
import winston from "winston";
import { codeGenerationService } from "./services/code-generation.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  ]
});

const app = express();
const httpServer = createServer(app);

// Configure Socket.IO with CORS
const io = new Server(httpServer, {
  cors: {
    origin: process.env.NODE_ENV === 'production' 
      ? process.env.FRONTEND_URL 
      : ["http://localhost:3000", "http://localhost:5173"],
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Middleware
app.use(helmet({
  contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false
}));

app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? process.env.FRONTEND_URL 
    : ["http://localhost:3000", "http://localhost:5173"],
  credentials: true
}));

app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info({
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip
    });
  });
  
  next();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: process.env.npm_package_version || '2.0.0',
    environment: process.env.NODE_ENV || 'development'
  });
});

// Code generation endpoint
app.post('/api/generate', async (req, res) => {
  try {
    const { requirements, framework, language } = req.body;
    
    // Validation
    if (!requirements || !framework || !language) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: requirements, framework, language'
      });
    }

    // Generate job ID
    const jobId = nanoid();
    
    // Start async generation
    setImmediate(() => {
      codeGenerationService.startGeneration({
        jobId,
        requirements: requirements.trim(),
        framework: framework.trim(),
        language: language.trim()
      });
    });

    res.json({
      success: true,
      jobId,
      message: 'Code generation started',
      estimatedTime: '30-60 seconds'
    });

  } catch (error) {
    logger.error('Code generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to start code generation'
    });
  }
});

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  const distPath = path.join(__dirname, '../dist/client');
  app.use(express.static(distPath));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
} else {
  // Development mode - Vite handles static serving
  app.get('/', (req, res) => {
    res.json({
      message: 'CrewCodeGen Live API Server',
      status: 'Development Mode',
      docs: '/api/health for health check'
    });
  });
}

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error('Unhandled error:', err);
  
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  
  res.status(status).json({
    success: false,
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Socket.IO connection handling
const activeConnections = new Map<string, any>();

io.on('connection', (socket) => {
  const clientId = socket.id;
  
  logger.info(`Client connected: ${clientId}`);
  activeConnections.set(clientId, {
    socket,
    connectedAt: new Date(),
    lastActivity: new Date()
  });
