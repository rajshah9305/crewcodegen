import { Cerebras } from "@cerebras/cerebras_cloud_sdk";

// Initialize Cerebras client only if API key is available
const client = process.env.CEREBRAS_API_KEY
  ? new Cerebras({
      apiKey: process.env.CEREBRAS_API_KEY,
    })
  : null;

export interface CodeGenerationRequest {
  requirements: string;
  framework: string;
  language: string;
  agentRole: string;
  context?: string;
}

export class CerebrasService {
  async generateCode(request: CodeGenerationRequest): Promise<string> {
    // If no API key is configured, return a mock response for development
    if (!client) {
      console.warn("CEREBRAS_API_KEY not configured, returning mock response");
      return this.generateMockResponse(request);
    }

    const systemPrompt = this.buildSystemPrompt(request);
    const userPrompt = this.buildUserPrompt(request);

    try {
      const startTime = Date.now();

      const response = await client.chat.completions.create({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        model: "llama3.1-70b",
        max_tokens: 8192, // Reduced for faster response
        temperature: 0.4, // Lower temperature for more focused output
        top_p: 0.8, // Reduced for faster generation
        stream: false, // Disable streaming for faster completion
      });

      const duration = Date.now() - startTime;
      console.log(`Code generation completed in ${duration}ms for ${request.agentRole}`);

      return (response.choices as any)?.[0]?.message?.content || "";
    } catch (error) {
      console.error("Cerebras API error:", error);
      // Fallback to mock response on API error
      console.log("Falling back to mock response due to API error");
      return this.generateMockResponse(request);
    }
  }

  private generateMockResponse(request: CodeGenerationRequest): string {
    const mockResponses = {
      project_manager: `# Project Plan for ${request.framework} Application

## Project Overview
**Requirements:** ${request.requirements}
**Framework:** ${request.framework}
**Language:** ${request.language}

## Project Structure
\`\`\`
project/
├── src/
│   ├── components/
│   ├── services/
│   ├── utils/
│   └── types/
├── tests/
├── docs/
├── package.json
└── README.md
\`\`\`

## Development Phases
1. **Setup & Configuration** (Day 1)
   - Initialize ${request.framework} project
   - Configure build tools and dependencies
   - Set up development environment

2. **Core Development** (Days 2-4)
   - Implement main features
   - Create reusable components
   - Add business logic

3. **Testing & Quality** (Day 5)
   - Unit tests
   - Integration tests
   - Code review

4. **Deployment** (Day 6)
   - Production build
   - Deployment configuration
   - Documentation

## Risk Assessment
- **Low Risk:** Standard ${request.framework} patterns
- **Medium Risk:** Complex integrations
- **Mitigation:** Incremental development approach`,

      solution_architect: `# System Architecture Design

## Technology Stack
- **Frontend:** ${request.framework} with ${request.language}
- **Backend:** Node.js/Express REST API
- **Database:** PostgreSQL with Prisma ORM
- **Authentication:** JWT with refresh tokens
- **Caching:** Redis for session management
- **Deployment:** Docker containers

## System Components
\`\`\`
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend API   │    │   Database      │
│   ${request.framework}      │◄──►│   Express.js    │◄──►│   PostgreSQL     │
│   ${request.language}       │    │   ${request.language}        │    │   + Redis       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
\`\`\`

## API Design
\`\`\`typescript
// Core API Endpoints
GET    /api/health          // Health check
POST   /api/auth/login      // User authentication
GET    /api/users           // User management
POST   /api/data            // Data operations
\`\`\`

## Database Schema
- **Users:** Authentication and profile data
- **Sessions:** JWT token management
- **Application Data:** Core business entities

## Security Considerations
- Input validation and sanitization
- Rate limiting and CORS
- SQL injection prevention
- XSS protection`,

      backend_developer: `// ${request.language} Backend Implementation
// Framework: ${request.framework}
// Requirements: ${request.requirements}

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Core API routes
app.get('/api/data', async (req, res) => {
  try {
    // Implementation based on: ${request.requirements}
    res.json({ message: 'Data endpoint implemented' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Error handling middleware
app.use((err: any, req: any, res: any, next: any) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(\`Server running on port \${PORT}\`);
});

export default app;`,

      frontend_developer: `// ${request.framework} Frontend Implementation
// Language: ${request.language}
// Requirements: ${request.requirements}

import React, { useState, useEffect } from 'react';
import './App.css';

interface AppProps {
  title?: string;
}

const App: React.FC<AppProps> = ({ title = 'My Application' }) => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/data');
      if (!response.ok) throw new Error('Failed to fetch data');
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>{title}</h1>
        <p>Built with ${request.framework} and ${request.language}</p>
      </header>

      <main className="app-main">
        {loading && <div className="loading">Loading...</div>}
        {error && <div className="error">Error: {error}</div>}
        {data.length > 0 && (
          <div className="data-container">
            {/* Render data based on: ${request.requirements} */}
            {data.map((item, index) => (
              <div key={index} className="data-item">
                {JSON.stringify(item)}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;`,

      devops_engineer: `# DevOps Configuration

## Docker Configuration
\`\`\`dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
\`\`\`

## CI/CD Pipeline
- Automated testing
- Build and deploy
- Environment management

## Infrastructure
- Container orchestration
- Monitoring and logging
- Security scanning`,

      qa_engineer: `# Testing Strategy

## Test Types
1. Unit Tests
2. Integration Tests
3. End-to-End Tests

## Test Implementation
\`\`\`${request.language}
describe('Application Tests', () => {
  test('should handle basic functionality', () => {
    // Test implementation based on: ${request.requirements}
  });
});
\`\`\`

## Quality Assurance
- Code coverage > 80%
- Performance testing
- Security testing`,

      technical_writer: `# Documentation

## Project Overview
${request.requirements}

## Setup Instructions
1. Install dependencies
2. Configure environment
3. Run the application

## API Documentation
- Endpoints
- Request/Response formats
- Authentication

## User Guide
- Getting started
- Common tasks
- Troubleshooting`,
    };

    return (
      mockResponses[request.agentRole as keyof typeof mockResponses] ||
      `# ${request.agentRole.replace("_", " ")} Response\n\nBased on requirements: ${request.requirements}\n\nThis is a mock response for development purposes.`
    );
  }

