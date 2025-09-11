import { useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bot, User, MessageSquare, Clock, AlertTriangle, CheckCircle, Info } from "lucide-react";
import type { AgentMessage } from "@shared/schema";

interface AgentConversationLogProps {
  messages: AgentMessage[];
  isGenerating: boolean;
}

const agentColors = {
  project_manager: "bg-blue-500/20 border-blue-500/30 text-blue-300",
  solution_architect: "bg-purple-500/20 border-purple-500/30 text-purple-300",
  backend_developer: "bg-green-500/20 border-green-500/30 text-green-300",
  frontend_developer: "bg-yellow-500/20 border-yellow-500/30 text-yellow-300",
  devops_engineer: "bg-indigo-500/20 border-indigo-500/30 text-indigo-300",
  user: "bg-gray-500/20 border-gray-500/30 text-gray-300",
  system: "bg-red-500/20 border-red-500/30 text-red-300",
};

const messageIcons = {
  info: Info,
  warning: AlertTriangle,
  error: AlertTriangle,
  success: CheckCircle,
};

const agentNames = {
  project_manager: "Project Manager",
  solution_architect: "Solution Architect", 
  backend_developer: "Backend Developer",
  frontend_developer: "Frontend Developer",
  devops_engineer: "DevOps Engineer",
  user: "User",
  system: "System",
};

export default function AgentConversationLog({ 
  messages, 
  isGenerating 
}: AgentConversationLogProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const formatTime = (timestamp: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).format(timestamp);
  };

  return (
    <Card className="h-full bg-black/20 backdrop-blur-xl border border-white/10">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center justify-between text-white">
          <div className="flex items-center">
            <MessageSquare className="w-5 h-5 mr-2 text-purple-400" />
            Agent Conversations
          </div>
          <div className="flex items-center space-x-2">
            {isGenerating && (
              <div className="flex items-center space-x-2 text-sm text-green-400">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>Live</span>
              </div>
            )}
            <Badge variant="outline" className="text-white/70 border-white/20">
              {messages.length} messages
            </Badge>
          </div>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="p-0 h-[calc(100%-80px)]">
        <ScrollArea className="h-full px-6 pb-6" ref={scrollAreaRef}>
          <div className="space-y-4">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-white/50">
                <Bot className="w-12 h-12 mb-4 opacity-50" />
                <p className="text-lg font-medium">No messages yet</p>
                <p className="text-sm">Start generating code to see AI agents collaborate</p>
              </div>
            ) : (
              <>
                {messages.map((message, index) => {
                  const agentType = message.agentType as keyof typeof agentColors;
                  const messageType = message.messageType || 'info';
                  const MessageIcon = messageIcons[messageType as keyof typeof messageIcons] || Info;
                  
                  return (
                    <div
                      key={message.id || index}
                      className="group relative"
                    >
                      {/* Message Container */}
                      <div className="flex items-start space-x-3 p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-200">
                        {/* Agent Avatar */}
                        <div className="flex-shrink-0">
                          <div className={`w-10 h-10 rounded-lg border backdrop-blur-sm flex items-center justify-center ${
                            agentColors[agentType] || agentColors.system
                          }`}>
                            {agentType === 'user' ? (
                              <User className="w-5 h-5" />
                            ) : (
                              <Bot className="w-5 h-5" />
                            )}
                          </div>
                        </div>

                        {/* Message Content */}
                        <div className="flex-1 min-w-0">
                          {/* Header */}
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <span className="font-medium text-white">
                                {agentNames[agentType] || 'Unknown Agent'}
                              </span>
                              <MessageIcon className={`w-4 h-4 ${
                                messageType === 'error' ? 'text-red-400' :
                                messageType === 'warning' ? 'text-yellow-400' :
                                messageType === 'success' ? 'text-green-400' :
                                'text-blue-400'
                              }`} />
                            </div>
                            <div className="flex items-center space-x-2 text-xs text-white/50">
                              <Clock className="w-3 h-3" />
                              <span>{formatTime(message.timestamp)}</span>
                            </div>
                          </div>

                          {/* Message Text */}
                          <div className="text-white/80 text-sm leading-relaxed whitespace-pre-wrap">
                            {message.message}
                          </div>

                          {/* Metadata */}
                          {message.metadata && (
                            <div className="mt-2 p-2 bg-white/5 rounded-lg border border-white/10">
                              <pre className="text-xs text-white/60 overflow-x-auto">
                                {JSON.stringify(message.metadata, null, 2)}
                              </pre>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Connection Line to Next Message */}
                      {index < messages.length - 1 && (
                        <div className="absolute left-8 top-16 w-px h-4 bg-gradient-to-b from-white/20 to-transparent"></div>
                      )}
                    </div>
                  );
                })}
              </>
            )}

            {/* Typing Indicator */}
            {isGenerating && (
              <div className="flex items-center space-x-3 p-4 rounded-xl bg-white/5 border border-white/10 animate-pulse">
                <div className="w-10 h-10 rounded-lg border bg-purple-500/20 border-purple-500/30 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-purple-300" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="font-medium text-white">AI Agent</span>
                    <div className="flex space-x-1">
                      <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                  <div className="text-white/60 text-sm">Analyzing and generating code...</div>
                </div>
              </div>
            )}

            {/* Scroll anchor */}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
