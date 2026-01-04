import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Eye, MessageSquare } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const AdminTickets = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [newComment, setNewComment] = useState("");

  const { data: tickets, isLoading } = useQuery({
    queryKey: ["admin-tickets"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tickets")
        .select("*")
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data;
    },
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

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from("tickets")
        .update({ status, closed_at: status === "closed" ? new Date().toISOString() : null })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-tickets"] });
      toast.success("Statut mis à jour");
    },
  });

  const addCommentMutation = useMutation({
    mutationFn: async (content: string) => {
      const { error } = await supabase
        .from("ticket_comments")
        .insert({
          ticket_id: selectedTicket.id,
          user_id: user!.id,
          content,
        });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ticket-comments"] });
      setNewComment("");
      toast.success("Réponse ajoutée");
    },
  });

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      low: "secondary",
      medium: "default",
      high: "destructive",
    };
    return colors[priority] || "default";
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      open: "default",
      "in-progress": "secondary",
      closed: "outline",
    };
    return colors[status] || "default";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Gestion des Tickets</CardTitle>
        <CardDescription>Gérez les demandes d'assistance des clients</CardDescription>
      </CardHeader>
      <CardContent>
          {isLoading ? (
            <p>Chargement...</p>
          ) : (
            <div className="overflow-x-auto -mx-6 px-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[150px]">Titre</TableHead>
                    <TableHead className="min-w-[100px]">Catégorie</TableHead>
                    <TableHead className="min-w-[100px]">Priorité</TableHead>
                    <TableHead className="min-w-[140px]">Statut</TableHead>
                    <TableHead className="min-w-[100px]">Date</TableHead>
                    <TableHead className="min-w-[80px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tickets?.map((ticket) => (
                    <TableRow key={ticket.id}>
                      <TableCell className="font-medium">{ticket.title}</TableCell>
                      <TableCell>{ticket.category || "-"}</TableCell>
                      <TableCell>
                        <Badge variant={getPriorityColor(ticket.priority) as any}>
                          {ticket.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={ticket.status}
                          onValueChange={(value) => updateStatusMutation.mutate({ id: ticket.id, status: value })}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="open">Ouvert</SelectItem>
                            <SelectItem value="in-progress">En cours</SelectItem>
                            <SelectItem value="closed">Fermé</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>{new Date(ticket.created_at).toLocaleDateString('fr-FR')}</TableCell>
                      <TableCell>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="sm" onClick={() => setSelectedTicket(ticket)}>
                              <Eye className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle className="text-base sm:text-lg">{ticket.title}</DialogTitle>
                              <DialogDescription className="text-xs sm:text-sm">
                                Créé le {new Date(ticket.created_at).toLocaleString('fr-FR')}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <h4 className="font-semibold mb-2 text-sm">Description</h4>
                                <p className="text-sm text-foreground">{ticket.description}</p>
                              </div>

                              <div>
                                <h4 className="font-semibold mb-2 text-sm">Commentaires</h4>
                                <div className="space-y-3 max-h-60 overflow-y-auto">
                                  {comments?.map((comment) => (
                                    <div key={comment.id} className="bg-muted p-3 rounded-lg">
                                      <p className="text-sm text-foreground">{comment.content}</p>
                                      <p className="text-xs text-muted-foreground mt-1">
                                        {new Date(comment.created_at).toLocaleString('fr-FR')}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <h4 className="font-semibold mb-2 text-sm">Ajouter une réponse</h4>
                                <Textarea
                                  value={newComment}
                                  onChange={(e) => setNewComment(e.target.value)}
                                  placeholder="Votre réponse..."
                                  rows={4}
                                  className="text-sm"
                                />
                                <Button
                                  className="mt-2 w-full sm:w-auto"
                                  onClick={() => addCommentMutation.mutate(newComment)}
                                  disabled={!newComment.trim()}
                                  size="sm"
                                >
                                  <MessageSquare className="w-4 h-4 mr-2" />
                                  Envoyer
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
    </Card>
  );
};

export default AdminTickets;
