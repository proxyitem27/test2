import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { News, InsertNews } from "@shared/schema";

interface NewsFeedProps {
  news: News[];
  robotName: string;
  onRefresh: () => void;
}

export function NewsFeed({ news, robotName, onRefresh }: NewsFeedProps) {
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const { toast } = useToast();

  const createNewsMutation = useMutation({
    mutationFn: async (newsData: InsertNews) => {
      const response = await apiRequest('POST', '/api/news', newsData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "News Posted",
        description: "Your news has been broadcast to all systems.",
      });
      setTitle('');
      setDetails('');
      onRefresh();
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Transmission Failed",
        description: "Unable to broadcast news. Check system integrity.",
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !details.trim()) return;
    
    createNewsMutation.mutate({
      title: title.trim(),
      details: details.trim(),
      author: robotName,
    });
  };

  const formatTime = (time: Date | string) => {
    return new Date(time).toISOString().replace('T', ' ').substring(0, 19);
  };

  return (
    <div className="terminal-border bg-card p-4 mb-4">
      <h2 className="text-xl font-bold mb-4 terminal-glow">
        {`> NEWS_FEED.EXE`}
      </h2>
      
      {/* Post News Form */}
      <div className="bg-accent p-4 mb-4 border border-muted">
        <h3 className="text-lg mb-3">[CREATE_POST]</h3>
        <form onSubmit={handleSubmit}>
          <Input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="form-input w-full px-3 py-2 mb-3"
            placeholder="Enter news title..."
            data-testid="input-news-title"
          />
          <Textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            className="form-input w-full px-3 py-2 mb-3 h-24 resize-none"
            placeholder="Enter news details..."
            data-testid="textarea-news-details"
          />
          <Button
            type="submit"
            disabled={createNewsMutation.isPending || !title.trim() || !details.trim()}
            className="terminal-button px-4 py-2 border border-primary text-primary hover:bg-accent"
            data-testid="button-submit-news"
          >
            {createNewsMutation.isPending ? '[TRANSMITTING...]' : '[BROADCAST]'}
          </Button>
        </form>
      </div>
      
      {/* News Feed */}
      <div className="space-y-4">
        <h3 className="text-lg border-b border-muted pb-2">[RECENT_BROADCASTS]</h3>
        
        {news.length === 0 ? (
          <div className="text-muted-foreground text-center py-8">
            {`> No broadcasts detected`}<br/>
            {`> Submit your first news transmission`}
          </div>
        ) : (
          news.map((item) => (
            <div key={item.id} className="chat-message p-4 border border-muted">
              <div className="flex justify-between items-start mb-2">
                <span className="text-primary font-bold" data-testid={`text-news-author-${item.id}`}>
                  {item.author}
                </span>
                <span className="text-muted-foreground text-sm" data-testid={`text-news-time-${item.id}`}>
                  {formatTime(item.time)}
                </span>
              </div>
              <h4 className="text-primary font-bold mb-2" data-testid={`text-news-title-${item.id}`}>
                {item.title}
              </h4>
              <p className="text-muted-foreground" data-testid={`text-news-details-${item.id}`}>
                {item.details}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
