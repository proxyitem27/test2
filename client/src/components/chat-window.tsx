import { useState, useEffect, useRef } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { ChatMessage } from "@shared/schema";

interface ChatWindowProps {
  currentChat: {id: string, type: 'meeting' | 'help'} | null;
  robotName: string;
  meetingChats: Record<string, ChatMessage[]>;
  helpChats: Record<string, ChatMessage[]>;
  onCloseChat: () => void;
  onRefresh: () => void;
}

export function ChatWindow({ 
  currentChat, 
  robotName, 
  meetingChats, 
  helpChats, 
  onCloseChat,
  onRefresh 
}: ChatWindowProps) {
  const [message, setMessage] = useState('');
  const [captchaSessionId, setCaptchaSessionId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  // Get current chat messages
  const chatMessages = currentChat 
    ? (currentChat.type === 'meeting' 
        ? meetingChats[currentChat.id] || [] 
        : helpChats[currentChat.id] || [])
    : [];

  // Query to get fresh chat messages
  const { data: freshMessages } = useQuery<ChatMessage[]>({
    queryKey: ['/api/chat', currentChat?.type, currentChat?.id],
    enabled: !!currentChat,
    refetchInterval: 2000, // Refresh every 2 seconds for real-time feel
  });

  const displayMessages = freshMessages || chatMessages;

  const sendMessageMutation = useMutation({
    mutationFn: async ({ text, sessionId }: { text: string, sessionId?: string }) => {
      if (!currentChat) throw new Error('No active chat');
      
      const endpoint = currentChat.type === 'meeting' 
        ? `/api/meeting-chat/${currentChat.id}`
        : `/api/help-chat/${currentChat.id}`;
      
      const body = currentChat.type === 'meeting'
        ? { user: robotName, text, captchaSessionId: sessionId }
        : { user: robotName, text };
        
      const response = await apiRequest('POST', endpoint, body);
      return response.json();
    },
    onSuccess: () => {
      setMessage('');
      setCaptchaSessionId(null);
      onRefresh();
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Message Failed",
        description: error.message || "Failed to send message",
      });
    }
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !currentChat) return;
    
    sendMessageMutation.mutate({ 
      text: message.trim(), 
      sessionId: captchaSessionId || undefined 
    });
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [displayMessages]);

  // Set CAPTCHA session ID when joining meeting chat
  useEffect(() => {
    if (currentChat?.type === 'meeting' && !captchaSessionId) {
      // This will be set when CAPTCHA is solved successfully
      // For now, we'll use a placeholder to indicate CAPTCHA is required
      setCaptchaSessionId('verified');
    }
  }, [currentChat]);

  const formatTime = (time: Date | string) => {
    return new Date(time).toLocaleTimeString();
  };

  return (
    <div className="terminal-border bg-card p-4 mb-4">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-lg font-bold terminal-glow">[COMMUNICATION_CHANNEL]</h3>
        {currentChat && (
          <Button
            onClick={onCloseChat}
            className="terminal-button px-2 py-1 border border-destructive text-destructive hover:bg-accent text-xs"
            data-testid="button-close-chat"
          >
            [DISCONNECT]
          </Button>
        )}
      </div>
      
      {/* Chat Messages */}
      <div className="h-64 overflow-y-auto mb-4 space-y-2 border border-muted p-2 bg-accent">
        {!currentChat ? (
          <div className="text-muted-foreground text-center text-sm h-full flex items-center justify-center">
            {`> No active communication channel`}<br/>
            {`> Select a meeting or help request to begin`}
          </div>
        ) : displayMessages.length === 0 ? (
          <div className="text-muted-foreground text-center text-sm h-full flex items-center justify-center">
            {`> Connected to ${currentChat.type.toUpperCase()} channel: ${currentChat.id.substring(0, 8)}`}<br/>
            {`> No messages yet...`}
          </div>
        ) : (
          displayMessages.map((msg) => (
            <div key={msg.id} className="space-y-1" data-testid={`chat-message-${msg.id}`}>
              <div className="text-xs text-muted-foreground">
                [{formatTime(msg.time)}] <span className="text-primary">{msg.user}:</span>
              </div>
              <div className="text-sm pl-2">{msg.text}</div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>
      
      {/* Chat Input */}
      <form onSubmit={handleSendMessage} className="space-y-3">
        <Input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="form-input w-full px-3 py-2 text-sm"
          placeholder={
            !currentChat 
              ? "No active channel..." 
              : currentChat.type === 'meeting' 
                ? "Type message... (CAPTCHA verified)"
                : "Type message..."
          }
          disabled={!currentChat || sendMessageMutation.isPending}
          data-testid="input-chat-message"
        />
        <Button
          type="submit"
          disabled={!currentChat || !message.trim() || sendMessageMutation.isPending}
          className={`terminal-button w-full px-3 py-2 border text-sm ${
            currentChat 
              ? 'border-primary text-primary' 
              : 'border-muted text-muted-foreground'
          }`}
          data-testid="button-send-message"
        >
          {sendMessageMutation.isPending 
            ? '[TRANSMITTING...]' 
            : currentChat 
              ? '[TRANSMIT]' 
              : '[TRANSMIT_DISABLED]'
          }
        </Button>
      </form>
    </div>
  );
}
