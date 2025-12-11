import { useState } from 'react';
import { ThrowbackData } from '@/types/vatsim';
import { CIDInput } from '@/components/throwback/CIDInput';
import { ThrowbackViewer } from '@/components/throwback/ThrowbackViewer';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

const Index = () => {
  const [data, setData] = useState<ThrowbackData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchThrowback = async (cid: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`https://vathrowback.ferrlab.com/api/throwback/${cid}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('No data found for this CID. Make sure you entered it correctly.');
        }
        throw new Error('Failed to fetch data. Please try again.');
      }

      const result = await response.json();
      
      // Check if data is still building
      if (result.status === 'building') {
        throw new Error('Your data is still being processed. Please try again in a few minutes.');
      }

      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setData(null);
    setError(null);
  };

  if (data) {
    return (
      <div className="relative">
        {/* Reset button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={handleReset}
          className="fixed top-4 left-4 z-50 gap-2 bg-card/80 backdrop-blur-sm border border-border/50 hover:bg-card"
        >
          <ArrowLeft className="w-4 h-4" />
          New Search
        </Button>
        
        <ThrowbackViewer data={data} />
      </div>
    );
  }

  return <CIDInput onSubmit={fetchThrowback} isLoading={isLoading} error={error} />;
};

export default Index;
