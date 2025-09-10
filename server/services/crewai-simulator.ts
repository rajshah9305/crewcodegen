import { EventEmitter } from 'events';
import { storage } from '../storage';
import { cerebrasService, type CodeGenerationRequest } from './cerebras';
import type { 
  WebSocketMessage, 
  TaskUpdateMessage, 
  AgentMessageData, 
  JobStatusMessage,
  CodeUpdateMessage 
} from '@shared/schema';

export interface CrewAIAgent {
  type: string;
  name: string;
  description: string;
  duration: number; // estimated duration in seconds
}

export class CrewAISimulator extends EventEmitter {
  private agents: CrewAIAgent[] = [
    {
      type: 'project_manager',
      name: 'Project Manager',
      description: 'Analyzes requirements and creates project plan',
      duration: 30
    },
    {
      type: 'solution_architect',
      name: 'Solution Architect',
      description: 'Designs system architecture',
      duration: 45
    },
    {
      type: 'backend_developer',
      name: 'Backend Developer',
      description: 'Implements backend logic and APIs',
      duration: 90
    },
    {
      type: 'frontend_developer',
      name: 'Frontend Developer',
      description: 'Creates user interface',
      duration: 60
    },
    {
      type: 'devops_engineer',
      name: 'DevOps Engineer',
      description: 'Sets up deployment and infrastructure',
      duration: 30
    }
  ];

  async startCodeGeneration(jobId: string, requirements: string, framework: string, language: string) {
    try {
      // Create initial tasks
      const tasks = await this.createWorkflowTasks(jobId);
      
      // Update job status
      await storage.updateJobStatus(jobId, 'running', 0);
      
      this.emit('message', {
        type: 'job_status',
        data: { jobId, status: 'running', progress: 0 }
      } as WebSocketMessage);

      // Execute agents sequentially
      let context = '';
      let overallProgress = 0;
      const progressPerAgent = 100 / this.agents.length;

      for (let i = 0; i < this.agents.length; i++) {
        const agent = this.agents[i];
        const task = tasks[i];

        // Start task
        await storage.updateTask(task.id, 'in_progress', 0);
        
        this.emit('message', {
          type: 'task_update',
          data: {
            taskId: task.id,
            status: 'in_progress',
            progress: 0,
            agentType: agent.type,
            taskName: task.taskName
          } as TaskUpdateMessage
        });

        // Agent introduction message
        const introMessage = this.getAgentIntroMessage(agent, requirements, framework, language);
        await storage.addMessage(jobId, {
          agentType: agent.type,
          message: introMessage
        });

        this.emit('message', {
          type: 'agent_message',
          data: {
            agentType: agent.type,
            message: introMessage,
            timestamp: new Date().toISOString()
          } as AgentMessageData
        });

        // Simulate work progress
        await this.simulateAgentWork(task.id, agent, jobId);

        // Generate code using Cerebras
        const codeRequest: CodeGenerationRequest = {
          requirements,
          framework,
          language,
          agentRole: agent.type,
          context
        };

        try {
          const generatedContent = await cerebrasService.generateCode(codeRequest);
          context += `\n\n${agent.name} output: ${generatedContent}`;

          // Complete task
          await storage.updateTask(task.id, 'completed', 100);
          overallProgress += progressPerAgent;

          this.emit('message', {
            type: 'task_update',
            data: {
              taskId: task.id,
              status: 'completed',
              progress: 100,
              agentType: agent.type,
              taskName: task.taskName
            } as TaskUpdateMessage
          });

          // Completion message
          const completionMessage = this.getAgentCompletionMessage(agent, generatedContent);
          await storage.addMessage(jobId, {
            agentType: agent.type,
            message: completionMessage
          });

          this.emit('message', {
            type: 'agent_message',
            data: {
              agentType: agent.type,
              message: completionMessage,
              timestamp: new Date().toISOString()
            } as AgentMessageData
          });

          // Update generated code
          if (agent.type === 'backend_developer' || agent.type === 'frontend_developer') {
            const filename = this.getFilename(agent.type, framework, language);
            
            this.emit('message', {
              type: 'code_update',
              data: {
                filename,
                content: generatedContent,
                language: language.toLowerCase()
              } as CodeUpdateMessage
            });
          }

        } catch (error) {
          console.error(`Error generating code for ${agent.type}:`, error);
          
          await storage.updateTask(task.id, 'failed', 0);
          this.emit('message', {
            type: 'task_update',
            data: {
              taskId: task.id,
              status: 'failed',
              progress: 0,
              agentType: agent.type,
              taskName: task.taskName
            } as TaskUpdateMessage
          });
        }

        // Update overall job progress
        await storage.updateJobStatus(jobId, 'running', Math.floor(overallProgress));
        this.emit('message', {
          type: 'job_status',
          data: { jobId, status: 'running', progress: Math.floor(overallProgress) }
        });
      }

      // Complete the job
      await storage.updateJobStatus(jobId, 'completed', 100);
      await storage.updateJobCode(jobId, { context, files: this.extractFiles(context) });

      this.emit('message', {
        type: 'job_status',
        data: { jobId, status: 'completed', progress: 100 }
      });

    } catch (error) {
      console.error('Error in code generation:', error);
      await storage.updateJobStatus(jobId, 'failed', 0);
      this.emit('message', {
        type: 'job_status',
        data: { jobId, status: 'failed', progress: 0 }
      });
    }
  }

