import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { CodeGenerationJob } from '@shared/schema';
import { Activity, Clock, MessageSquare, CheckCircle2, AlertCircle, Zap } from 'lucide-react';

interface SystemMetricsProps {
  connectionStatus: string;
  currentJob: CodeGenerationJob | null;
  tasksCount: number;
  messagesCount: number;
}

export default function SystemMetrics({ 
  connectionStatus, 
  currentJob, 
  tasksCount, 
  messagesCount 
}: SystemMetricsProps) {
  const formatDuration = (startTime: Date | string) => {
    const now = new Date();
    const start = new Date(startTime);
    const diff = Math.floor((now.getTime() - start.getTime()) / 1000);
    const minutes = Math.floor(diff / 60);
    const seconds = diff % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-secondary/20 text-secondary';
      case 'running':
        return 'bg-accent/20 text-accent';
      case 'failed':
        return 'bg-destructive/20 text-destructive';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="h-4 w-4" />;
      case 'running':
        return <Activity className="h-4 w-4 animate-pulse" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="mt-8">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <Activity className="text-primary mr-2 h-5 w-5" />
        System Metrics
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Connection Status */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Connection</span>
              <Zap className={`h-4 w-4 ${
                connectionStatus === 'connected' ? 'text-secondary' : 'text-destructive'
              }`} />
            </div>
          </CardHeader>
          <CardContent>
            <Badge 
              data-testid="badge-connection"
              className={
                connectionStatus === 'connected'
                  ? 'bg-secondary/20 text-secondary'
                  : 'bg-destructive/20 text-destructive'
              }
            >
              {connectionStatus === 'connected' ? 'Connected' : 'Disconnected'}
            </Badge>
          </CardContent>
        </Card>

        {/* Current Job Status */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Job Status</span>
              {currentJob && getStatusIcon(currentJob.status)}
            </div>
          </CardHeader>
          <CardContent>
            {currentJob ? (
              <div className="space-y-2">
                <Badge 
                  data-testid="badge-job-status"
                  className={getStatusColor(currentJob.status)}
                >
                  {currentJob.status.charAt(0).toUpperCase() + currentJob.status.slice(1)}
                </Badge>
                {currentJob.status === 'running' && (
                  <div className="text-xs text-muted-foreground">
                    Running for {currentJob.createdAt && formatDuration(currentJob.createdAt)}
                  </div>
                )}
              </div>
            ) : (
              <span data-testid="text-no-job" className="text-sm text-muted-foreground">No active job</span>
            )}
          </CardContent>
        </Card>

        {/* Tasks Count */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Active Tasks</span>
              <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-tasks-count">
              {tasksCount}
            </div>
            <div className="text-xs text-muted-foreground">
              {tasksCount === 1 ? 'task' : 'tasks'} in pipeline
            </div>
          </CardContent>
        </Card>

        {/* Messages Count */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Agent Messages</span>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-messages-count">
              {messagesCount}
            </div>
            <div className="text-xs text-muted-foreground">
              {messagesCount === 1 ? 'message' : 'messages'} exchanged
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Job Details */}
      {currentJob && (
        <Card className="mt-4">
          <CardHeader>
            <h4 className="font-medium">Current Project Details</h4>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Framework:</span>
                <div data-testid="text-framework" className="font-medium">{currentJob.framework}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Language:</span>
                <div data-testid="text-language" className="font-medium">{currentJob.language}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Started:</span>
                <div data-testid="text-started" className="font-medium">
                  {currentJob.createdAt && new Date(currentJob.createdAt).toLocaleTimeString()}
                </div>
              </div>
            </div>
            <div className="mt-3">
              <span className="text-muted-foreground">Requirements:</span>
              <div data-testid="text-requirements" className="text-sm mt-1 text-muted-foreground line-clamp-2">
                {currentJob.requirements}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
