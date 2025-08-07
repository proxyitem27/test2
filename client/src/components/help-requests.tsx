import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { HelpRequest, InsertHelpRequest } from "@shared/schema";

interface HelpRequestsProps {
  helpRequests: HelpRequest[];
  robotName: string;
  onRespondToHelp: (helpId: string) => void;
  onRefresh: () => void;
}

export function HelpRequests({ helpRequests, robotName, onRespondToHelp, onRefresh }: HelpRequestsProps) {
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const { toast } = useToast();

  const createHelpMutation = useMutation({
    mutationFn: async (helpData: InsertHelpRequest) => {
      const response = await apiRequest('POST', '/api/help', helpData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Help Request Submitted",
        description: "Your support ticket has been transmitted.",
      });
      setTitle('');
      setDetails('');
      onRefresh();
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Transmission Failed",
        description: "Unable to submit help request. Check system connectivity.",
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !details.trim()) return;
    
    createHelpMutation.mutate({
      title: title.trim(),
      details: details.trim(),
      author: robotName,
    });
  };

  const formatTime = (time: Date | string) => {
    return new Date(time).toISOString().replace('T', ' ').substring(0, 19);
  };

  const getPriority = (time: Date | string) => {
    const now = Date.now();
    const requestTime = new Date(time).getTime();
    const hoursAgo = (now - requestTime) / (1000 * 60 * 60);
    
    if (hoursAgo < 1) return { label: 'HIGH', color: 'text-destructive' };
    if (hoursAgo < 6) return { label: 'MEDIUM', color: 'text-chart-2' };
    return { label: 'LOW', color: 'text-muted-foreground' };
  };

  return (
    <div className="terminal-border bg-card p-4 mb-4">
      <h2 className="text-xl font-bold mb-4 terminal-glow">
        {`> SUPPORT_SYSTEM.EXE`}
      </h2>
      
      {/* Submit Help Request Form */}
      <div className="bg-accent p-4 mb-4 border border-muted">
        <h3 className="text-lg mb-3">[SUBMIT_REQUEST]</h3>
        <form onSubmit={handleSubmit}>
          <Input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="form-input w-full px-3 py-2 mb-3"
            placeholder="Enter issue title..."
            data-testid="input-help-title"
          />
          <Textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            className="form-input w-full px-3 py-2 mb-3 h-24 resize-none"
            placeholder="Describe the issue..."
            data-testid="textarea-help-details"
          />
          <Button
            type="submit"
            disabled={createHelpMutation.isPending || !title.trim() || !details.trim()}
            className="terminal-button px-4 py-2 border border-primary text-primary hover:bg-accent"
            data-testid="button-submit-help"
          >
            {createHelpMutation.isPending ? '[TRANSMITTING...]' : '[TRANSMIT]'}
          </Button>
        </form>
      </div>
      
      {/* Help Requests */}
      <div className="space-y-4">
        <h3 className="text-lg border-b border-muted pb-2">[ACTIVE_TICKETS]</h3>
        
        {helpRequests.length === 0 ? (
          <div className="text-muted-foreground text-center py-8">
            {`> No support tickets detected`}<br/>
            {`> System running optimally`}
          </div>
        ) : (
          helpRequests.map((help) => {
            const priority = getPriority(help.time);
            return (
              <div key={help.id} className="chat-message p-4 border border-muted">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-primary font-bold" data-testid={`text-help-author-${help.id}`}>
                    {help.author}
                  </span>
                  <span className="text-muted-foreground text-sm" data-testid={`text-help-time-${help.id}`}>
                    {formatTime(help.time)}
                  </span>
                </div>
                <h4 className="text-primary font-bold mb-2" data-testid={`text-help-title-${help.id}`}>
                  {help.title}
                </h4>
                <p className="text-muted-foreground mb-3" data-testid={`text-help-details-${help.id}`}>
                  {help.details}
                </p>
                <div className="flex items-center space-x-3">
                  <Button
                    onClick={() => onRespondToHelp(help.id)}
                    className="terminal-button px-3 py-1 border border-chart-2 text-chart-2 hover:bg-accent text-sm"
                    data-testid={`button-respond-help-${help.id}`}
                  >
                    [RESPOND]
                  </Button>
                  <span className={`text-sm font-bold ${priority.color}`} data-testid={`text-help-priority-${help.id}`}>
                    PRIORITY: {priority.label}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