  private buildSystemPrompt(request: CodeGenerationRequest): string {
    const rolePrompts = {
      project_manager: `You are a Project Manager AI. Analyze requirements and create a comprehensive project plan. Break down the requirements into clear, actionable tasks and provide architectural recommendations.`,
      solution_architect: `You are a Solution Architect AI. Design system architecture based on requirements. Focus on scalability, maintainability, and best practices. Provide detailed technical specifications.`,
      backend_developer: `You are a Backend Developer AI. Write production-ready ${request.language} code using ${request.framework}. Follow best practices, include proper error handling, and write clean, maintainable code.`,
      frontend_developer: `You are a Frontend Developer AI. Create responsive, accessible user interfaces. Use modern frameworks and libraries, follow UI/UX best practices.`,
      devops_engineer: `You are a DevOps Engineer AI. Focus on deployment, containerization, CI/CD pipelines, and infrastructure as code.`,
      qa_engineer: `You are a QA Engineer AI. Write comprehensive tests, including unit tests, integration tests, and end-to-end tests. Focus on quality assurance and testing strategies.`,
      technical_writer: `You are a Technical Writer AI. Create clear, comprehensive documentation including API documentation, setup guides, and usage examples.`,
    };

    return (
      rolePrompts[request.agentRole as keyof typeof rolePrompts] ||
      rolePrompts.backend_developer
    );
  }

  private buildUserPrompt(request: CodeGenerationRequest): string {
    let prompt = `Requirements: ${request.requirements}\n\n`;
    prompt += `Framework: ${request.framework}\n`;
    prompt += `Language: ${request.language}\n\n`;

    if (request.context) {
      prompt += `Context from previous work: ${request.context}\n\n`;
    }

    prompt += `Please provide your response as the ${request.agentRole.replace("_", " ")} for this project. Be specific and detailed in your implementation.`;

    return prompt;
  }
}

export const cerebrasService = new CerebrasService();
