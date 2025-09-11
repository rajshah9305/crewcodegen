import { Routes, Route } from "react-router-dom";
import { Suspense, lazy, ErrorBoundary } from "react";
import { Loader2 } from "lucide-react";
import NotFound from "@/pages/not-found";

// Lazy load pages for better performance
const Home = lazy(() => import("@/pages/home"));

// Loading component
function LoadingSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="text-center">
        <Loader2 className="h-12 w-12 animate-spin text-purple-400 mx-auto mb-4" />
        <p className="text-white/70">Loading CrewCodeGen Live...</p>
      </div>
    </div>
  );
}

// Error boundary component
function ErrorFallback({
  error,
  resetErrorBoundary,
}: {
  error: Error;
  resetErrorBoundary: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="text-center max-w-lg mx-4">
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6">
          <h2 className="text-xl font-semibold text-red-400 mb-4">
            Something went wrong
          </h2>
          <p className="text-red-300/80 mb-4">
            {error.message || "An unexpected error occurred"}
          </p>
          <button
            onClick={resetErrorBoundary}
            className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-300 rounded-lg transition-colors"
          >
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary
      fallbackRender={ErrorFallback}
      onError={(error) => {
        console.error("Application error:", error);
      }}
    >
      <div className="min-h-screen bg-background text-foreground">
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </div>
    </ErrorBoundary>
  );
}
