import { Button } from "@/components/ui/button";

interface NavigationTabsProps {
  currentTab: 'news' | 'meetings' | 'help';
  onTabChange: (tab: 'news' | 'meetings' | 'help') => void;
}

export function NavigationTabs({ currentTab, onTabChange }: NavigationTabsProps) {
  return (
    <div className="terminal-border bg-card p-3 mb-4">
      <div className="flex flex-wrap space-x-2">
        <Button
          onClick={() => onTabChange('news')}
          className={`terminal-button px-4 py-2 border transition-all duration-200 ${
            currentTab === 'news' 
              ? 'border-primary text-primary' 
              : 'border-muted-foreground text-muted-foreground'
          } hover:bg-accent`}
          data-testid="tab-news"
        >
          [NEWS_FEED]
        </Button>
        <Button
          onClick={() => onTabChange('meetings')}
          className={`terminal-button px-4 py-2 border transition-all duration-200 ${
            currentTab === 'meetings' 
              ? 'border-primary text-primary' 
              : 'border-muted-foreground text-muted-foreground'
          } hover:bg-accent`}
          data-testid="tab-meetings"
        >
          [MEETINGS]
        </Button>
        <Button
          onClick={() => onTabChange('help')}
          className={`terminal-button px-4 py-2 border transition-all duration-200 ${
            currentTab === 'help' 
              ? 'border-primary text-primary' 
              : 'border-muted-foreground text-muted-foreground'
          } hover:bg-accent`}
          data-testid="tab-help"
        >
          [HELP_REQUESTS]
        </Button>
      </div>
    </div>
  );
}
