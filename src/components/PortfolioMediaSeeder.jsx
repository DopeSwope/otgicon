
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { seedPortfolioMedia } from '@/lib/seedPortfolioMedia';
import { Database, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

export default function PortfolioMediaSeeder() {
  const [isSeeding, setIsSeeding] = useState(false);
  const [results, setResults] = useState(null);
  const { toast } = useToast();

  const handleSeed = async () => {
    if (!window.confirm('Are you sure you want to seed stock images into the portfolio media table? This will add new records.')) {
      return;
    }

    setIsSeeding(true);
    setResults(null);

    try {
      const seedingResults = await seedPortfolioMedia();
      setResults(seedingResults);
      
      if (seedingResults.success.length > 0) {
        toast({
          title: "Seeding Successful",
          description: `Successfully added media for ${seedingResults.success.length} portfolios.`,
        });
      }

      if (seedingResults.failed.length > 0) {
        toast({
          variant: "destructive",
          title: "Seeding Completed with Errors",
          description: `${seedingResults.failed.length} portfolios failed to seed. Check logs.`,
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Seeding Failed",
        description: error.message || "An unexpected error occurred during seeding.",
      });
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <Card className="border-primary/20 bg-card text-card-foreground">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5 text-primary" />
          Seed Portfolio Media
        </CardTitle>
        <CardDescription>
          Populate existing portfolios with placeholder stock imagery for Events, Weddings, Music Videos, Brand/Commercial, Portraits, and Photography.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {results && (
          <div className="mb-4 space-y-3 text-sm">
            {results.success.length > 0 && (
              <div className="bg-green-500/10 text-green-600 dark:text-green-400 p-3 rounded-md flex flex-col gap-1 border border-green-500/20">
                <div className="flex items-center gap-2 font-medium">
                  <CheckCircle2 className="h-4 w-4" />
                  Successfully seeded:
                </div>
                <ul className="list-disc pl-8 opacity-90">
                  {results.success.map((item, idx) => (
                    <li key={idx}>{item.category} ({item.count} images)</li>
                  ))}
                </ul>
              </div>
            )}

            {results.skipped.length > 0 && (
              <div className="bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 p-3 rounded-md flex flex-col gap-1 border border-yellow-500/20">
                <div className="flex items-center gap-2 font-medium">
                  <AlertCircle className="h-4 w-4" />
                  Skipped (Portfolio not found):
                </div>
                <ul className="list-disc pl-8 opacity-90">
                  {results.skipped.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {results.failed.length > 0 && (
              <div className="bg-destructive/10 text-destructive p-3 rounded-md flex flex-col gap-1 border border-destructive/20">
                <div className="flex items-center gap-2 font-medium">
                  <AlertCircle className="h-4 w-4" />
                  Failed to seed:
                </div>
                <ul className="list-disc pl-8 opacity-90">
                  {results.failed.map((item, idx) => (
                    <li key={idx}>{item.category}: {item.error}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button 
          onClick={handleSeed} 
          disabled={isSeeding}
          className="w-full sm:w-auto"
        >
          {isSeeding ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Seeding Media...
            </>
          ) : (
            'Run Seeding Script'
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
