import { useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { AgentMessage } from '@shared/schema';
import { MessageCircle, Send, User, Code, Palette, Bug, Server, Clock } from 'lucide-react';

interface AgentConversationLogProps {
  messages: AgentMessage[];
  isGenerating: boolean;
}

const agentIcons = {
  project_manager: User,
  solution_architect: Code,
  backend_developer: Code,
  frontend_developer: Palette,
  qa_engineer: Bug,
  devops_engineer: Server,
  system: Clock,
};

const agentColors = {
  project_manager: 'bg-blue-500/20 text-blue-400',
  solution_architect: 'bg-purple-500/20 text-purple-400',
  backend_developer: 'bg-green-500/20 text-green-400',
  frontend_developer: 'bg-yellow-500/20 text-yellow-400',
  qa_engineer: 'bg-red-500/20 text-red-400',
  devops_engineer: 'bg-indigo-500/20 text-indigo-400',
  system: 'bg-muted text-muted-foreground',
};

export default function AgentConversationLog({ messages, isGenerating }: AgentConversationLogProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getAgentIcon = (agentType: string) => {
    const IconComponent = agentIcons[agentType as keyof typeof agentIcons] || Code;
    return <IconComponent className="h-4 w-4" />;
  };

  const formatAgentName = (agentType: string) => {
    if (agentType === 'system') return 'System';
    return agentType.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  const formatTime = (timestamp: Date) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <Card className="h-full flex flex-col border-l border-border">
      <CardHeader className="border-b border-border">
        <h2 className="text-lg font-semibold flex items-center">
          <MessageCircle className="text-accent mr-2 h-5 w-5" />
          Agent Chat
        </h2>
        <p className="text-sm text-muted-foreground">Live agent communications</p>
      </CardHeader>
      
      <CardContent className="flex-1 p-4 overflow-y-auto">
        <div className="space-y-4">
          {messages.length === 0 && !isGenerating ? (
            <div className="text-center py-8 text-muted-foreground">
              <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No messages yet. Start code generation to see agent conversations.</p>
            </div>
          ) : (
            <>
              {isGenerating && messages.length === 0 && (
                <div className="flex justify-center p-4">
                  <Badge className="bg-primary/10 text-primary border border-primary/20">
                    <Clock className="w-3 h-3 mr-1" />
                    Agents are starting up...
                  </Badge>
                </div>
              )}
              
              {messages.map((message) => (
                <div 
                  key={message.id}
                  data-testid={`message-${message.id}`}
                  className="flex items-start space-x-3 animate-in fade-in duration-300"
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    agentColors[message.agentType as keyof typeof agentColors] || agentColors.system
                  }`}>
                    {getAgentIcon(message.agentType)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="bg-muted rounded-lg p-3 max-w-[85%]">
                      <div className="font-medium text-sm mb-1">
                        {formatAgentName(message.agentType)}
                      </div>
                      <p className="text-sm whitespace-pre-wrap">{message.message}</p>
                      <div className="text-xs text-muted-foreground mt-2">
                        {message.timestamp && formatTime(message.timestamp)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {isGenerating && (
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0 animate-pulse">
                    <Code className="h-4 w-4 text-primary" />
                  </div>
                  <div className="bg-muted rounded-lg p-3 max-w-[85%]">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-accent rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                      <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                      <span className="text-xs text-muted-foreground ml-2">Agent is thinking...</span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
          <div ref={messagesEndRef} />
        </div>
      </CardContent>
      
      {/* Chat Input */}
      <div className="p-4 border-t border-border">
        <div className="flex space-x-2">
          <Input 
            data-testid="input-chat"
            type="text" 
            placeholder="Send a message to agents..." 
            className="flex-1 bg-input border border-border focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            disabled
          />
          <Button 
            data-testid="button-send-chat"
            className="bg-primary hover:bg-primary/90 text-primary-foreground transition-colors"
            disabled
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Chat input will be available in future updates
        </p>
      </div>
    </Card>
  );
}
