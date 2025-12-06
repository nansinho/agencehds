import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { Mail, Eye, Check, Archive, Trash2, Reply, Bell } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

const AdminContactMessages = () => {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState<ContactMessage | null>(null);

  useEffect(() => {
    fetchMessages();
    
    // Setup realtime subscription for instant notifications
    const channel = supabase
      .channel('contact_messages_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'contact_messages'
        },
        (payload) => {
          console.log('Message change detected:', payload);
          
          if (payload.eventType === 'INSERT') {
            const newMessage = payload.new as ContactMessage;
            setMessages(prev => [newMessage, ...prev]);
            setUnreadCount(prev => prev + 1);
            
            // Show notification with sound-like effect
            toast.success("🔔 Nouveau message reçu!", {
              description: `De: ${newMessage.name} - ${newMessage.subject}`,
              action: {
                label: "Voir",
                onClick: () => setSelectedMessage(newMessage)
              }
            });
          } else if (payload.eventType === 'UPDATE') {
            setMessages(prev => 
              prev.map(msg => msg.id === payload.new.id ? payload.new as ContactMessage : msg)
            );
            
            // Update unread count if status changed
            const oldStatus = (payload.old as ContactMessage).status;
            const newStatus = (payload.new as ContactMessage).status;
            if (oldStatus === 'unread' && newStatus !== 'unread') {
              setUnreadCount(prev => Math.max(0, prev - 1));
            } else if (oldStatus !== 'unread' && newStatus === 'unread') {
              setUnreadCount(prev => prev + 1);
            }
          } else if (payload.eventType === 'DELETE') {
            setMessages(prev => prev.filter(msg => msg.id !== payload.old.id));
            if ((payload.old as ContactMessage).status === 'unread') {
              setUnreadCount(prev => Math.max(0, prev - 1));
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchMessages = async () => {
    try {
      const { data, error } = await supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      
      setMessages(data || []);
      setUnreadCount(data?.filter(m => m.status === 'unread').length || 0);
    } catch (error: any) {
      toast.error("Erreur lors du chargement des messages");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewMessage = async (message: ContactMessage) => {
    setSelectedMessage(message);
    
    // Mark as read automatically
    if (message.status === 'unread') {
      const { error } = await supabase
        .from("contact_messages")
        .update({ status: 'read' })
        .eq('id', message.id);

      if (error) {
        console.error("Error marking as read:", error);
      }
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase
        .from("contact_messages")
        .update({ status })
        .eq('id', id);

      if (error) throw error;
      
      toast.success("Statut mis à jour");
      setSelectedMessage(null);
    } catch (error: any) {
      toast.error("Erreur lors de la mise à jour");
      console.error(error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from("contact_messages")
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast.success("Message supprimé");
      setSelectedMessage(null);
    } catch (error: any) {
      toast.error("Erreur lors de la suppression");
      console.error(error);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { color: string, label: string }> = {
      unread: { color: "bg-red-500", label: "Non lu" },
      read: { color: "bg-blue-500", label: "Lu" },
      replied: { color: "bg-green-500", label: "Répondu" },
      archived: { color: "bg-gray-500", label: "Archivé" }
    };
    
    const config = variants[status] || variants.unread;
    return (
      <Badge className={`${config.color} text-white`}>
        {config.label}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="bg-card border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Mail className="w-5 h-5 text-primary" />
                Messages de Contact
                {unreadCount > 0 && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="flex items-center gap-2"
                  >
                    <Bell className="w-4 h-4 text-destructive animate-pulse" />
                    <Badge variant="destructive" className="text-sm">
                      {unreadCount} nouveau{unreadCount > 1 ? 'x' : ''}
                    </Badge>
                  </motion.div>
                )}
              </CardTitle>
              <CardDescription>
                Notifications en temps réel • Réception instantanée
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-muted/50">
                  <TableHead className="text-muted-foreground">Statut</TableHead>
                  <TableHead className="text-muted-foreground">Date</TableHead>
                  <TableHead className="text-muted-foreground">Nom</TableHead>
                  <TableHead className="text-muted-foreground">Email</TableHead>
                  <TableHead className="text-muted-foreground">Sujet</TableHead>
                  <TableHead className="text-muted-foreground text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <AnimatePresence>
                  {messages.map((message) => (
                    <motion.tr
                      key={message.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.2 }}
                      className={`border-border hover:bg-muted/50 transition-colors ${
                        message.status === 'unread' ? 'bg-primary/5' : ''
                      }`}
                    >
                      <TableCell>{getStatusBadge(message.status)}</TableCell>
                      <TableCell className="text-foreground text-sm">
                        {formatDistanceToNow(new Date(message.created_at), { addSuffix: true, locale: fr })}
                      </TableCell>
                      <TableCell className="text-foreground font-medium">{message.name}</TableCell>
                      <TableCell className="text-foreground">{message.email}</TableCell>
                      <TableCell className="text-muted-foreground">{message.subject}</TableCell>
                      <TableCell className="text-right">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewMessage(message)}
                              className="text-primary hover:text-primary/80"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="bg-card border-border max-w-2xl">
                            <DialogHeader>
                              <DialogTitle className="text-foreground">Détails du message</DialogTitle>
                              <DialogDescription>
                                Reçu {formatDistanceToNow(new Date(message.created_at), { addSuffix: true, locale: fr })}
                              </DialogDescription>
                            </DialogHeader>
                            
                            <div className="space-y-4 mt-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="text-sm text-muted-foreground">Nom</label>
                                  <p className="text-foreground font-medium">{message.name}</p>
                                </div>
                                <div>
                                  <label className="text-sm text-muted-foreground">Email</label>
                                  <p className="text-foreground">
                                    <a href={`mailto:${message.email}`} className="text-primary hover:underline">
                                      {message.email}
                                    </a>
                                  </p>
                                </div>
                              </div>
                              
                              {message.phone && (
                                <div>
                                  <label className="text-sm text-muted-foreground">Téléphone</label>
                                  <p className="text-foreground">
                                    <a href={`tel:${message.phone}`} className="text-primary hover:underline">
                                      {message.phone}
                                    </a>
                                  </p>
                                </div>
                              )}
                              
                              <div>
                                <label className="text-sm text-muted-foreground">Sujet</label>
                                <p className="text-foreground font-medium">{message.subject}</p>
                              </div>
                              
                              <div>
                                <label className="text-sm text-muted-foreground">Message</label>
                                <div className="bg-muted p-4 rounded-lg border border-border mt-2">
                                  <p className="text-foreground whitespace-pre-wrap">{message.message}</p>
                                </div>
                              </div>
                              
                              <div className="flex gap-2 pt-4 border-t border-border">
                                <Button
                                  onClick={() => window.location.href = `mailto:${message.email}?subject=Re: ${message.subject}`}
                                  className="flex-1 bg-primary hover:bg-primary/90"
                                >
                                  <Reply className="w-4 h-4 mr-2" />
                                  Répondre par email
                                </Button>
                                
                                {message.status !== 'replied' && (
                                  <Button
                                    onClick={() => handleUpdateStatus(message.id, 'replied')}
                                    variant="outline"
                                    className="border-green-500 text-green-500 hover:bg-green-500/10"
                                  >
                                    <Check className="w-4 h-4 mr-2" />
                                    Marquer répondu
                                  </Button>
                                )}
                                
                                {message.status !== 'archived' && (
                                  <Button
                                    onClick={() => handleUpdateStatus(message.id, 'archived')}
                                    variant="outline"
                                    className="border-muted-foreground/50 text-muted-foreground hover:bg-muted"
                                  >
                                    <Archive className="w-4 h-4 mr-2" />
                                    Archiver
                                  </Button>
                                )}
                                
                                <Button
                                  onClick={() => {
                                    setMessageToDelete(message);
                                    setDeleteDialogOpen(true);
                                  }}
                                  variant="outline"
                                  className="border-red-500 text-red-500 hover:bg-red-500/10"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </TableBody>
            </Table>
            
            {messages.length === 0 && (
              <div className="text-center py-12">
                <Mail className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">Aucun message pour le moment</p>
                <p className="text-muted-foreground text-sm mt-2">Les nouveaux messages apparaîtront ici automatiquement</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={() => {
          if (messageToDelete) {
            handleDelete(messageToDelete.id);
            setDeleteDialogOpen(false);
            setMessageToDelete(null);
          }
        }}
        title="Supprimer le message"
        itemName={messageToDelete?.subject}
      />
    </div>
  );
};

export default AdminContactMessages;
