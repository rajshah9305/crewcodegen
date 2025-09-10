import { Badge } from "@/components/ui/badge";
import type { CodeGenerationJob } from "@shared/schema";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock,
  MessageSquare,
  Zap,
} from "lucide-react";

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
  messagesCount,
}: SystemMetricsProps) {
  const formatDuration = (startTime: Date | string) => {
    const now = new Date();
    const start = new Date(startTime);
    const diff = Math.floor((now.getTime() - start.getTime()) / 1000);
    const minutes = Math.floor(diff / 60);
    const seconds = diff % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-secondary/20 text-secondary";
      case "running":
        return "bg-accent/20 text-accent";
      case "failed":
        return "bg-destructive/20 text-destructive";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="h-4 w-4" />;
      case "running":
        return <Activity className="h-4 w-4 animate-pulse" />;
      case "failed":
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-black/20 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
        <h3 className="text-xl font-bold mb-6 flex items-center text-white">
          <Activity className="text-purple-400 mr-3 h-6 w-6" />
          System Metrics
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Connection Status */}
          <div className="bg-gradient-to-r from-white/5 to-white/10 rounded-xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <span className="text-lg font-semibold text-white">
                Connection
              </span>
              <Zap
                className={`h-6 w-6 ${
                  connectionStatus === "connected"
                    ? "text-green-400"
                    : "text-red-400"
                }`}
              />
            </div>
            <Badge
              data-testid="badge-connection"
              className={`px-4 py-2 text-sm font-semibold ${
                connectionStatus === "connected"
                  ? "bg-green-500/20 text-green-300 border-green-500/30"
                  : "bg-red-500/20 text-red-300 border-red-500/30"
              }`}
            >
              {connectionStatus === "connected" ? "Live" : "Offline"}
            </Badge>
          </div>

          {/* Current Job Status */}
          <div className="bg-gradient-to-r from-white/5 to-white/10 rounded-xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <span className="text-lg font-semibold text-white">
                Job Status
              </span>
              {currentJob && getStatusIcon(currentJob.status)}
            </div>
            {currentJob ? (
              <div className="space-y-3">
                <Badge
                  data-testid="badge-job-status"
                  className={`px-4 py-2 text-sm font-semibold ${
                    currentJob.status === "completed"
                      ? "bg-green-500/20 text-green-300 border-green-500/30"
                      : currentJob.status === "running"
                      ? "bg-blue-500/20 text-blue-300 border-blue-500/30"
                      : currentJob.status === "failed"
                      ? "bg-red-500/20 text-red-300 border-red-500/30"
                      : "bg-white/20 text-white/60 border-white/30"
                  }`}
                >
                  {currentJob.status.charAt(0).toUpperCase() +
                    currentJob.status.slice(1)}
                </Badge>
                {currentJob.status === "running" && (
                  <div className="text-sm text-white/70">
                    Running for{" "}
                    {currentJob.createdAt &&
                      formatDuration(currentJob.createdAt)}
                  </div>
                )}
              </div>
            ) : (
              <span data-testid="text-no-job" className="text-sm text-white/60">
                No active job
              </span>
            )}
          </div>

          {/* Tasks Count */}
          <div className="bg-gradient-to-r from-white/5 to-white/10 rounded-xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <span className="text-lg font-semibold text-white">
                Active Tasks
              </span>
              <CheckCircle2 className="h-6 w-6 text-blue-400" />
            </div>
            <div
              className="text-3xl font-bold text-white mb-2"
              data-testid="text-tasks-count"
            >
              {tasksCount}
            </div>
            <div className="text-sm text-white/70">
              {tasksCount === 1 ? "task" : "tasks"} in pipeline
            </div>
          </div>

          {/* Messages Count */}
          <div className="bg-gradient-to-r from-white/5 to-white/10 rounded-xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <span className="text-lg font-semibold text-white">
                Agent Messages
              </span>
              <MessageSquare className="h-6 w-6 text-purple-400" />
            </div>
            <div
              className="text-3xl font-bold text-white mb-2"
              data-testid="text-messages-count"
            >
              {messagesCount}
            </div>
            <div className="text-sm text-white/70">
              {messagesCount === 1 ? "message" : "messages"} exchanged
            </div>
          </div>
        </div>

        {/* Additional Job Details */}
        {currentJob && (
          <div className="bg-black/20 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
            <h4 className="text-lg font-semibold text-white mb-6">
              Current Project Details
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
              <div className="bg-white/5 rounded-xl p-4">
                <span className="text-white/70 text-sm">Framework:</span>
                <div
                  data-testid="text-framework"
                  className="font-semibold text-white text-lg mt-1"
                >
                  {currentJob.framework}
                </div>
              </div>
              <div className="bg-white/5 rounded-xl p-4">
                <span className="text-white/70 text-sm">Language:</span>
                <div
                  data-testid="text-language"
                  className="font-semibold text-white text-lg mt-1"
                >
                  {currentJob.language}
                </div>
              </div>
              <div className="bg-white/5 rounded-xl p-4">
                <span className="text-white/70 text-sm">Started:</span>
                <div
                  data-testid="text-started"
                  className="font-semibold text-white text-lg mt-1"
                >
                  {currentJob.createdAt &&
                    new Date(currentJob.createdAt).toLocaleTimeString()}
                </div>
              </div>
            </div>
            <div className="mt-6 bg-white/5 rounded-xl p-4">
              <span className="text-white/70 text-sm">Requirements:</span>
              <div
                data-testid="text-requirements"
                className="text-sm mt-2 text-white/90 line-clamp-3"
              >
                {currentJob.requirements}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
