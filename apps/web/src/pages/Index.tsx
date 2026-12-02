import { useState, useCallback, useRef } from "react";
import { ThrowbackData } from "@/types/vatsim";
import { CIDInput } from "@/components/throwback/CIDInput";
import { ThrowbackViewer } from "@/components/throwback/ThrowbackViewer";
import { LoadingScreen } from "@/components/throwback/LoadingScreen";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { soundManager } from "@/lib/sounds";

interface QueueStatus {
  position: number;
  total: number;
  estimatedTime?: number;
}

const Index = () => {
  const [data, setData] = useState<ThrowbackData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState<"created" | "queued" | "fetching" | "building">("queued");
  const [batchProgress, setBatchProgress] = useState<number>(0);
  const [queueStatus, setQueueStatus] = useState<QueueStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchQueueStatus = async (cid: string): Promise<QueueStatus | null> => {
    try {
      const response = await fetch("https://vathrowback.ferrlab.com/api/throwback/queue");
      if (response.ok) {
        const queueData = await response.json();
        // Find position in queue
        const position = queueData.findIndex?.((item: { cid: string }) => item.cid === cid) + 1;
        if (position > 0) {
          return {
            position,
            total: queueData.length,
            estimatedTime: position * 30, // Estimate 30 seconds per item
          };
        }
      }
    } catch (e) {
      console.log("Could not fetch queue status");
    }
    return null;
  };

  const pollForCompletion = async (cid: string, signal: AbortSignal): Promise<ThrowbackData> => {
    const maxAttempts = 120; // 10 minutes max
    let attempts = 0;

    while (attempts < maxAttempts) {
      if (signal.aborted) {
        throw new Error("Request cancelled");
      }

      await new Promise((resolve) => setTimeout(resolve, 5000)); // Poll every 5 seconds
      attempts++;

      try {
        const response = await fetch(`https://vathrowback.ferrlab.com/api/throwback/${cid}`, { signal });

        if (response.ok) {
          const result = await response.json();

          if (result.status === "done") {
            return result;
          }

          // Update loading status based on API response
          if (result.status === "fetching" || result.status === "building") {
            setLoadingStatus(result.status);
            if (result.batch_progress !== undefined) {
              setBatchProgress(result.batch_progress);
            }
          } else if (result.status === "created" || result.status === "queued") {
            setLoadingStatus(result.status);
            // Fetch queue status for created/queued
            const queue = await fetchQueueStatus(cid);
            if (queue) {
              setQueueStatus(queue);
            }
          }
        }
      } catch (e) {
        if (signal.aborted) throw e;
        console.log("Polling error, retrying...");
      }
    }

    throw new Error("Timeout waiting for data to be ready");
  };

  const fetchThrowback = useCallback(async (cid: string) => {
    // Cancel any existing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    setIsLoading(true);
    setLoadingStatus("created");
    setBatchProgress(0);
    setQueueStatus(null);
    setError(null);

    try {
      // First, try to GET the existing throwback
      const response = await fetch(`https://vathrowback.ferrlab.com/api/throwback/${cid}`, { signal });

      if (response.ok) {
        const result = await response.json();

        if (result.status === "done") {
          soundManager.playSuccess();
          setData(result);
          return;
        }

        // Data exists but is still processing - update status from API
        if (result.status === "fetching" || result.status === "building") {
          setLoadingStatus(result.status);
          if (result.batch_progress !== undefined) {
            setBatchProgress(result.batch_progress);
          }
        } else if (result.status === "created" || result.status === "queued") {
          setLoadingStatus(result.status);
        }
        
        const completedData = await pollForCompletion(cid, signal);
        soundManager.playSuccess();
        setData(completedData);
        return;
      }

      if (response.status === 404) {
        // Throwback doesn't exist, create it
        setLoadingStatus("queued");

        const createResponse = await fetch(`https://vathrowback.ferrlab.com/api/throwback/${cid}`, {
          method: "POST",
          signal,
        });

        if (!createResponse.ok) {
          throw new Error("Failed to create throwback. Please try again.");
        }

        // Now poll for completion
        setLoadingStatus("building");
        const completedData = await pollForCompletion(cid, signal);
        soundManager.playSuccess();
        setData(completedData);
        return;
      }

      throw new Error("Failed to fetch data. Please try again.");
    } catch (err) {
      if (signal.aborted) return;
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
    } finally {
      if (!signal.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  const handleReset = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setData(null);
    setError(null);
    setIsLoading(false);
    setQueueStatus(null);
  };

  if (data) {
    return (
      <div className="relative">
        {/* Reset button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={handleReset}
          className="fixed top-4 left-4 z-50 gap-2 bg-card/80 backdrop-blur-xs border border-border/50 hover:bg-card"
        >
          <ArrowLeft className="w-4 h-4" />
          New Search
        </Button>

        <ThrowbackViewer data={data} />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="relative">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleReset}
          className="fixed top-4 left-4 z-50 gap-2 bg-card/80 backdrop-blur-xs border border-border/50 hover:bg-card"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
        <LoadingScreen status={loadingStatus} batchProgress={batchProgress} queueStatus={queueStatus} />
      </div>
    );
  }

  return <CIDInput onSubmit={fetchThrowback} isLoading={isLoading} error={error} />;
};

export default Index;
