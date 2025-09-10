import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import {
  Code2,
  Copy,
  Database,
  Download,
  Eye,
  File,
  FileCode,
  FileText,
  Maximize2,
  Palette,
  Search,
  Settings,
} from "lucide-react";
import { useState } from "react";

interface CodeDisplayProps {
  generatedCode: Record<string, string>;
  activeFile: string;
  onFileChange: (filename: string) => void;
}

const fileIcons = {
  ".js": Code2,
  ".ts": Code2,
  ".tsx": Code2,
  ".jsx": Code2,
  ".py": Code2,
  ".go": Code2,
  ".java": Code2,
  ".sql": Database,
  ".json": FileText,
  ".html": FileCode,
  ".css": Palette,
  ".md": FileText,
  ".dockerfile": Settings,
  ".yaml": Settings,
  ".yml": Settings,
  ".xml": FileText,
  ".txt": FileText,
  ".log": FileText,
  ".env": Settings,
  ".gitignore": Settings,
  ".dockerignore": Settings,
};

const fileTypeColors = {
  ".js": "text-yellow-400",
  ".ts": "text-blue-400",
  ".tsx": "text-blue-400",
  ".jsx": "text-yellow-400",
  ".py": "text-green-400",
  ".go": "text-cyan-400",
  ".java": "text-orange-400",
  ".sql": "text-purple-400",
  ".json": "text-yellow-300",
  ".html": "text-orange-400",
  ".css": "text-blue-300",
  ".md": "text-gray-400",
  ".dockerfile": "text-blue-300",
  ".yaml": "text-red-400",
  ".yml": "text-red-400",
  ".xml": "text-orange-300",
  ".txt": "text-gray-300",
  ".log": "text-gray-400",
  ".env": "text-green-300",
  ".gitignore": "text-gray-400",
  ".dockerignore": "text-gray-400",
};

