// client/src/App.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { Send, Cpu, Code2, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import './App.css';

interface Agent {
  id: string;
  role: string;
  name: string;
  status: 'idle' | 'working' | 'completed' | 'error';
  content?: string;
}

interface Message {
  id: string;
  type: 'system' | 'agent' | 'user' | 'error';
  content: string;
  timestamp: Date;
  agentRole?: string;
}

interface GeneratedCode {
  [filename: string]: string;
}

const INITIAL_AGENTS: Agent[] = [
  { id: 'pm', role: 'Product Manager', name: 'Alex PM', status: 'idle' },
  { id: 'arch', role: 'Solution Architect', name: 'Jordan Arch', status: 'idle' },
  { id: 'dev', role: 'Senior Developer', name: 'Sam Dev', status: 'idle' },
  { id: 'qa', role: 'QA Engineer', name: 'Riley QA', status: 'idle' }
];

const FRAMEWORKS = [
  'React', 'Vue.js', 'Angular', 'Express.js', 'Next.js', 'Nuxt.js', 'FastAPI', 'Flask', 'Django'
];

const LANGUAGES = [
  'TypeScript', 'JavaScript', 'Python', 'Java', 'Go', 'Rust', 'PHP', 'C#'
];

export default function App() {
  // State management
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [agents, setAgents] = useState<Agent[]>(INITIAL_AGENTS);
  const [messages, setMessages] = useState<Message[]>([]);
  const [generatedCode, setGeneratedCode] = useState<GeneratedCode>({});
  
  // Form state
  const [requirements, setRequirements] = useState('');
  const [framework, setFramework] = useState('React');
  const [language, setLanguage] = useState('TypeScript');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentJobId, setCurrentJobId] = useState<string | null>(null);

  // Socket connection
  useEffect(() => {
    const socketUrl = process.env.NODE_ENV === 'production' 
      ? window.location.origin 
      : 'http://localhost:5000';
    
    const newSocket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      upgrade: true,
      rememberUpgrade: true
    });

    // Connection events
    newSocket.on('connect', () => {
      setConnected(true);
      addMessage('system', '🔗 Connected to CrewCodeGen Live server');
    });

    newSocket.on('disconnect', () => {
      setConnected(false);
      addMessage('system', '❌ Disconnected from server');
    });

    newSocket.on('connection_established', (data) => {
      addMessage('system', `✅ Connection established (ID: ${data.clientId})`);
    });

    // Generation events
    newSocket.on('generation_started', (event) => {
      addMessage('system', '🚀 Code generation started...');
      setAgents(prev => prev.map(agent => ({ ...agent, status: 'idle' })));
      setGeneratedCode({});
    });

    newSocket.on('agent_started', (event) => {
      const { agentId, role, name } = event.data;
      setAgents(prev => prev.map(agent => 
        agent.id === agentId 
          ? { ...agent, status: 'working' }
          : agent
      ));
      addMessage('agent', `🤖 ${name} (${role}) is working...`, role);
    });

    newSocket.on('agent_completed', (event) => {
      const { agentId, role, content } = event.data;
      setAgents(prev => prev.map(agent => 
        agent.id === agentId 
          ? { ...agent, status: 'completed', content }
          : agent
      ));
      addMessage('agent', `✅ ${role} completed their task`, role);
    });

    newSocket.on('generation_completed', (event) => {
      const { code } = event.data;
      setGeneratedCode(code);
      setIsGenerating(false);
      setCurrentJobId(null);
      addMessage('system', '🎉 Code generation completed successfully!');
      
      // Mark all agents as completed
      setAgents(prev => prev.map(agent => ({ ...agent, status: 'completed' })));
    });

    newSocket.on('generation_failed', (event) => {
      const { error } = event.data;
      setIsGenerating(false);
      setCurrentJobId(null);
      addMessage('error', `❌ Generation failed: ${error}`);
      
      // Mark agents as error state
      setAgents(prev => prev.map(agent => ({ ...agent, status: 'error' })));
    });

    // Health check
    const healthInterval = setInterval(() => {
      if (newSocket.connected) {
        newSocket.emit('ping');
      }
    }, 30000);

    setSocket(newSocket);

    return () => {
      clearInterval(healthInterval);
      newSocket.close();
    };
  }, []);

  // Add message helper
  const addMessage = useCallback((type: Message['type'], content: string, agentRole?: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      type,
      content,
      timestamp: new Date(),
      agentRole
    };
    setMessages(prev => [...prev, newMessage]);
  }, []);

  // Handle form submission
  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!requirements.trim() || !socket || !connected) return;
    
    setIsGenerating(true);
    setMessages([]);
    setGeneratedCode({});
    
    addMessage('user', `🎯 Request: ${requirements}`);
    addMessage('user', `⚙️ Framework: ${framework}, Language: ${language}`);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          requirements,
          framework,
          language
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setCurrentJobId(data.jobId);
        addMessage('system', `📋 Job created: ${data.jobId}`);
      } else {
        throw new Error(data.error || 'Failed to start generation');
      }
    } catch (error) {
      setIsGenerating(false);
      addMessage('error', `❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  // Get agent status icon
  const getAgentIcon = (status: Agent['status']) => {
    switch (status) {
      case 'working':
        return <Loader2 className="w-4 h-4 animate-spin text-blue-500" />;
      case 'completed':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Cpu className="w-4 h-4 text-gray-400" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Code2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">CrewCodeGen Live</h1>
                <p className="text-sm text-gray-600">AI-Powered Multi-Agent Code Generation</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${
                connected 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                <div className={`w-2 h-2 rounded-full ${
                  connected ? 'bg-green-400' : 'bg-red-400'
                }`} />
                <span>{connected ? 'Connected' : 'Disconnected'}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Input Section */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Project Requirements</h2>
              
              <form onSubmit={handleGenerate} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Describe what you want to build
                  </label>
                  <textarea
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    placeholder="e.g., Create a todo app with user authentication, real-time updates, and dark mode support"
                    className="w-full h-32 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Framework
                    </label>
                    <select
                      value={framework}
                      onChange={(e) => setFramework(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      {FRAMEWORKS.map(fw => (
                        <option key={fw} value={fw}>{fw}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Language
                    </label>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      {LANGUAGES.map(lang => (
                        <option key={lang} value={lang}>{lang}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!requirements.trim() || isGenerating || !connected}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Generating...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      <span>Generate Code</span>
                    </>
                  )}
                </button>
              </form>

              {/* Agent Status */}
              <div className="mt-8">
                <h3 className="text-lg font-medium text-gray-900 mb-4">AI Agents</h3>
                <div className="space-y-3">
                  {agents.map((agent) => (
                    <div
                      key={agent.id}
                      className={`flex items-center space-x-3 p-3 rounded-lg border-2 transition-colors ${
                        agent.status === 'working' 
                          ? 'border-blue-200 bg-blue-50' 
                          : agent.status === 'completed'
                          ? 'border-green-200 bg-green-50'
                          : agent.status === 'error'
                          ? 'border-red-200 bg-red-50'
                          : 'border-gray-200 bg-gray-50'
                      }`}
                    >
                      {getAgentIcon(agent.status)}
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{agent.name}</p>
                        <p className="text-sm text-gray-600">{agent.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Output Section */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Activity Log */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Activity Log</h2>
              <div className="bg-gray-900 rounded-lg p-4 h-64 overflow-y-auto font-mono text-sm">
                {messages.length === 0 ? (
                  <p className="text-gray-500 italic">Activity log will appear here...</p>
                ) : (
                  <div className="space-y-1">
                    {messages.map((message) => (
                      <div key={message.id} className="flex">
                        <span className="text-gray-500 mr-2">
                          {message.timestamp.toLocaleTimeString()}
                        </span>
                        <span className={`${
                          message.type === 'system' ? 'text-cyan-400' :
                          message.type === 'user' ? 'text-green-400' :
                          message.type === 'agent' ? 'text-yellow-400' :
                          'text-red-400'
                        }`}>
                          {message.content}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Generated Code */}
            {Object.keys(generatedCode).length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Generated Code</h2>
                
                <div className="space-y-4">
                  {Object.entries(generatedCode).map(([filename, content]) => (
                    <div key={filename} className="border border-gray-200 rounded-lg overflow-hidden">
                      <div className="bg-gray-100 px-4 py-2 border-b border-gray-200">
                        <h3 className="font-medium text-gray-900">{filename}</h3>
                      </div>
                      <div className="bg-gray-900 p-4 overflow-x-auto">
                        <pre className="text-sm text-gray-100 whitespace-pre-wrap">
                          <code>{content}</code>
                        </pre>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
