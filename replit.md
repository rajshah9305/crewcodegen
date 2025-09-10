# Overview

CrewCodeGen Live is a professional, production-ready web application that allows users to generate code using AI agents. Users input high-level requirements through a web interface, and the system employs a team of specialized crewAI agents powered by the Cerebras large language model to generate complete codebases. The key distinguishing feature is its real-time interface that provides live updates on agent activities, workflow progress, and inter-agent conversations as code generation happens.

The application consists of a React-based frontend with TypeScript and Tailwind CSS for the user interface, and a Node.js/Express backend with WebSocket support for real-time communication. The system simulates a collaborative AI development team with specialized roles including Project Manager, Solution Architect, Backend Developer, Frontend Developer, and DevOps Engineer.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern component patterns
- **Styling**: Tailwind CSS with shadcn/ui components for consistent, professional UI design
- **State Management**: React hooks and context for local state, TanStack Query for server state management
- **Real-time Communication**: Custom WebSocket hook for handling live updates from backend
- **Build System**: Vite for fast development and optimized production builds

## Backend Architecture  
- **Framework**: Express.js with TypeScript running on Node.js
- **Real-time Communication**: Native WebSocket implementation for live agent updates
- **Data Storage**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Agent Simulation**: Custom CrewAI simulator service that orchestrates multiple AI agents
- **Memory Storage**: In-memory storage implementation with interface for easy database migration

## Database Schema
- **Users**: Basic user authentication and management
- **Code Generation Jobs**: Track project requirements, status, progress, and generated code
- **Workflow Tasks**: Individual agent tasks with status tracking and progress monitoring  
- **Agent Messages**: Conversational log of inter-agent communication during code generation

## Real-time System Design
- **WebSocket Architecture**: Persistent connections with client ID management for targeted message delivery
- **Message Types**: Structured JSON messages for task updates, agent conversations, job status changes, and code updates
- **Event-driven Updates**: Backend emits events as agents complete tasks, frontend reactively updates UI components
- **Connection Management**: Automatic reconnection with exponential backoff for reliability

## Component Architecture
- **Modular Design**: Specialized React components for workflow visualization, agent conversations, code display, and system metrics
- **Responsive Layout**: Mobile-first design with adaptive layouts for different screen sizes  
- **Real-time Updates**: Components subscribe to WebSocket messages and update without full re-renders
- **Error Boundaries**: Graceful error handling and user feedback throughout the application

# External Dependencies

## AI/ML Services
- **Cerebras API**: Primary LLM provider for code generation with llama-3.1-70b model
- **CrewAI Framework**: Multi-agent orchestration system (simulated in current implementation)

## Database & Storage  
- **PostgreSQL**: Production database with Neon Database serverless hosting
- **Drizzle ORM**: Type-safe database toolkit with schema migrations

## UI Framework & Styling
- **Radix UI**: Headless UI primitives for accessible component foundation
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Lucide Icons**: Modern icon library for consistent visual elements

## Development & Build Tools
- **Vite**: Next-generation build tool with HMR and optimized bundling
- **TypeScript**: Static type checking across frontend and backend
- **ESBuild**: Fast JavaScript bundler for production builds

## Runtime & Hosting
- **Node.js**: JavaScript runtime for backend services
- **Express.js**: Web framework for HTTP and WebSocket server
- **WebSocket (ws)**: Native WebSocket implementation for real-time communication

## Monitoring & Development
- **TanStack Query**: Powerful data synchronization for server state
- **React Hook Form**: Performant form handling with validation
- **Zod**: TypeScript-first schema validation