export default function CodeDisplay({
  generatedCode,
  activeFile,
  onFileChange,
}: CodeDisplayProps) {
  const { toast } = useToast();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [showPreview, setShowPreview] = useState(false);

  const files = Object.keys(generatedCode);
  const activeContent = generatedCode[activeFile] || "";

  // Filter files based on search and type
  const filteredFiles = files.filter(filename => {
    const matchesSearch = filename
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const extension = "." + filename.split(".").pop()?.toLowerCase();
    const matchesType =
      filterType === "all" ||
      (filterType === "code" &&
        [".js", ".ts", ".tsx", ".jsx", ".py", ".go", ".java"].includes(
          extension
        )) ||
      (filterType === "config" &&
        [".json", ".yaml", ".yml", ".env", ".dockerfile"].includes(
          extension
        )) ||
      (filterType === "docs" && [".md", ".txt"].includes(extension));
    return matchesSearch && matchesType;
  });

  const getFileIcon = (filename: string) => {
    const extension = "." + filename.split(".").pop()?.toLowerCase();
    const IconComponent =
      fileIcons[extension as keyof typeof fileIcons] || File;
    return <IconComponent className="h-4 w-4" />;
  };

  const getFileTypeColor = (filename: string) => {
    const extension = "." + filename.split(".").pop()?.toLowerCase();
    return (
      fileTypeColors[extension as keyof typeof fileTypeColors] ||
      "text-gray-400"
    );
  };

  const getFileSize = (content: string) => {
    const bytes = new Blob([content]).size;
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getLineCount = (content: string) => {
    return content.split("\n").length;
  };

  const getLanguageFromFilename = (filename: string) => {
    const extension = filename.split(".").pop()?.toLowerCase();
    const languageMap: Record<string, string> = {
      js: "javascript",
      ts: "typescript",
      tsx: "typescript",
      jsx: "javascript",
      py: "python",
      go: "go",
      java: "java",
      sql: "sql",
      json: "json",
      html: "html",
      css: "css",
      md: "markdown",
    };
    return languageMap[extension || ""] || "text";
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeContent);
      toast({
        title: "Copied to clipboard",
        description: `${activeFile} has been copied to your clipboard.`,
      });
    } catch (error) {
      toast({
        title: "Copy failed",
        description: "Unable to copy to clipboard. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDownload = () => {
    if (!activeContent) return;

    const blob = new Blob([activeContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = activeFile;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Download started",
      description: `${activeFile} is being downloaded.`,
    });
  };

  const handleDownloadAll = () => {
    if (files.length === 0) return;

    // Create a zip-like structure by downloading multiple files
    files.forEach((filename, index) => {
      setTimeout(() => {
        const content = generatedCode[filename];
        const blob = new Blob([content], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, index * 200); // Stagger downloads
    });

    toast({
      title: "Downloading all files",
      description: `${files.length} files are being downloaded.`,
    });
  };

  return (
    <Card
      className={`h-full flex flex-col border border-white/10 bg-black/20 backdrop-blur-xl ${
        isFullscreen ? "fixed inset-0 z-50" : ""
      }`}
    >
      <CardHeader className="border-b border-white/10 bg-gradient-to-r from-green-500/10 to-blue-500/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-bold flex items-center text-white">
              <FileCode className="text-green-400 mr-3 h-6 w-6" />
              Generated Code
            </h2>
            <Badge
              variant="outline"
              className="text-xs bg-blue-500/20 border-blue-500/30 text-blue-300"
            >
              {files.length} files
            </Badge>
            {activeFile && (
              <Badge className="text-xs bg-green-500/20 text-green-300 border-green-500/30 px-3 py-1">
                {getLineCount(activeContent)} lines
              </Badge>
            )}
          </div>
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowPreview(!showPreview)}
              title="Toggle preview"
              className="bg-white/5 hover:bg-white/10 text-white border border-white/10"
            >
              <Eye className="h-4 w-4" />
            </Button>
            <Button
              data-testid="button-copy"
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              disabled={!activeContent}
              title="Copy to clipboard"
              className="bg-white/5 hover:bg-white/10 text-white border border-white/10"
            >
              <Copy className="h-4 w-4" />
            </Button>
            <Button
              data-testid="button-download"
              variant="ghost"
              size="sm"
              onClick={handleDownload}
              disabled={!activeContent}
              title="Download file"
              className="bg-white/5 hover:bg-white/10 text-white border border-white/10"
            >
              <Download className="h-4 w-4" />
            </Button>
            <Button
              data-testid="button-download-all"
              variant="ghost"
              size="sm"
              onClick={handleDownloadAll}
              disabled={files.length === 0}
              title="Download all files"
              className="bg-white/5 hover:bg-white/10 text-white border border-white/10"
            >
              <Download className="h-4 w-4" />
              <span className="ml-1 text-xs">All</span>
            </Button>
            <Button
              data-testid="button-fullscreen"
              variant="ghost"
              size="sm"
              onClick={() => setIsFullscreen(!isFullscreen)}
              title="Toggle fullscreen"
              className="bg-white/5 hover:bg-white/10 text-white border border-white/10"
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 p-0 flex flex-col overflow-hidden bg-gradient-to-b from-black/10 to-transparent">
        {/* File Browser and Search */}
        {files.length > 0 && (
          <div className="border-b border-white/10">
            {/* Search and Filter Controls */}
            <div className="p-6 pb-4 space-y-4">
              <div className="flex items-center space-x-3">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-white/50" />
                  <input
                    type="text"
                    placeholder="Search files..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 text-sm bg-black/30 border border-white/20 text-white placeholder:text-white/50 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
                <select
                  value={filterType}
                  onChange={e => setFilterType(e.target.value)}
                  className="px-4 py-3 text-sm bg-black/30 border border-white/20 text-white rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="all">All Files</option>
                  <option value="code">Code Files</option>
                  <option value="config">Config Files</option>
                  <option value="docs">Documentation</option>
                </select>
              </div>
            </div>

            {/* File Tabs */}
            <div className="flex space-x-2 px-6 pb-4 overflow-x-auto">
              {filteredFiles.map(filename => (
                <Button
                  key={filename}
                  data-testid={`tab-${filename}`}
                  variant={activeFile === filename ? "default" : "ghost"}
                  size="sm"
                  onClick={() => onFileChange(filename)}
                  className={`flex-shrink-0 text-sm font-semibold transition-all duration-300 rounded-xl px-4 py-2 ${
                    activeFile === filename
                      ? "bg-gradient-to-r from-green-500 to-blue-500 text-white shadow-lg shadow-green-500/25"
                      : "bg-white/5 text-white/70 hover:bg-white/10 hover:text-white border border-white/10"
                  }`}
                >
                  <span className={`mr-3 ${getFileTypeColor(filename)}`}>
                    {getFileIcon(filename)}
                  </span>
                  <span className="truncate max-w-32">{filename}</span>
                  <Badge
                    variant="outline"
                    className="ml-3 text-xs bg-black/20 border-white/20 text-white/60"
                  >
                    {getFileSize(generatedCode[filename])}
                  </Badge>
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Code Block */}
        <div className="flex-1 overflow-hidden flex">
          {files.length === 0 ? (
            <div className="h-full flex items-center justify-center text-white/60">
              <div className="text-center">
                <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-green-500/20 to-blue-500/20 rounded-full flex items-center justify-center">
                  <FileCode className="h-10 w-10 text-green-400" />
                </div>
                <p className="text-xl font-semibold mb-2">
                  No code generated yet
                </p>
                <p className="text-sm">
                  Start code generation to see AI-generated results here
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Code Editor */}
              <div
                className={`flex-1 flex flex-col ${
                  showPreview ? "w-1/2" : "w-full"
                } transition-all duration-300`}
              >
                {/* File Header */}
                <div className="bg-gradient-to-r from-white/5 to-white/10 px-6 py-4 text-sm text-white/80 border-b border-white/10 flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <span className={`${getFileTypeColor(activeFile)}`}>
                      {getFileIcon(activeFile)}
                    </span>
                    <span
                      data-testid="text-filename"
                      className="font-semibold text-lg"
                    >
                      {activeFile}
                    </span>
                    <Badge
                      variant="outline"
                      className="text-xs bg-blue-500/20 border-blue-500/30 text-blue-300 px-3 py-1"
                    >
                      {getLanguageFromFilename(activeFile)}
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-3 text-sm text-white/60">
                    <span className="font-medium">
                      {getLineCount(activeContent)} lines
                    </span>
                    <span>•</span>
                    <span className="font-medium">
                      {getFileSize(activeContent)}
                    </span>
                  </div>
                </div>

                {/* Code Content */}
                <ScrollArea className="h-full">
                  <div className="relative">
                    {/* Line Numbers */}
                    <div className="absolute left-0 top-0 bottom-0 w-16 bg-black/30 border-r border-white/10 flex flex-col text-xs text-white/50 select-none">
                      {activeContent.split("\n").map((_, index) => (
                        <div
                          key={index}
                          className="px-3 py-1 text-right leading-7 font-mono"
                        >
                          {index + 1}
                        </div>
                      ))}
                    </div>

                    {/* Code */}
                    <pre className="pl-20 pr-6 py-6 text-sm font-mono leading-7 overflow-x-auto bg-black/20">
                      <code
                        data-testid="code-content"
                        className={`language-${getLanguageFromFilename(
                          activeFile
                        )} block text-white/90`}
                        style={{
                          color: "rgb(255, 255, 255, 0.9)",
                          background: "transparent",
                        }}
                      >
                        {activeContent ||
                          "// File is empty or still being generated..."}
                      </code>
                    </pre>
                  </div>
                </ScrollArea>
              </div>

              {/* Preview Panel */}
              {showPreview && (
                <div className="w-1/2 border-l border-white/10 flex flex-col bg-black/10">
                  <div className="bg-gradient-to-r from-white/5 to-white/10 px-6 py-4 text-sm text-white/80 border-b border-white/10 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Eye className="h-5 w-5 text-green-400" />
                      <span className="font-semibold text-lg">
                        Live Preview
                      </span>
                    </div>
                    <Badge
                      variant="outline"
                      className="text-xs bg-green-500/20 border-green-500/30 text-green-300 px-3 py-1"
                    >
                      {getLanguageFromFilename(activeFile)}
                    </Badge>
                  </div>

                  <ScrollArea className="h-full">
                    <div className="p-6">
                      {activeFile.endsWith(".html") ? (
                        <iframe
                          srcDoc={activeContent}
                          className="w-full h-full border border-white/10 rounded-xl bg-white"
                          title="HTML Preview"
                        />
                      ) : activeFile.endsWith(".md") ? (
                        <div className="prose prose-sm max-w-none dark:prose-invert text-white">
                          <pre className="whitespace-pre-wrap text-white/90">
                            {activeContent}
                          </pre>
                        </div>
                      ) : (
                        <div className="space-y-4 text-center py-12">
                          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-green-500/20 to-blue-500/20 rounded-full flex items-center justify-center">
                            <Eye className="h-8 w-8 text-green-400" />
                          </div>
                          <div className="text-lg font-semibold text-white/80">
                            Preview not available for{" "}
                            {getLanguageFromFilename(activeFile)} files
                          </div>
                          <div className="text-sm text-white/60">
                            Use the code editor to view the content
                          </div>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </div>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
