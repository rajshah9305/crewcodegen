import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Code2, Sparkles, Zap } from "lucide-react";

interface RequirementsInputProps {
  onStartGeneration: (requirements: string, framework: string, language: string) => Promise<void>;
  isGenerating: boolean;
}

export default function RequirementsInput({
  onStartGeneration,
  isGenerating,
}: RequirementsInputProps) {
  const [requirements, setRequirements] = useState("");
  const [framework, setFramework] = useState("react");
  const [language, setLanguage] = useState("typescript");
  const [title, setTitle] = useState("");

  const handleSubmit = async () => {
    if (!requirements.trim()) return;
    
    await onStartGeneration(requirements, framework, language);
  };

  const frameworks = [
    { value: "react", label: "React", icon: "⚛️" },
    { value: "nextjs", label: "Next.js", icon: "🚀" },
    { value: "vue", label: "Vue.js", icon: "💚" },
    { value: "angular", label: "Angular", icon: "🅰️" },
    { value: "svelte", label: "Svelte", icon: "🧡" },
    { value: "vanilla", label: "Vanilla JS", icon: "🍦" },
  ];

  const languages = [
    { value: "typescript", label: "TypeScript", icon: "🔷" },
    { value: "javascript", label: "JavaScript", icon: "💛" },
    { value: "python", label: "Python", icon: "🐍" },
    { value: "java", label: "Java", icon: "☕" },
    { value: "csharp", label: "C#", icon: "💜" },
  ];

  const exampleProjects = [
    "Build a task management app with drag-and-drop functionality",
    "Create a real-time chat application with user authentication",
    "Develop an e-commerce store with shopping cart and payment integration",
    "Build a weather dashboard with location-based forecasts",
    "Create a social media feed with infinite scroll and image uploads",
  ];

  return (
    <Card className="bg-black/20 backdrop-blur-xl border border-white/10">
      <CardContent className="p-8">
        <div className="space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/25">
                <Sparkles className="text-white text-2xl" />
              </div>
            </div>
            <div>
              <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
                AI Code Generation Studio
              </h2>
              <p className="text-white/70 text-lg mt-2">
                Describe your app idea and watch our AI agents build it live
              </p>
            </div>
          </div>

          {/* Quick Examples */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-white/80">
              💡 Try these examples:
            </Label>
            <div className="grid grid-cols-1 gap-2">
              {exampleProjects.slice(0, 3).map((example, index) => (
                <button
                  key={index}
                  onClick={() => setRequirements(example)}
                  className="text-left p-3 text-sm bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all hover:border-purple-500/30 text-white/70 hover:text-white/90"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>

          {/* Main Form */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Project Details */}
            <div className="space-y-6">
              <div className="space-y-3">
                <Label htmlFor="title" className="text-white/90 font-medium">
                  Project Title (Optional)
                </Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="My Awesome App"
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-purple-400/50 focus:ring-purple-400/20"
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="requirements" className="text-white/90 font-medium flex items-center">
                  <Code2 className="w-4 h-4 mr-2" />
                  Project Requirements *
                </Label>
                <Textarea
                  id="requirements"
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="Describe your application idea in detail. For example:
                  
'Create a task management application with the following features:
- User authentication and profiles
- Create, edit, and delete tasks
- Drag-and-drop task organization
- Priority levels and due dates
- Dark mode theme
- Responsive design for mobile and desktop'"
                  className="min-h-[200px] bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-purple-400/50 focus:ring-purple-400/20 resize-none"
                />
                <div className="flex justify-between text-sm text-white/60">
                  <span>Be specific about features and functionality</span>
                  <span>{requirements.length}/2000</span>
                </div>
              </div>
            </div>

            {/* Right Column - Technical Config */}
            <div className="space-y-6">
              <div className="space-y-3">
                <Label className="text-white/90 font-medium flex items-center">
                  <Zap className="w-4 h-4 mr-2" />
                  Framework
                </Label>
                <Select value={framework} onValueChange={setFramework}>
                  <SelectTrigger className="bg-white/10 border-white/20 text-white focus:border-purple-400/50 focus:ring-purple-400/20">
                    <SelectValue placeholder="Choose framework" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-gray-700">
                    {frameworks.map((fw) => (
                      <SelectItem 
                        key={fw.value} 
                        value={fw.value}
                        className="text-white hover:bg-gray-800 focus:bg-gray-800"
                      >
                        <span className="flex items-center">
                          <span className="mr-2">{fw.icon}</span>
                          {fw.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label className="text-white/90 font-medium">Programming Language</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger className="bg-white/10 border-white/20 text-white focus:border-purple-400/50 focus:ring-purple-400/20">
                    <SelectValue placeholder="Choose language" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-gray-700">
                    {languages.map((lang) => (
                      <SelectItem 
                        key={lang.value} 
                        value={lang.value}
                        className="text-white hover:bg-gray-800 focus:bg-gray-800"
                      >
                        <span className="flex items-center">
                          <span className="mr-2">{lang.icon}</span>
                          {lang.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Tech Stack Preview */}
              <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                <h4 className="text-sm font-medium text-white/90 mb-3">Selected Stack:</h4>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-purple-500/20 border border-purple-500/30 text-purple-300 rounded-full text-sm">
                    {frameworks.find(fw => fw.value === framework)?.label}
                  </span>
                  <span className="px-3 py-1 bg-blue-500/20 border border-blue-500/30 text-blue-300 rounded-full text-sm">
                    {languages.find(lang => lang.value === language)?.label}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Generate Button */}
          <div className="pt-4">
            <Button
              onClick={handleSubmit}
              disabled={!requirements.trim() || isGenerating}
              className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 border-0 shadow-lg shadow-purple-500/25 disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                  AI Agents Working...
                </>
              ) : (
                <>
                  <Sparkles className="mr-3 h-5 w-5 group-hover:animate-pulse" />
                  Generate Application
                </>
              )}
            </Button>
          </div>

          {/* Status Info */}
          {isGenerating && (
            <div className="text-center text-sm text-white/60 animate-pulse">
              🚀 Your AI development team is working on your project...
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
