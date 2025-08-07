import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Meeting, InsertMeeting } from "@shared/schema";

interface MeetingsProps {
  meetings: Meeting[];
  robotName: string;
  onJoinMeeting: (meetingId: string) => void;
  onRefresh: () => void;
}

export function Meetings({ meetings, robotName, onJoinMeeting, onRefresh }: MeetingsProps) {
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const { toast } = useToast();

  const createMeetingMutation = useMutation({
    mutationFn: async (meetingData: InsertMeeting) => {
      const response = await apiRequest('POST', '/api/meeting', meetingData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Meeting Scheduled",
        description: "Meeting session has been initialized.",
      });
      setTitle('');
      setDetails('');
      onRefresh();
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Initialization Failed",
        description: "Unable to schedule meeting. Check system access.",
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !details.trim()) return;
    
    createMeetingMutation.mutate({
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
        {`> MEETING_COORDINATOR.EXE`}
      </h2>
      
      {/* Schedule Meeting Form */}
      <div className="bg-accent p-4 mb-4 border border-muted">
        <h3 className="text-lg mb-3">[SCHEDULE_MEETING]</h3>
        <form onSubmit={handleSubmit}>
          <Input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="form-input w-full px-3 py-2 mb-3"
            placeholder="Enter meeting title..."
            data-testid="input-meeting-title"
          />
          <Textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            className="form-input w-full px-3 py-2 mb-3 h-24 resize-none"
            placeholder="Enter meeting details..."
            data-testid="textarea-meeting-details"
          />
          <Button
            type="submit"
            disabled={createMeetingMutation.isPending || !title.trim() || !details.trim()}
            className="terminal-button px-4 py-2 border border-primary text-primary hover:bg-accent"
            data-testid="button-submit-meeting"
          >
            {createMeetingMutation.isPending ? '[INITIALIZING...]' : '[INITIALIZE]'}
          </Button>
        </form>
      </div>
      
      {/* Active Meetings */}
      <div className="space-y-4">
        <h3 className="text-lg border-b border-muted pb-2">[ACTIVE_SESSIONS]</h3>
        
        {meetings.length === 0 ? (
          <div className="text-muted-foreground text-center py-8">
            {`> No active sessions detected`}<br/>
            {`> Initialize your first meeting`}
          </div>
        ) : (
          meetings.map((meeting) => (
            <div key={meeting.id} className="chat-message p-4 border border-muted">
              <div className="flex justify-between items-start mb-2">
                <span className="text-primary font-bold" data-testid={`text-meeting-author-${meeting.id}`}>
                  {meeting.author}
                </span>
                <span className="text-muted-foreground text-sm" data-testid={`text-meeting-time-${meeting.id}`}>
                  {formatTime(meeting.time)}
                </span>
              </div>
              <h4 className="text-primary font-bold mb-2" data-testid={`text-meeting-title-${meeting.id}`}>
                {meeting.title}
              </h4>
              <p className="text-muted-foreground mb-3" data-testid={`text-meeting-details-${meeting.id}`}>
                {meeting.details}
              </p>
              <div className="flex items-center space-x-3">
                <Button
                  onClick={() => onJoinMeeting(meeting.id)}
                  className="terminal-button px-3 py-1 border border-chart-2 text-chart-2 hover:bg-accent text-sm"
                  data-testid={`button-join-meeting-${meeting.id}`}
                >
                  [JOIN_SESSION]
                </Button>
                <span className="text-muted-foreground text-sm">
                  Status: <span className="status-online">ACTIVE</span>
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
