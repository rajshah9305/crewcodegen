import { useState, useCallback } from 'react';
import { useWebSocket } from '@/hooks/useWebSocket';
import RequirementsInput from '@/components/RequirementsInput';
import WorkflowVisualizer from '@/components/WorkflowVisualizer';
import AgentConversationLog from '@/components/AgentConversationLog';
import CodeDisplay from '@/components/CodeDisplay';
import SystemMetrics from '@/components/SystemMetrics';
import { useToast } from '@/hooks/use-toast';
import type { 
  WebSocketMessage, 
  WorkflowTask, 
  AgentMessage, 
  CodeGenerationJob 
} from '@shared/schema';

export default function Home() {
  const { toast } = useToast();
  const [currentJob, setCurrentJob] = useState<CodeGenerationJob | null>(null);
  const [tasks, setTasks] = useState<WorkflowTask[]>([]);
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [generatedCode, setGeneratedCode] = useState<Record<string, string>>({});
  const [activeFile, setActiveFile] = useState<string>('main.py');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleWebSocketMessage = useCallback((message: WebSocketMessage) => {
    switch (message.type) {
      case 'task_update':
        setTasks(prev => prev.map(task => 
          task.id === message.data.taskId 
            ? { ...task, status: message.data.status, progress: message.data.progress }
            : task
        ));
        break;

      case 'agent_message':
        setMessages(prev => [...prev, {
          id: `${Date.now()}`,
          jobId: currentJob?.id || '',
          taskId: null,
          agentType: message.data.agentType,
          messageType: message.data.messageType || 'info',
          message: message.data.message,
          metadata: message.data.metadata || null,
          isInternal: false,
          timestamp: new Date(message.data.timestamp)
        }]);
        break;

      case 'job_status':
        if (currentJob && currentJob.id === message.data.jobId) {
          setCurrentJob(prev => prev ? {
            ...prev,
            status: message.data.status,
            progress: message.data.progress
          } : null);
          
          if (message.data.status === 'completed') {
            setIsGenerating(false);
            toast({
              title: "Generation Complete",
              description: "Your code has been successfully generated!",
            });
          } else if (message.data.status === 'failed') {
            setIsGenerating(false);
            toast({
              title: "Generation Failed",
              description: "There was an error generating your code.",
              variant: "destructive",
            });
          }
        }
        break;

      case 'code_update':
        setGeneratedCode(prev => ({
          ...prev,
          [message.data.filename]: message.data.content
        }));
        if (!activeFile || !generatedCode[activeFile]) {
          setActiveFile(message.data.filename);
        }
        break;

      case 'connection_status':
        console.log('Connection status:', message.data);
        break;
    }
  }, [currentJob, activeFile, generatedCode, toast]);

  const onConnect = useCallback(() => {
    toast({
      title: "Connected",
      description: "WebSocket connection established",
    });
  }, [toast]);

  const onDisconnect = useCallback(() => {
    toast({
      title: "Disconnected",
      description: "WebSocket connection lost. Attempting to reconnect...",
      variant: "destructive",
    });
  }, [toast]);

  const { connectionStatus, lastMessage } = useWebSocket({
    onMessage: handleWebSocketMessage,
    onConnect,
    onDisconnect,
    reconnectInterval: 5000, // Increase from 3s to 5s
    maxReconnectAttempts: 3  // Reduce from 5 to 3
  });

  const handleStartGeneration = async (requirements: string, framework: string, language: string) => {
    try {
      setIsGenerating(true);
      setTasks([]);
      setMessages([]);
      setGeneratedCode({});
      
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requirements,
          framework,
          language,
        }),
      });

      const result = await response.json();

      if (result.success) {
        // Create mock job for UI
        setCurrentJob({
          id: result.jobId,
          userId: 'demo-user', // Mock user ID for demo
          title: `${framework} ${language} Application`,
          requirements,
          framework,
          language,
          priority: 'normal',
          status: 'running',
          progress: 0,
          estimatedDuration: null,
          actualDuration: null,
          generatedCode: null,
          fileTree: null,
          errorMessage: null,
          costCredits: null,
          qualityScore: null,
          startedAt: new Date(),
          completedAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

        // Initialize mock tasks
        const mockTasks: WorkflowTask[] = [
          {
            id: '1',
            jobId: result.jobId,
            parentTaskId: null,
            agentType: 'project_manager',
            taskName: 'Project Planning',
            description: 'Analyze requirements and create project plan',
            status: 'pending',
            progress: 0,
            output: null,
            errorMessage: null,
            retryCount: 0,
            maxRetries: 3,
            estimatedDuration: null,
            actualDuration: null,
            dependencies: null,
            startedAt: null,
            completedAt: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            id: '2',
            jobId: result.jobId,
            parentTaskId: null,
            agentType: 'solution_architect',
            taskName: 'System Architecture',
            description: 'Design system architecture and components',
            status: 'pending',
            progress: 0,
            output: null,
            errorMessage: null,
            retryCount: 0,
            maxRetries: 3,
            estimatedDuration: null,
            actualDuration: null,
            dependencies: ['1'],
            startedAt: null,
            completedAt: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            id: '3',
            jobId: result.jobId,
            parentTaskId: null,
            agentType: 'backend_developer',
            taskName: 'Backend Development',
            description: 'Implement backend API and database layer',
            status: 'pending',
            progress: 0,
            output: null,
            errorMessage: null,
            retryCount: 0,
            maxRetries: 3,
            estimatedDuration: null,
            actualDuration: null,
            dependencies: ['2'],
            startedAt: null,
            completedAt: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            id: '4',
            jobId: result.jobId,
            parentTaskId: null,
            agentType: 'frontend_developer',
            taskName: 'Frontend Development',
            description: 'Build user interface and frontend components',
            status: 'pending',
            progress: 0,
            output: null,
            errorMessage: null,
            retryCount: 0,
            maxRetries: 3,
            estimatedDuration: null,
            actualDuration: null,
            dependencies: ['2'],
            startedAt: null,
            completedAt: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
          {
            id: '5',
            jobId: result.jobId,
            parentTaskId: null,
            agentType: 'devops_engineer',
            taskName: 'DevOps & Deployment',
            description: 'Setup deployment pipeline and infrastructure',
            status: 'pending',
            progress: 0,
            output: null,
            errorMessage: null,
            retryCount: 0,
            maxRetries: 3,
            estimatedDuration: null,
            actualDuration: null,
            dependencies: ['3', '4'],
            startedAt: null,
            completedAt: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ];
        setTasks(mockTasks);

        toast({
          title: "Generation Started",
          description: "Your code generation has begun. Watch the live progress!",
        });
      } else {
        throw new Error(result.error || 'Failed to start generation');
      }
    } catch (error) {
      setIsGenerating(false);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to start code generation",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <i className="fas fa-code text-primary-foreground text-sm"></i>
                </div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-transparent">
                  CrewCodeGen Live
                </h1>
              </div>
              <div className="hidden md:flex items-center space-x-2 text-sm text-muted-foreground">
                <span>•</span>
                <span>AI-Powered Code Generation</span>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* WebSocket Connection Status */}
              <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-full border ${
                connectionStatus === 'connected' 
                  ? 'bg-primary/10 border-primary/20' 
                  : 'bg-destructive/10 border-destructive/20'
              }`}>
                <div className={`w-2 h-2 rounded-full ${
                  connectionStatus === 'connected' 
                    ? 'bg-primary animate-pulse-slow' 
                    : 'bg-destructive'
                }`}></div>
                <span className={`text-sm font-medium ${
                  connectionStatus === 'connected' ? 'text-primary' : 'text-destructive'
                }`}>
                  {connectionStatus === 'connected' ? 'Connected' : 'Disconnected'}
                </span>
              </div>
              
              {/* Cerebras API Status */}
              <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20">
                <i className="fas fa-brain text-blue-400 text-xs"></i>
                <span className="text-sm text-blue-400 font-medium">Cerebras Ready</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Requirements Input */}
        <RequirementsInput 
          onStartGeneration={handleStartGeneration}
          isGenerating={isGenerating}
        />

        {/* Main Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
          <WorkflowVisualizer 
            tasks={tasks}
            overallProgress={currentJob?.progress || 0}
          />
          
          <AgentConversationLog 
            messages={messages}
            isGenerating={isGenerating}
          />
          
          <CodeDisplay 
            generatedCode={generatedCode}
            activeFile={activeFile}
            onFileChange={setActiveFile}
          />
        </div>

        {/* System Metrics */}
        <SystemMetrics 
          connectionStatus={connectionStatus}
          currentJob={currentJob}
          tasksCount={tasks.length}
          messagesCount={messages.length}
        />
      </div>
    </div>
  );
}
