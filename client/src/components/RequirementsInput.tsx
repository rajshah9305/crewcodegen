import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Rocket, Sparkles } from "lucide-react";
import { useState } from "react";

interface RequirementsInputProps {
  onStartGeneration: (
    requirements: string,
    framework: string,
    language: string
  ) => void;
  isGenerating: boolean;
}

export default function RequirementsInput({
  onStartGeneration,
  isGenerating,
}: RequirementsInputProps) {
  const [requirements, setRequirements] = useState("");
  const [framework, setFramework] = useState("React");
  const [language, setLanguage] = useState("TypeScript");

  const handleSubmit = () => {
    if (requirements.trim() && framework && language) {
      onStartGeneration(requirements, framework, language);
    }
  };

  return (
    <Card className="border border-white/10 bg-black/20 backdrop-blur-xl shadow-2xl shadow-purple-500/10">
      <CardContent className="p-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent flex items-center justify-center">
              <Sparkles className="text-purple-400 mr-3 h-8 w-8" />
              Elite Code Generation
            </h2>
            <p className="text-purple-300/70 text-lg">
              Describe your vision and watch AI agents bring it to life
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-lg font-semibold mb-4 text-white">
                Describe your project requirements:
              </label>
              <Textarea
                data-testid="textarea-requirements"
                value={requirements}
                onChange={e => setRequirements(e.target.value)}
                className="w-full h-40 resize-none bg-black/30 border-white/20 text-white placeholder:text-white/50 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all rounded-xl text-lg p-6"
                placeholder="Example: Create a task management application with user authentication, real-time notifications, and drag-and-drop functionality. Include a REST API backend with PostgreSQL database and a React frontend with TypeScript..."
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-3">
                  <label className="text-lg font-semibold text-white">
                    Framework:
                  </label>
                  <Select value={framework} onValueChange={setFramework}>
                    <SelectTrigger
                      data-testid="select-framework"
                      className="w-40 bg-black/30 border-white/20 text-white"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-black/90 border-white/20">
                      <SelectItem
                        value="React"
                        className="text-white hover:bg-purple-500/20"
                      >
                        React
                      </SelectItem>
                      <SelectItem
                        value="Vue"
                        className="text-white hover:bg-purple-500/20"
                      >
                        Vue
                      </SelectItem>
                      <SelectItem
                        value="Angular"
                        className="text-white hover:bg-purple-500/20"
                      >
                        Angular
                      </SelectItem>
                      <SelectItem
                        value="Express"
                        className="text-white hover:bg-purple-500/20"
                      >
                        Express
                      </SelectItem>
                      <SelectItem
                        value="FastAPI"
                        className="text-white hover:bg-purple-500/20"
                      >
                        FastAPI
                      </SelectItem>
                      <SelectItem
                        value="Django"
                        className="text-white hover:bg-purple-500/20"
                      >
                        Django
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-3">
                  <label className="text-lg font-semibold text-white">
                    Language:
                  </label>
                  <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger
                      data-testid="select-language"
                      className="w-40 bg-black/30 border-white/20 text-white"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-black/90 border-white/20">
                      <SelectItem
                        value="TypeScript"
                        className="text-white hover:bg-purple-500/20"
                      >
                        TypeScript
                      </SelectItem>
                      <SelectItem
                        value="JavaScript"
                        className="text-white hover:bg-purple-500/20"
                      >
                        JavaScript
                      </SelectItem>
                      <SelectItem
                        value="Python"
                        className="text-white hover:bg-purple-500/20"
                      >
                        Python
                      </SelectItem>
                      <SelectItem
                        value="Go"
                        className="text-white hover:bg-purple-500/20"
                      >
                        Go
                      </SelectItem>
                      <SelectItem
                        value="Java"
                        className="text-white hover:bg-purple-500/20"
                      >
                        Java
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                data-testid="button-generate"
                onClick={handleSubmit}
                disabled={!requirements.trim() || isGenerating}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-8 py-4 text-lg font-semibold transition-all duration-300 flex items-center space-x-3 rounded-xl shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transform hover:scale-105 disabled:opacity-50 disabled:transform-none"
              >
                {isGenerating ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Rocket className="h-5 w-5" />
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
