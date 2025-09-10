import { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Copy, Download, Maximize2, FileCode, File, Database } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface CodeDisplayProps {
  generatedCode: Record<string, string>;
  activeFile: string;
  onFileChange: (filename: string) => void;
}

const fileIcons = {
  '.js': FileCode,
  '.ts': FileCode,
  '.tsx': FileCode,
  '.jsx': FileCode,
  '.py': FileCode,
  '.go': FileCode,
  '.java': FileCode,
  '.sql': Database,
  '.json': File,
  '.html': File,
  '.css': File,
  '.md': File,
  '.dockerfile': File,
  '.yaml': File,
  '.yml': File,
};

export default function CodeDisplay({ generatedCode, activeFile, onFileChange }: CodeDisplayProps) {
  const { toast } = useToast();
  const [isFullscreen, setIsFullscreen] = useState(false);

  const files = Object.keys(generatedCode);
  const activeContent = generatedCode[activeFile] || '';

  const getFileIcon = (filename: string) => {
    const extension = '.' + filename.split('.').pop()?.toLowerCase();
    const IconComponent = fileIcons[extension as keyof typeof fileIcons] || File;
    return <IconComponent className="h-4 w-4" />;
  };

  const getLanguageFromFilename = (filename: string) => {
    const extension = filename.split('.').pop()?.toLowerCase();
    const languageMap: Record<string, string> = {
      'js': 'javascript',
      'ts': 'typescript',
      'tsx': 'typescript',
      'jsx': 'javascript',
      'py': 'python',
      'go': 'go',
      'java': 'java',
      'sql': 'sql',
      'json': 'json',
      'html': 'html',
      'css': 'css',
      'md': 'markdown',
    };
    return languageMap[extension || ''] || 'text';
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
    
    const blob = new Blob([activeContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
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
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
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
    <Card className={`h-full flex flex-col ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}>
      <CardHeader className="border-b border-border">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold flex items-center">
            <FileCode className="text-secondary mr-2 h-5 w-5" />
            Generated Code
          </h2>
          <div className="flex items-center space-x-2">
            <Button
              data-testid="button-copy"
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              disabled={!activeContent}
              title="Copy to clipboard"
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
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 p-0 flex flex-col overflow-hidden">
        {/* File Tabs */}
        {files.length > 0 && (
          <div className="flex space-x-2 p-4 pb-0 overflow-x-auto border-b border-border">
            {files.map((filename) => (
              <Button
                key={filename}
                data-testid={`tab-${filename}`}
                variant={activeFile === filename ? "default" : "ghost"}
                size="sm"
                onClick={() => onFileChange(filename)}
                className={`flex-shrink-0 text-sm font-medium ${
                  activeFile === filename 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-muted text-muted-foreground hover:bg-muted/70'
                }`}
              >
                {getFileIcon(filename)}
                <span className="ml-1">{filename}</span>
              </Button>
            ))}
          </div>
        )}
        
        {/* Code Block */}
        <div className="flex-1 overflow-hidden">
          {files.length === 0 ? (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <FileCode className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">No code generated yet</p>
                <p className="text-sm">Start code generation to see results here</p>
              </div>
            </div>
          ) : (
            <>
              {/* File Header */}
              <div className="bg-muted px-4 py-2 text-sm text-muted-foreground border-b border-border flex items-center justify-between">
                <span data-testid="text-filename">{activeFile}</span>
                <Badge variant="outline" className="text-xs">
                  {getLanguageFromFilename(activeFile)}
                </Badge>
              </div>
              
              {/* Code Content */}
              <ScrollArea className="h-full">
                <pre className="p-4 text-sm font-mono leading-relaxed overflow-x-auto">
                  <code 
                    data-testid="code-content"
                    className={`language-${getLanguageFromFilename(activeFile)}`}
                  >
                    {activeContent || '// File is empty or still being generated...'}
                  </code>
                </pre>
              </ScrollArea>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
