import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, MessageSquare, Clock } from "lucide-react";

interface ClientTicketsProps {
  clientId?: string;
}

export const ClientTickets = ({ clientId }: ClientTicketsProps) => {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [newTicket, setNewTicket] = useState({
    title: "",
    description: "",
    category: "technical",
    priority: "medium"
  });
  const [newComment, setNewComment] = useState("");

  const { data: tickets } = useQuery({
    queryKey: ["client-tickets", clientId],
    queryFn: async () => {
      if (!clientId) return [];
      const { data, error } = await supabase
        .from("tickets")
        .select("*")
        .eq("user_id", clientId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!clientId,
  });

  const { data: comments } = useQuery({
    queryKey: ["ticket-comments", selectedTicket?.id],
    enabled: !!selectedTicket,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ticket_comments")
        .select("*")
        .eq("ticket_id", selectedTicket.id)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const createTicketMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("tickets").insert({
        user_id: clientId,
        ...newTicket,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["client-tickets"] });
      setIsCreateOpen(false);
      setNewTicket({ title: "", description: "", category: "technical", priority: "medium" });
      toast.success("Ticket créé avec succès");
    },
  });

  const addCommentMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("ticket_comments").insert({
        ticket_id: selectedTicket.id,
        user_id: clientId,
        content: newComment,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ticket-comments"] });
      setNewComment("");
      toast.success("Commentaire ajouté");
    },
  });

  const getStatusColor = (status: string) => {
    const colors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      open: "default",
      "in-progress": "secondary",
      closed: "outline",
    };
    return colors[status] || "default";
  };

  return (
    <Card className="border-navy-light bg-navy-medium/30 backdrop-blur">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl">Mes Tickets</CardTitle>
            <CardDescription>Gérez vos demandes d'assistance</CardDescription>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Nouveau Ticket
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Créer un Ticket</DialogTitle>
                <DialogDescription>Décrivez votre demande d'assistance</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Input
                    placeholder="Titre du ticket"
                    value={newTicket.title}
                    onChange={(e) => setNewTicket({ ...newTicket, title: e.target.value })}
                  />
                </div>
                <div>
                  <Textarea
                    placeholder="Description détaillée"
                    value={newTicket.description}
                    onChange={(e) => setNewTicket({ ...newTicket, description: e.target.value })}
                    rows={4}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Select value={newTicket.category} onValueChange={(value) => setNewTicket({ ...newTicket, category: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="technical">Technique</SelectItem>
                      <SelectItem value="billing">Facturation</SelectItem>
                      <SelectItem value="feature">Fonctionnalité</SelectItem>
                      <SelectItem value="other">Autre</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={newTicket.priority} onValueChange={(value) => setNewTicket({ ...newTicket, priority: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Basse</SelectItem>
                      <SelectItem value="medium">Moyenne</SelectItem>
                      <SelectItem value="high">Haute</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={() => createTicketMutation.mutate()} disabled={!newTicket.title || !newTicket.description}>
                  Créer le Ticket
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {tickets?.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Aucun ticket pour le moment</p>
            </div>
          ) : (
            tickets?.map((ticket) => (
              <Dialog key={ticket.id}>
                <DialogTrigger asChild>
                  <div
                    onClick={() => setSelectedTicket(ticket)}
                    className="p-4 border border-navy-light rounded-lg bg-navy-medium/50 hover:border-primary/50 cursor-pointer transition-all"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold">{ticket.title}</h3>
                      <Badge variant={getStatusColor(ticket.status)}>{ticket.status}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{ticket.description}</p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(ticket.created_at).toLocaleDateString("fr-FR")}
                      </span>
                      <span className="capitalize">{ticket.category}</span>
                      <span className="capitalize">{ticket.priority}</span>
                    </div>
                  </div>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{ticket.title}</DialogTitle>
                    <DialogDescription>
                      Créé le {new Date(ticket.created_at).toLocaleString("fr-FR")}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold mb-2">Description</h4>
                      <p className="text-muted-foreground">{ticket.description}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-2">Conversation</h4>
                      <div className="space-y-3 max-h-60 overflow-y-auto mb-3">
                        {comments?.map((comment) => (
                          <div key={comment.id} className="p-3 rounded-lg bg-navy-dark/50">
                            <p className="text-sm">{comment.content}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {new Date(comment.created_at).toLocaleString("fr-FR")}
                            </p>
                          </div>
                        ))}
                      </div>
                      {ticket.status !== "closed" && (
                        <div>
                          <Textarea
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="Votre message..."
                            rows={3}
                          />
                          <Button
                            className="mt-2"
                            onClick={() => addCommentMutation.mutate()}
                            disabled={!newComment.trim()}
                          >
                            <MessageSquare className="w-4 h-4 mr-2" />
                            Envoyer
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};
