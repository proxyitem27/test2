import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface CaptchaModalProps {
  challenge: string;
  sessionId: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export function CaptchaModal({ challenge, sessionId, onSuccess, onCancel }: CaptchaModalProps) {
  const [answer, setAnswer] = useState('');
  const { toast } = useToast();

  const verifyCaptchaMutation = useMutation({
    mutationFn: async (userAnswer: string) => {
      const response = await apiRequest('POST', '/api/verify-captcha', {
        sessionId,
        userAnswer,
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.ok) {
        toast({
          title: "Access Granted",
          description: "CAPTCHA verified successfully.",
        });
        onSuccess();
      } else {
        toast({
          variant: "destructive",
          title: "Verification Failed",
          description: data.message || "Incorrect answer.",
        });
      }
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "System Error",
        description: "Failed to verify CAPTCHA. Try again.",
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim()) return;
    verifyCaptchaMutation.mutate(answer.trim());
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit(e);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50">
      <div className="terminal-border bg-card p-6 max-w-md w-full mx-4">
        <h3 className="text-xl font-bold mb-4 terminal-glow text-center">
          [SECURITY_VERIFICATION]
        </h3>
        <div className="text-center mb-4">
          <div className="ascii-art mb-4">
            ┌─────────────────────────┐<br/>
            │  ACCESS_CONTROL_SYSTEM  │<br/>
            └─────────────────────────┘
          </div>
          <p className="text-muted-foreground mb-4">
            Solve the equation to verify your identity:
          </p>
          <div className="text-2xl font-bold terminal-glow mb-4" data-testid="text-captcha-challenge">
            {challenge}
          </div>
          <form onSubmit={handleSubmit}>
            <Input
              type="number"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              onKeyPress={handleKeyPress}
              className="form-input w-full px-3 py-2 text-center text-lg mb-4"
              placeholder="Enter answer..."
              autoFocus
              data-testid="input-captcha-answer"
            />
            <div className="flex space-x-3">
              <Button
                type="submit"
                disabled={verifyCaptchaMutation.isPending || !answer.trim()}
                className="terminal-button flex-1 px-4 py-2 border border-primary text-primary hover:bg-accent"
                data-testid="button-verify-captcha"
              >
                {verifyCaptchaMutation.isPending ? '[VERIFYING...]' : '[VERIFY]'}
              </Button>
              <Button
                type="button"
                onClick={onCancel}
                className="terminal-button flex-1 px-4 py-2 border border-destructive text-destructive hover:bg-accent"
                data-testid="button-cancel-captcha"
              >
                [CANCEL]
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
