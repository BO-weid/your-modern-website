import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { AgentProposal } from "@/integrations/regie/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Bot, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ChatMsg { role: "user" | "assistant"; text: string; proposals?: AgentProposal[] }

const euro = (n: number) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);

export default function AgentTab({ onProposals }: { onProposals?: () => void }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  const send = async () => {
    const text = input.trim();
    if (!text || sending) return;
    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    setSending(true);
    try {
      const { data, error } = await supabase.functions.invoke("agent-chat", {
        body: { message: text, conversation_id: conversationId },
      });
      if (error) throw error;
      setConversationId(data.conversation_id);
      setMessages((m) => [...m, { role: "assistant", text: data.reply || "(pas de réponse)", proposals: data.proposals ?? [] }]);
      if (data.proposals?.length) {
        qc.invalidateQueries({ queryKey: ["regie-pending"] });
        onProposals?.();
      }
    } catch (e) {
      toast({ title: "Erreur agent", description: (e as Error).message, variant: "destructive" });
      setMessages((m) => [...m, { role: "assistant", text: `Erreur : ${(e as Error).message}` }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <Card>
      <CardContent className="flex h-[60vh] flex-col gap-3 p-4">
        <ScrollArea className="flex-1 pr-3">
          {messages.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Pose une question à l'agent (« Quelles campagnes sont actives ? », « Propose une optimisation de budget »).
              Les actions de dépense/publication apparaîtront comme des propositions à valider.
            </p>
          )}
          <div className="space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className="flex gap-2">
                <div className="mt-1">{msg.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4 text-primary" />}</div>
                <div className="flex-1 space-y-2">
                  <div className="whitespace-pre-wrap text-sm">{msg.text}</div>
                  {msg.proposals?.map((p) => (
                    <div key={p.id} className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm">
                      <div className="flex items-center justify-between">
                        <Badge variant="outline">{p.type}</Badge>
                        {p.estimated_budget_impact > 0 && <span className="font-medium">{euro(p.estimated_budget_impact)}/j</span>}
                      </div>
                      {p.rationale && <p className="mt-1 text-muted-foreground">{p.rationale}</p>}
                      <p className="mt-1 text-xs text-amber-800">→ À approuver dans l'onglet « Actions à valider ».</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
        <div className="flex gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder="Votre message…"
            className="min-h-[44px] resize-none"
          />
          <Button onClick={send} disabled={sending || !input.trim()}><Send className="h-4 w-4" /></Button>
        </div>
      </CardContent>
    </Card>
  );
}
