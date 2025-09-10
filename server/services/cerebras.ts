import { Cerebras } from '@cerebras/cerebras_cloud_sdk';

if (!process.env.CEREBRAS_API_KEY) {
  throw new Error('CEREBRAS_API_KEY environment variable is required');
}

const client = new Cerebras({
  apiKey: process.env.CEREBRAS_API_KEY
});

export interface CodeGenerationRequest {
  requirements: string;
  framework: string;
  language: string;
  agentRole: string;
  context?: string;
}

export class CerebrasService {
  async generateCode(request: CodeGenerationRequest): Promise<string> {
    const systemPrompt = this.buildSystemPrompt(request);
    const userPrompt = this.buildUserPrompt(request);

    try {
      const response = await client.chat.completions.create({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        model: "llama-3.1-70b",
        max_tokens: 32768,
        temperature: 0.6,
        top_p: 0.9
      });

      return (response.choices as any)?.[0]?.message?.content || '';
    } catch (error) {
      console.error('Cerebras API error:', error);
      throw new Error('Failed to generate code with Cerebras API');
    }
  }

  private buildSystemPrompt(request: CodeGenerationRequest): string {
    const rolePrompts = {
      project_manager: `You are a Project Manager AI. Analyze requirements and create a comprehensive project plan. Break down the requirements into clear, actionable tasks and provide architectural recommendations.`,
      solution_architect: `You are a Solution Architect AI. Design system architecture based on requirements. Focus on scalability, maintainability, and best practices. Provide detailed technical specifications.`,
      backend_developer: `You are a Backend Developer AI. Write production-ready ${request.language} code using ${request.framework}. Follow best practices, include proper error handling, and write clean, maintainable code.`,
      frontend_developer: `You are a Frontend Developer AI. Create responsive, accessible user interfaces. Use modern frameworks and libraries, follow UI/UX best practices.`,
      devops_engineer: `You are a DevOps Engineer AI. Focus on deployment, containerization, CI/CD pipelines, and infrastructure as code.`,
      qa_engineer: `You are a QA Engineer AI. Write comprehensive tests, including unit tests, integration tests, and end-to-end tests. Focus on quality assurance and testing strategies.`,
      technical_writer: `You are a Technical Writer AI. Create clear, comprehensive documentation including API documentation, setup guides, and usage examples.`
    };

    return rolePrompts[request.agentRole as keyof typeof rolePrompts] || rolePrompts.backend_developer;
  }

  private buildUserPrompt(request: CodeGenerationRequest): string {
    let prompt = `Requirements: ${request.requirements}\n\n`;
    prompt += `Framework: ${request.framework}\n`;
    prompt += `Language: ${request.language}\n\n`;
    
    if (request.context) {
      prompt += `Context from previous work: ${request.context}\n\n`;
    }

    prompt += `Please provide your response as the ${request.agentRole.replace('_', ' ')} for this project. Be specific and detailed in your implementation.`;

    return prompt;
  }
}

export const cerebrasService = new CerebrasService();
