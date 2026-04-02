
import React, { useState } from 'react';
import { cleanupDuplicatePortfolios } from '@/lib/cleanupPortfolios';
import { verifyPortfolioData } from '@/lib/verifyPortfolios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, CheckCircle, RefreshCw, Trash2 } from 'lucide-react';

export default function PortfolioCleanupUtility() {
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState([]);

  const addLog = (type, message, data = null) => {
    setLogs(prev => [...prev, { time: new Date().toISOString(), type, message, data }]);
  };

  const handleCleanup = async () => {
    setLoading(true);
    addLog('info', 'Starting cleanup process...');
    try {
      const result = await cleanupDuplicatePortfolios();
      addLog('success', `Cleanup successful. Removed ${result.duplicatesRemoved} duplicates.`, result);
    } catch (err) {
      addLog('error', `Cleanup failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    setLoading(true);
    addLog('info', 'Starting verification process...');
    try {
      const result = await verifyPortfolioData();
      addLog('success', 'Verification complete.', result);
    } catch (err) {
      addLog('error', `Verification failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const clearLogs = () => setLogs([]);

  if (!import.meta.env.DEV) {
    return <div className="p-8 text-center">This utility is only available in development mode.</div>;
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Portfolio Database Utility</CardTitle>
          <CardDescription>Identify and clean up duplicate portfolio slugs to fix coercion errors.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-8">
            <Button onClick={handleVerify} disabled={loading} variant="secondary">
              <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Verify Data
            </Button>
            <Button onClick={handleCleanup} disabled={loading} variant="destructive">
              <Trash2 className="mr-2 h-4 w-4" />
              Run Cleanup
            </Button>
            <Button onClick={clearLogs} disabled={loading || logs.length === 0} variant="outline">
              Clear Logs
            </Button>
          </div>

          <div className="bg-muted rounded-lg p-4 font-mono text-sm h-[500px] overflow-y-auto space-y-2">
            {logs.length === 0 ? (
              <div className="text-muted-foreground italic">No logs yet. Run a process to see output.</div>
            ) : (
              logs.map((log, i) => (
                <div key={i} className={`p-2 rounded border ${
                  log.type === 'error' ? 'bg-destructive/10 border-destructive text-destructive' :
                  log.type === 'success' ? 'bg-primary/10 border-primary text-primary' :
                  'bg-background border-border text-foreground'
                }`}>
                  <div className="flex items-center gap-2 font-bold mb-1">
                    {log.type === 'error' && <AlertCircle className="h-4 w-4" />}
                    {log.type === 'success' && <CheckCircle className="h-4 w-4" />}
                    <span className="opacity-50 text-xs">[{new Date(log.time).toLocaleTimeString()}]</span>
                    {log.message}
                  </div>
                  {log.data && (
                    <pre className="mt-2 text-xs overflow-x-auto p-2 bg-black/5 dark:bg-white/5 rounded">
                      {JSON.stringify(log.data, null, 2)}
                    </pre>
                  )}
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
