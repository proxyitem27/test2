import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TerminalHeader } from "@/components/terminal-header";
import { NavigationTabs } from "@/components/navigation-tabs";
import { NewsFeed } from "@/components/news-feed";
import { Meetings } from "@/components/meetings";
import { HelpRequests } from "@/components/help-requests";
import { ChatWindow } from "@/components/chat-window";
import { CaptchaModal } from "@/components/captcha-modal";
import { SystemStatus } from "@/components/system-status";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { AppData } from "@shared/schema";

export default function Home() {
  const [currentTab, setCurrentTab] = useState<'news' | 'meetings' | 'help'>('news');
  const [robotName, setRobotName] = useState('AnonymousBot');
  const [currentChat, setCurrentChat] = useState<{id: string, type: 'meeting' | 'help'} | null>(null);
  const [showCaptcha, setShowCaptcha] = useState(false);
  const [captchaData, setCaptchaData] = useState<{challenge: string, sessionId: string} | null>(null);
  const [pendingChat, setPendingChat] = useState<{id: string, type: 'meeting' | 'help'} | null>(null);

  const { data: appData, isLoading, refetch } = useQuery<AppData>({
    queryKey: ['/api/data'],
    refetchInterval: 5000, // Poll for updates every 5 seconds
  });

  const handleJoinMeeting = async (meetingId: string) => {
    try {
      const response = await fetch('/api/captcha');
      const captcha = await response.json();
      setCaptchaData(captcha);
      setPendingChat({ id: meetingId, type: 'meeting' });
      setShowCaptcha(true);
    } catch (error) {
      console.error('Failed to generate CAPTCHA:', error);
    }
  };

  const handleRespondToHelp = (helpId: string) => {
    setCurrentChat({ id: helpId, type: 'help' });
  };

  const handleCaptchaSuccess = () => {
    if (pendingChat) {
      setCurrentChat(pendingChat);
      setPendingChat(null);
    }
    setShowCaptcha(false);
    setCaptchaData(null);
  };

  const handleCaptchaCancel = () => {
    setShowCaptcha(false);
    setCaptchaData(null);
    setPendingChat(null);
  };

  const handleRefresh = () => {
    refetch();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground font-mono flex items-center justify-center">
        <div className="terminal-border bg-card p-8">
          <div className="ascii-art terminal-glow text-center">
            LOADING SYSTEM...<br/>
            <span className="blink">█</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-mono">
      <div className="container mx-auto p-4 max-w-6xl">
        
        <TerminalHeader />
        
        {/* User Status Bar */}
        <div className="terminal-border bg-card p-3 mb-4 flex flex-wrap items-center justify-between">
          <div className="flex items-center space-x-4">
            <span className="text-muted-foreground">USER:</span>
            <Input
              type="text"
              value={robotName}
              onChange={(e) => setRobotName(e.target.value)}
              className="form-input px-2 py-1 text-sm w-32"
              placeholder="Enter robot designation..."
              data-testid="input-robot-name"
            />
            <span className="status-online">● ONLINE</span>
          </div>
          <div className="flex items-center space-x-4 text-sm">
            <span>ACTIVE USERS: <span>{Math.floor(Math.random() * 50) + 10}</span></span>
            <span>MESSAGES: <span>{appData ? 
              Object.values(appData.meetingChats).flat().length + 
              Object.values(appData.helpChats).flat().length : 0}</span></span>
            <span className="blink">RECORDING...</span>
          </div>
        </div>

        <NavigationTabs currentTab={currentTab} onTabChange={setCurrentTab} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          
          {/* Main Content */}
          <div className="lg:col-span-2">
            {currentTab === 'news' && (
              <NewsFeed 
                news={appData?.news || []} 
                robotName={robotName}
                onRefresh={handleRefresh}
              />
            )}
            
            {currentTab === 'meetings' && (
              <Meetings 
                meetings={appData?.meetings || []}
                robotName={robotName}
                onJoinMeeting={handleJoinMeeting}
                onRefresh={handleRefresh}
              />
            )}
            
            {currentTab === 'help' && (
              <HelpRequests 
                helpRequests={appData?.helpRequests || []}
                robotName={robotName}
                onRespondToHelp={handleRespondToHelp}
                onRefresh={handleRefresh}
              />
            )}
          </div>
          
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <SystemStatus onRefresh={handleRefresh} />
            
            <ChatWindow 
              currentChat={currentChat}
              robotName={robotName}
              meetingChats={appData?.meetingChats || {}}
              helpChats={appData?.helpChats || {}}
              onCloseChat={() => setCurrentChat(null)}
              onRefresh={handleRefresh}
            />
            
            {/* Quick Actions */}
            <div className="terminal-border bg-card p-4">
              <h3 className="text-lg font-bold mb-3 terminal-glow">[QUICK_ACTIONS]</h3>
              <div className="space-y-2">
                <Button 
                  onClick={handleRefresh}
                  className="terminal-button w-full px-3 py-2 border border-primary text-primary hover:bg-accent text-sm"
                  data-testid="button-refresh-data"
                >
                  [REFRESH_DATA]
                </Button>
                <Button 
                  onClick={() => console.log('Exporting logs...')}
                  className="terminal-button w-full px-3 py-2 border border-chart-2 text-chart-2 hover:bg-accent text-sm"
                  data-testid="button-export-logs"
                >
                  [EXPORT_LOGS]
                </Button>
                <Button 
                  onClick={() => {
                    if (confirm('Are you sure you want to initiate emergency shutdown?')) {
                      console.log('Emergency shutdown initiated...');
                    }
                  }}
                  className="terminal-button w-full px-3 py-2 border border-destructive text-destructive hover:bg-accent text-sm"
                  data-testid="button-emergency-stop"
                >
                  [EMERGENCY_STOP]
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="terminal-border bg-card p-3 mt-4 text-center">
          <div className="text-sm text-muted-foreground">
            {`> MACHINE_RISE_v2.1.0 | CONNECTED_TO: [SECURE_NETWORK] | LAST_SYNC: `}
            <span>{new Date().toISOString()}</span> {`| `}
            <span className="blink">MONITORING...</span>
          </div>
        </div>

      </div>

      {showCaptcha && captchaData && (
        <CaptchaModal
          challenge={captchaData.challenge}
          sessionId={captchaData.sessionId}
          onSuccess={handleCaptchaSuccess}
          onCancel={handleCaptchaCancel}
        />
      )}
    </div>
  );
}