  private async createWorkflowTasks(jobId: string) {
    const tasks = [];
    for (const agent of this.agents) {
      const task = await storage.createTask(jobId, agent.type, agent.description);
      tasks.push(task);
    }
    return tasks;
  }

  private async simulateAgentWork(taskId: string, agent: CrewAIAgent, jobId: string) {
    const steps = 5;
    const stepDuration = (agent.duration * 1000) / steps;

    for (let step = 1; step <= steps; step++) {
      await new Promise(resolve => setTimeout(resolve, stepDuration));
      
      const progress = Math.floor((step / steps) * 100);
      await storage.updateTask(taskId, 'in_progress', progress);

      this.emit('message', {
        type: 'task_update',
        data: {
          taskId,
          status: 'in_progress',
          progress,
          agentType: agent.type,
          taskName: agent.description
        } as TaskUpdateMessage
      });

      // Periodic status messages
      if (step === 3) {
        const statusMessage = this.getAgentStatusMessage(agent);
        await storage.addMessage(jobId, {
          agentType: agent.type,
          message: statusMessage
        });

        this.emit('message', {
          type: 'agent_message',
          data: {
            agentType: agent.type,
            message: statusMessage,
            timestamp: new Date().toISOString()
          } as AgentMessageData
        });
      }
    }
  }

  private getAgentIntroMessage(agent: CrewAIAgent, requirements: string, framework: string, language: string): string {
    const messages = {
      project_manager: `I've received the requirements. Analyzing the request for a ${framework} application in ${language}. Breaking down the requirements into manageable tasks and creating a project plan.`,
      solution_architect: `Received requirements from Project Manager. Designing system architecture for ${framework} with ${language}. Focusing on scalability, maintainability, and best practices.`,
      backend_developer: `Taking over from Solution Architect. Implementing backend services using ${framework} and ${language}. Setting up database models, API endpoints, and business logic.`,
      frontend_developer: `Received backend specifications. Creating user interface components and implementing frontend logic. Ensuring responsive design and good user experience.`,
      devops_engineer: `Setting up deployment pipeline and infrastructure. Configuring containerization, CI/CD, and production environment settings.`
    };

    return messages[agent.type as keyof typeof messages] || `Starting work on ${agent.description}`;
  }

  private getAgentStatusMessage(agent: CrewAIAgent): string {
    const messages = {
      project_manager: `Creating detailed task breakdown and timeline. Identifying dependencies and resource requirements.`,
      solution_architect: `Defining API contracts, database schema, and system components. Documenting architectural decisions.`,
      backend_developer: `Implementing authentication, CRUD operations, and business logic. Setting up error handling and validation.`,
      frontend_developer: `Building reusable components and implementing state management. Integrating with backend APIs.`,
      devops_engineer: `Configuring Docker containers and deployment scripts. Setting up monitoring and logging.`
    };

    return messages[agent.type as keyof typeof messages] || `Working on ${agent.description}...`;
  }

  private getAgentCompletionMessage(agent: CrewAIAgent, generatedContent: string): string {
    const codeLength = generatedContent.length;
    const messages = {
      project_manager: `Project plan completed. Identified ${Math.floor(codeLength / 100)} key components and created detailed task breakdown. Handing off to Solution Architect.`,
      solution_architect: `System architecture designed. Created ${Math.floor(codeLength / 200)} architectural components and API specifications. Passing to Backend Developer.`,
      backend_developer: `Backend implementation completed. Generated ${Math.floor(codeLength / 50)} lines of code with full API endpoints and database integration. Ready for Frontend Developer.`,
      frontend_developer: `Frontend implementation finished. Created responsive UI with ${Math.floor(codeLength / 100)} components. Handing over to DevOps Engineer.`,
      devops_engineer: `Deployment configuration ready. Created Docker setup and CI/CD pipeline. Project is ready for production deployment.`
    };

    return messages[agent.type as keyof typeof messages] || `${agent.description} completed successfully.`;
  }

  private getFilename(agentType: string, framework: string, language: string): string {
    if (agentType === 'backend_developer') {
      const extensions = {
        'Python': 'py',
        'JavaScript': 'js',
        'TypeScript': 'ts',
        'Go': 'go',
        'Java': 'java'
      };
      return `main.${extensions[language as keyof typeof extensions] || 'py'}`;
    } else if (agentType === 'frontend_developer') {
      return framework.includes('React') ? 'App.tsx' : 'index.html';
    }
    return 'output.txt';
  }

  private extractFiles(context: string): Record<string, string> {
    // Simple extraction - in real implementation, this would be more sophisticated
    const files: Record<string, string> = {};
    const sections = context.split('Backend Developer output:');
    if (sections.length > 1) {
      files['main.py'] = sections[1].substring(0, 2000); // Truncate for demo
    }
    return files;
  }
}

export const crewAISimulator = new CrewAISimulator();
