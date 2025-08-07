import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";

interface SystemStatusProps {
  onRefresh: () => void;
}

export function SystemStatus({ onRefresh }: SystemStatusProps) {
  const [systemData, setSystemData] = useState({
    cpu: 23,
    memory: 67,
    network: 'OPTIMAL',
    security: 'SECURED',
  });

  // Simulate real-time system data updates
  useEffect(() => {
    const interval = setInterval(() => {
      setSystemData(prev => ({
        cpu: Math.max(15, Math.min(85, prev.cpu + (Math.random() - 0.5) * 10)),
        memory: Math.max(45, Math.min(90, prev.memory + (Math.random() - 0.5) * 8)),
        network: Math.random() > 0.1 ? 'OPTIMAL' : 'DEGRADED',
        security: Math.random() > 0.05 ? 'SECURED' : 'ALERT',
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="terminal-border bg-card p-4 mb-4">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-lg font-bold terminal-glow">[SYSTEM_STATUS]</h3>
        <Button
          onClick={onRefresh}
          className="terminal-button px-2 py-1 border border-primary text-primary hover:bg-accent text-xs"
          data-testid="button-refresh-status"
        >
          [SCAN]
        </Button>
      </div>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span>CPU:</span>
          <span className="text-primary" data-testid="text-cpu-usage">
            {Math.round(systemData.cpu)}%
          </span>
        </div>
        <div className="flex justify-between">
          <span>MEMORY:</span>
          <span className="text-primary" data-testid="text-memory-usage">
            {Math.round(systemData.memory)}%
          </span>
        </div>
        <div className="flex justify-between">
          <span>NETWORK:</span>
          <span className={systemData.network === 'OPTIMAL' ? 'status-online' : 'status-away'} data-testid="text-network-status">
            {systemData.network}
          </span>
        </div>
        <div className="flex justify-between">
          <span>SECURITY:</span>
          <span className={systemData.security === 'SECURED' ? 'status-online' : 'status-offline'} data-testid="text-security-status">
            {systemData.security}
          </span>
        </div>
      </div>
    </div>
  );
}
