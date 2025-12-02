import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Loader2, Send, Bot, User, X, MessageCircle, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const QUICK_QUESTIONS = [
  "Combien coûte un site web ?",
  "Quels sont vos délais ?",
  "Proposez-vous la maintenance ?",
  "Avez-vous des offres e-commerce ?",
];

export const AIChatbot = ({ userContext }: { userContext?: any }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [showQuestions, setShowQuestions] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const saveEmailToContact = async (email: string, context: string) => {
    try {
      const { error } = await supabase
        .from('contact_messages')
        .insert({
          name: 'Contact via Chatbot',
          email: email,
          subject: 'Demande d\'information via chatbot',
          message: `Contact récupéré via le chatbot.\n\nContexte de la conversation:\n${context}`,
          status: 'new'
        });

      if (error) throw error;
      
      toast.success("Merci ! Nous vous recontacterons très prochainement.");
    } catch (error) {
      console.error('Error saving email:', error);
      toast.error("Erreur lors de l'enregistrement de votre email");
    }
  };

  const handleQuickQuestion = (question: string) => {
    setInput(question);
    setShowQuestions(false);
    sendMessage(question);
  };

  const sendMessage = async (messageText?: string) => {
    const text = messageText || input.trim();
    if (!text) return;

    const userMessage: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);
    setShowQuestions(false);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/client-chatbot`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({
            messages: [...messages, userMessage],
            userContext,
          }),
        }
      );

      if (!response.ok || !response.body) {
        throw new Error("Erreur de connexion");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantMessage = "";

      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") continue;

            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                assistantMessage += content;
                setMessages((prev) => {
                  const newMessages = [...prev];
                  newMessages[newMessages.length - 1].content = assistantMessage;
                  return newMessages;
                });
              }
            } catch (e) {
              // Ignore parsing errors for incomplete chunks
            }
          }
        }
      }

      // Check if the response contains email collection instruction
      try {
        const emailAction = JSON.parse(assistantMessage);
        if (emailAction.action === 'save_email') {
          await saveEmailToContact(emailAction.email, emailAction.context);
        }
      } catch {
        // Not a JSON response, continue normally
      }

    } catch (error: any) {
      console.error("Error:", error);
      toast.error(error.message || "Erreur lors de l'envoi du message");
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-[100] w-14 h-14 bg-primary hover:bg-primary/90 text-white rounded-full shadow-2xl flex items-center justify-center transition-all hover:scale-110 group"
          aria-label="Ouvrir le chatbot"
        >
          <MessageCircle className="w-6 h-6 group-hover:scale-110 transition-transform" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-accent rounded-full animate-pulse"></span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-[100] w-[calc(100vw-2rem)] md:w-[400px] max-h-[600px]">
          <Card className="bg-card/95 backdrop-blur-sm border-border h-[500px] md:h-[550px] flex flex-col shadow-2xl">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 border-b border-border/50">
              <CardTitle className="flex items-center gap-2 text-foreground text-base">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <div className="font-semibold">Assistant HDS</div>
                  <div className="text-xs text-muted-foreground font-normal">En ligne</div>
                </div>
              </CardTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="h-8 w-8 hover:bg-secondary"
              >
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col p-0">
              <ScrollArea className="flex-1 px-4">
                <div className="space-y-3 py-4">
                  {messages.length === 0 && (
                    <>
                      <div className="text-center py-4">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-3">
                          <Sparkles className="w-6 h-6 text-primary" />
                        </div>
                        <div className="text-sm text-foreground font-medium mb-1">
                          Bonjour ! 👋
                        </div>
                        <div className="text-xs text-muted-foreground px-4">
                          Je suis l'assistant IA de l'Agence HDS. Posez-moi vos questions !
                        </div>
                      </div>
                      
                      {showQuestions && (
                        <div className="space-y-2 px-2">
                          <div className="text-xs text-muted-foreground font-medium mb-2">Questions rapides :</div>
                          <div className="flex flex-wrap gap-2">
                            {QUICK_QUESTIONS.map((question, idx) => (
                              <Badge
                                key={idx}
                                variant="outline"
                                className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors text-xs py-1.5 px-3"
                                onClick={() => handleQuickQuestion(question)}
                              >
                                {question}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                  {messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex gap-2 ${
                        msg.role === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      {msg.role === "assistant" && (
                        <div className="flex-shrink-0 mt-1">
                          <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                            <Bot className="h-3.5 w-3.5 text-primary" />
                          </div>
                        </div>
                      )}
                      <div
                        className={`rounded-2xl px-3 py-2 max-w-[85%] text-sm leading-relaxed ${
                          msg.role === "user"
                            ? "bg-primary text-primary-foreground rounded-br-sm"
                            : "bg-secondary text-foreground rounded-bl-sm"
                        }`}
                      >
                        {msg.content}
                      </div>
                      {msg.role === "user" && (
                        <div className="flex-shrink-0 mt-1">
                          <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
                            <User className="h-3.5 w-3.5 text-primary-foreground" />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                  {loading && (
                    <div className="flex gap-2">
                      <div className="flex-shrink-0 mt-1">
                        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                          <Bot className="h-3.5 w-3.5 text-primary" />
                        </div>
                      </div>
                      <div className="bg-secondary rounded-2xl rounded-bl-sm px-3 py-2 flex items-center gap-2">
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                        <span className="text-xs text-muted-foreground">Réflexion...</span>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>
              <div className="p-3 border-t border-border/50 bg-background/50">
                <div className="flex gap-2">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && !loading && sendMessage()}
                    placeholder="Votre message..."
                    disabled={loading}
                    className="bg-background border-border text-foreground text-sm rounded-full px-4"
                  />
                  <Button 
                    onClick={() => sendMessage()} 
                    disabled={loading || !input.trim()} 
                    size="icon"
                    className="rounded-full w-10 h-10 flex-shrink-0"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
};
