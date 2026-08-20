import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { Bot, Send, User, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { PageHeader } from "@/components/soil/PageHeader";

export const Route = createFileRoute("/farmer/ai-assistant")({
  component: FarmerAIAssistant,
});

interface Message {
  id: string;
  sender: "user" | "assistant";
  text: string;
  timestamp: Date;
}

function FarmerAIAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "m1",
      sender: "assistant",
      text: "Hello! I am your SoilSmart AI Assistant. You can ask me questions about your soil metrics, recommended fertilizers, or crop health. How can I help you today?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // STUB METHOD FOR FUTURE FLASK/MISTRAL INTEGRATION
  // Replace this mock call with: fetch('/api/chat', { method: 'POST', body: JSON.stringify({ message }) })
  const mockAIApiCall = async (userPrompt: string): Promise<string> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const prompt = userPrompt.toLowerCase();
        if (prompt.includes("nitrogen") || prompt.includes("n")) {
          resolve(
            "Your soil's Nitrogen level is 42 kg/acre, which is classified as LOW compared to the reference range of 60–120 kg/acre. I recommend applying organic manure or urea in split dosages as advised in your Recommendations tab.",
          );
        } else if (prompt.includes("ph")) {
          resolve(
            "Your latest pH level is 6.4, which is normal and slightly acidic. Most paddy and groundnut varieties grow well in this range. Ensure you maintain organic carbon inputs to buffer chemical changes.",
          );
        } else if (prompt.includes("fertilizer") || prompt.includes("urea")) {
          resolve(
            "Based on your soil parameters, you should prioritize Nitrogen enrichment. Apply urea in 3 split doses (basal, tillering, and panicle initiation stages) to maximize absorption and reduce run-off.",
          );
        } else {
          resolve(
            "I've noted your question. To optimize your soil, I recommend reviewing your active digital Soil Health Card or consulting your local agricultural extension officer.",
          );
        }
      }, 1200);
    });
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: Message = {
      id: `usr-${Date.now()}`,
      sender: "user",
      text: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    try {
      const responseText = await mockAIApiCall(userMessage.text);
      const assistantMessage: Message = {
        id: `ast-${Date.now()}`,
        sender: "assistant",
        text: responseText,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="space-y-6 flex flex-col h-[calc(100vh-8.5rem)]">
      <PageHeader
        title="AI Soil Assistant"
        description="Interact with our virtual agronomist to get answers about soil chemistry and treatments."
      />

      <Card className="flex-1 flex flex-col border border-border overflow-hidden min-h-[380px] shadow-xs">
        <CardHeader className="border-b border-border/40 pb-3 flex flex-row items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Bot className="size-5.5" />
          </span>
          <div>
            <CardTitle className="text-base font-bold">SoilSmart Advisory Assistant</CardTitle>
            <CardDescription className="text-xs">
              Rule-based mock assistant ready for LLM API integration
            </CardDescription>
          </div>
        </CardHeader>

        {/* Chat Message Box */}
        <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m) => {
            const isUser = m.sender === "user";
            return (
              <div
                key={m.id}
                className={`flex gap-3 max-w-[80%] ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
              >
                <Avatar className="size-8 shrink-0">
                  <AvatarFallback
                    className={
                      isUser
                        ? "bg-primary text-primary-foreground text-xs"
                        : "bg-accent text-primary text-xs"
                    }
                  >
                    {isUser ? <User className="size-4" /> : <Bot className="size-4" />}
                  </AvatarFallback>
                </Avatar>
                <div
                  className={`p-3 rounded-xl text-sm leading-relaxed ${
                    isUser
                      ? "bg-primary text-primary-foreground rounded-tr-none"
                      : "bg-accent/40 text-foreground rounded-tl-none border border-accent"
                  }`}
                >
                  <p>{m.text}</p>
                  <span
                    className={`block text-[10px] text-right mt-1.5 ${isUser ? "text-primary-foreground/75" : "text-muted-foreground"}`}
                  >
                    {m.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Typing indicator Bubble */}
          {isTyping && (
            <div className="flex gap-3 mr-auto max-w-[80%]">
              <Avatar className="size-8 shrink-0">
                <AvatarFallback className="bg-accent text-primary text-xs">
                  <Bot className="size-4" />
                </AvatarFallback>
              </Avatar>
              <div className="p-3.5 rounded-xl bg-accent/40 border border-accent rounded-tl-none flex items-center gap-2">
                <Loader2 className="size-4.5 text-primary animate-spin" />
                <span className="text-xs text-muted-foreground">
                  AI is analyzing soil parameters...
                </span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </CardContent>

        {/* Input Bar */}
        <CardFooter className="border-t border-border/40 p-3 bg-accent/5">
          <form onSubmit={handleSend} className="flex w-full items-center gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about nitrogen levels, pH, or fertilizer applications..."
              className="flex-1 bg-background"
              disabled={isTyping}
            />
            <Button type="submit" size="icon" disabled={!input.trim() || isTyping}>
              <Send className="size-4.5" />
            </Button>
          </form>
        </CardFooter>
      </Card>
    </div>
  );
}
