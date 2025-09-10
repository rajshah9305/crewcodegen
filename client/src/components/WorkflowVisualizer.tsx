import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { WorkflowTask } from '@shared/schema';
import { CheckCircle2, Clock, Play, AlertCircle, User, Code, Palette, Bug, Server } from 'lucide-react';

interface WorkflowVisualizerProps {
  tasks: WorkflowTask[];
  overallProgress: number;
}

const agentIcons = {
  project_manager: User,
  solution_architect: Code,
  backend_developer: Code,
  frontend_developer: Palette,
  qa_engineer: Bug,
  devops_engineer: Server,
};

const statusColors = {
  pending: 'bg-muted text-muted-foreground',
  in_progress: 'bg-accent/20 text-accent animate-pulse',
  completed: 'bg-secondary/20 text-secondary',
  failed: 'bg-destructive/20 text-destructive',
};

const statusIcons = {
  pending: Clock,
  in_progress: Play,
  completed: CheckCircle2,
  failed: AlertCircle,
};

export default function WorkflowVisualizer({ tasks, overallProgress }: WorkflowVisualizerProps) {
  const getAgentIcon = (agentType: string) => {
    const IconComponent = agentIcons[agentType as keyof typeof agentIcons] || Code;
    return <IconComponent className="h-4 w-4" />;
  };

  const getStatusIcon = (status: string) => {
    const IconComponent = statusIcons[status as keyof typeof statusIcons] || Clock;
    return <IconComponent className="h-4 w-4" />;
  };

  const formatAgentName = (agentType: string) => {
    return agentType.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  const activeAgents = tasks.filter(task => task.status === 'in_progress');
  const idleAgents = tasks.filter(task => task.status === 'pending');

  return (
    <Card className="h-full flex flex-col border-r border-border">
      <CardHeader className="border-b border-border">
        <h2 className="text-lg font-semibold flex items-center">
          <Code className="text-primary mr-2 h-5 w-5" />
          Workflow Pipeline
        </h2>
        <p className="text-sm text-muted-foreground">Real-time task progression</p>
      </CardHeader>
      
      <CardContent className="flex-1 p-4 overflow-y-auto">
        {/* Progress Overview */}
        <div className="mb-6">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">Overall Progress</span>
            <span data-testid="text-progress" className="text-primary font-medium">{overallProgress}%</span>
          </div>
          <Progress value={overallProgress} className="h-2" />
        </div>

        {/* Task List */}
        <div className="space-y-3">
          {tasks.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No tasks yet. Start code generation to see workflow progress.</p>
            </div>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                data-testid={`task-${task.id}`}
                className={`p-3 rounded-lg border transition-all duration-300 hover:translate-x-1 cursor-pointer ${
                  task.status === 'in_progress' 
                    ? 'border-primary/50 bg-accent/5' 
                    : 'border-border hover:border-primary/30'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-medium text-sm flex items-center">
                    <div className="mr-2 flex items-center">
                      {getStatusIcon(task.status)}
                    </div>
                    {task.taskName}
                  </h3>
                  <Badge 
                    className={`text-xs px-2 py-1 ${statusColors[task.status as keyof typeof statusColors]}`}
                  >
                    {task.status === 'in_progress' ? 'In Progress' : 
                     task.status === 'completed' ? 'Completed' :
                     task.status === 'failed' ? 'Failed' : 'Pending'}
                  </Badge>
                </div>
                
                <div className="text-xs text-muted-foreground mb-1 flex items-center">
                  {getAgentIcon(task.agentType)}
                  <span className="ml-1">{formatAgentName(task.agentType)}</span>
                </div>

                {task.status === 'in_progress' && (
                  <div className="mt-2">
                    <Progress value={task.progress} className="h-1.5" />
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Agent Status */}
        {tasks.length > 0 && (
          <div className="mt-6 pt-4 border-t border-border">
            <h3 className="text-sm font-medium mb-3">Agent Status</h3>
            <div className="space-y-2">
              {activeAgents.map((task) => (
                <div 
                  key={`active-${task.id}`}
                  data-testid={`agent-active-${task.agentType}`}
                  className="flex items-center justify-between p-2 rounded bg-muted/50"
                >
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-secondary rounded-full animate-pulse"></div>
                    <span className="text-sm">{formatAgentName(task.agentType)}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">Working...</span>
                </div>
              ))}
              
              {idleAgents.slice(0, 2).map((task) => (
                <div 
                  key={`idle-${task.id}`}
                  data-testid={`agent-idle-${task.agentType}`}
                  className="flex items-center justify-between p-2 rounded"
                >
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-muted-foreground rounded-full"></div>
                    <span className="text-sm text-muted-foreground">{formatAgentName(task.agentType)}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">Idle</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
