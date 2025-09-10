import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Rocket, Sparkles } from 'lucide-react';

interface RequirementsInputProps {
  onStartGeneration: (requirements: string, framework: string, language: string) => void;
  isGenerating: boolean;
}

export default function RequirementsInput({ onStartGeneration, isGenerating }: RequirementsInputProps) {
  const [requirements, setRequirements] = useState('');
  const [framework, setFramework] = useState('React');
  const [language, setLanguage] = useState('TypeScript');

  const handleSubmit = () => {
    if (requirements.trim() && framework && language) {
      onStartGeneration(requirements, framework, language);
    }
  };

  return (
    <Card className="border border-border bg-card/50 backdrop-blur-sm">
      <CardContent className="p-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-lg font-semibold mb-4 flex items-center">
            <Sparkles className="text-primary mr-2 h-5 w-5" />
            Software Requirements Input
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Describe your project requirements:
              </label>
              <Textarea 
                data-testid="textarea-requirements"
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                className="w-full h-32 resize-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all" 
                placeholder="Example: Create a task management application with user authentication, real-time notifications, and drag-and-drop functionality. Include a REST API backend with PostgreSQL database and a React frontend with TypeScript..."
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <label className="text-sm text-muted-foreground">Framework:</label>
                  <Select value={framework} onValueChange={setFramework}>
                    <SelectTrigger data-testid="select-framework" className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="React">React</SelectItem>
                      <SelectItem value="Vue">Vue</SelectItem>
                      <SelectItem value="Angular">Angular</SelectItem>
                      <SelectItem value="Express">Express</SelectItem>
                      <SelectItem value="FastAPI">FastAPI</SelectItem>
                      <SelectItem value="Django">Django</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-2">
                  <label className="text-sm text-muted-foreground">Language:</label>
                  <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger data-testid="select-language" className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="TypeScript">TypeScript</SelectItem>
                      <SelectItem value="JavaScript">JavaScript</SelectItem>
                      <SelectItem value="Python">Python</SelectItem>
                      <SelectItem value="Go">Go</SelectItem>
                      <SelectItem value="Java">Java</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <Button 
                data-testid="button-generate"
                onClick={handleSubmit}
                disabled={!requirements.trim() || isGenerating}
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2 font-medium transition-colors flex items-center space-x-2"
              >
                {isGenerating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Rocket className="h-4 w-4" />
                    <span>Generate Code</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
