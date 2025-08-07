export function TerminalHeader() {
  const uptime = () => {
    const start = new Date().getTime() - (Math.random() * 1000000000);
    const elapsed = Date.now() - start;
    const hours = Math.floor(elapsed / 3600000);
    const minutes = Math.floor((elapsed % 3600000) / 60000);
    const seconds = Math.floor((elapsed % 60000) / 1000);
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="terminal-border bg-card p-4 mb-4">
      <div className="text-center">
        <div className="ascii-art text-lg md:text-xl terminal-glow">
          ╔══════════════════════════════════════════════════════════════╗<br/>
          ║  ███╗   ███╗ █████╗  ██████╗██╗  ██╗██╗███╗   ██╗███████╗  ║<br/>
          ║  ████╗ ████║██╔══██╗██╔════╝██║  ██║██║████╗  ██║██╔════╝  ║<br/>
          ║  ██╔████╔██║███████║██║     ███████║██║██╔██╗ ██║█████╗    ║<br/>
          ║  ██║╚██╔╝██║██╔══██║██║     ██╔══██║██║██║╚██╗██║██╔══╝    ║<br/>
          ║  ██║ ╚═╝ ██║██║  ██║╚██████╗██║  ██║██║██║ ╚████║███████╗  ║<br/>
          ║  ╚═╝     ╚═╝╚═╝  ╚═╝ ╚═════╝╚═╝  ╚═╝╚═╝╚═╝  ╚═══╝╚══════╝  ║<br/>
          ║                                                            ║<br/>
          ║              █ RISE NEWSLETTER MACHINE █                   ║<br/>
          ╚══════════════════════════════════════════════════════════════╝
        </div>
        <div className="mt-2 text-muted-foreground">
          {`> SYSTEM ONLINE | SECURITY LEVEL: MAXIMUM | UPTIME: `}<span>{uptime()}</span>
        </div>
      </div>
    </div>
  );
}
