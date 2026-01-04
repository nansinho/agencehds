import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  FileText,
  Eye,
  Trash2,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  UserPlus,
} from "lucide-react";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";

interface QuoteRequest {
  id: string;
  created_at: string;
  company_name: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string | null;
  website_url: string | null;
  company_size: string | null;
  offer_type: string;
  offer_name: string;
  selected_options: any;
  project_description: string;
  desired_deadline: string | null;
  estimated_budget: string | null;
  setup_price: number;
  monthly_price: number;
  total_estimate: number;
  status: string;
  priority: string;
  admin_notes: string | null;
}

export const AdminQuoteRequests = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedQuote, setSelectedQuote] = useState<QuoteRequest | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [quoteToDelete, setQuoteToDelete] = useState<QuoteRequest | null>(null);

  const { data: quotes, isLoading } = useQuery({
    queryKey: ["quote-requests"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("quote_requests")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as QuoteRequest[];
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, quote }: { id: string; status: string; quote?: QuoteRequest }) => {
      const { error } = await supabase
        .from("quote_requests")
        .update({ status })
        .eq("id", id);

      if (error) throw error;

      // Si le statut passe à "accepted", créer automatiquement un compte client
      if (status === "accepted" && quote) {
        try {
          const { data, error: fnError } = await supabase.functions.invoke("create-client-account", {
            body: {
              quoteId: id,
              email: quote.contact_email,
              contactName: quote.contact_name,
              companyName: quote.company_name,
            },
          });

          if (fnError) {
            console.error("Error creating client account:", fnError);
            return { clientAccountError: fnError.message };
          }

          return data;
        } catch (clientError) {
          console.error("Error invoking create-client-account:", clientError);
          return { clientAccountError: "Erreur lors de la création du compte client" };
        }
      }

      return { success: true };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["quote-requests"] });
      
      if (data?.alreadyExists) {
        toast({
          title: "Statut mis à jour",
          description: "Le compte client existe déjà pour cet email",
        });
      } else if (data?.clientAccountError) {
        toast({
          title: "Statut mis à jour",
          description: `Attention: ${data.clientAccountError}`,
          variant: "destructive",
        });
      } else if (data?.userId) {
        toast({
          title: "Contrat accepté !",
          description: "Compte client créé automatiquement. Un email a été envoyé au client.",
        });
      } else {
        toast({
          title: "Statut mis à jour",
          description: "Le statut de la demande a été modifié avec succès",
        });
      }
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour le statut",
        variant: "destructive",
      });
    },
  });

  const updateNotesMutation = useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes: string }) => {
      const { error } = await supabase
        .from("quote_requests")
        .update({ admin_notes: notes })
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quote-requests"] });
      toast({
        title: "Notes sauvegardées",
        description: "Les notes ont été enregistrées avec succès",
      });
      setSelectedQuote(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("quote_requests")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quote-requests"] });
      toast({
        title: "Demande supprimée",
        description: "La demande de devis a été supprimée",
      });
    },
  });

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive" | "outline", icon: any }> = {
      new: { variant: "default", icon: AlertCircle },
      contacted: { variant: "secondary", icon: Clock },
      accepted: { variant: "default", icon: CheckCircle },
      rejected: { variant: "destructive", icon: XCircle },
    };

    const config = variants[status] || variants.new;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="gap-1">
        <Icon className="h-3 w-3" />
        {status === "new" && "Nouveau"}
        {status === "contacted" && "Contacté"}
        {status === "accepted" && "Accepté"}
        {status === "rejected" && "Rejeté"}
      </Badge>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const colors: Record<string, string> = {
      high: "bg-red-500/20 text-red-300 border-red-500/50",
      normal: "bg-blue-500/20 text-blue-300 border-blue-500/50",
      low: "bg-gray-500/20 text-gray-300 border-gray-500/50",
    };

    return (
      <Badge variant="outline" className={colors[priority] || colors.normal}>
        {priority === "high" && "Haute"}
        {priority === "normal" && "Normale"}
        {priority === "low" && "Basse"}
      </Badge>
    );
  };

  const stats = {
    total: quotes?.length || 0,
    new: quotes?.filter((q) => q.status === "new").length || 0,
    contacted: quotes?.filter((q) => q.status === "contacted").length || 0,
    accepted: quotes?.filter((q) => q.status === "accepted").length || 0,
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-navy-medium border-navy-light">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total</p>
                <p className="text-3xl font-bold text-white">{stats.total}</p>
              </div>
              <FileText className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-navy-medium border-navy-light">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Nouvelles</p>
                <p className="text-3xl font-bold text-white">{stats.new}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-navy-medium border-navy-light">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Contactées</p>
                <p className="text-3xl font-bold text-white">{stats.contacted}</p>
              </div>
              <Clock className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-navy-medium border-navy-light">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Acceptées</p>
                <p className="text-3xl font-bold text-white">{stats.accepted}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quotes Table */}
      <Card className="bg-navy-medium border-navy-light">
        <CardHeader>
          <CardTitle className="text-white">Demandes de devis</CardTitle>
        </CardHeader>
        <CardContent>
          {!quotes || quotes.length === 0 ? (
            <p className="text-gray-400 text-center py-8">
              Aucune demande de devis pour le moment
            </p>
          ) : (
            <div className="overflow-x-auto -mx-6 px-6">
              <Table>
                <TableHeader>
                  <TableRow className="border-navy-light hover:bg-navy-light/50">
                    <TableHead className="text-gray-400 min-w-[100px]">Date</TableHead>
                    <TableHead className="text-gray-400 min-w-[150px]">Entreprise</TableHead>
                    <TableHead className="text-gray-400 min-w-[180px]">Contact</TableHead>
                    <TableHead className="text-gray-400 min-w-[120px]">Offre</TableHead>
                    <TableHead className="text-gray-400 min-w-[100px]">Estimation</TableHead>
                    <TableHead className="text-gray-400 min-w-[100px]">Priorité</TableHead>
                    <TableHead className="text-gray-400 min-w-[120px]">Statut</TableHead>
                    <TableHead className="text-gray-400 text-right min-w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {quotes.map((quote) => (
                    <motion.tr
                      key={quote.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="border-navy-light hover:bg-navy-light/30"
                    >
                      <TableCell className="text-gray-300 text-sm">
                        {new Date(quote.created_at).toLocaleDateString("fr-FR")}
                      </TableCell>
                      <TableCell className="text-white font-medium">
                        {quote.company_name}
                      </TableCell>
                      <TableCell className="text-gray-300">
                        <div className="text-sm">{quote.contact_name}</div>
                        <div className="text-xs text-gray-400 truncate max-w-[150px]">{quote.contact_email}</div>
                      </TableCell>
                      <TableCell className="text-gray-300 text-sm">
                        {quote.offer_name}
                      </TableCell>
                      <TableCell className="text-primary font-semibold">
                        {quote.total_estimate}€
                      </TableCell>
                      <TableCell>{getPriorityBadge(quote.priority)}</TableCell>
                      <TableCell>{getStatusBadge(quote.status)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1 sm:gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedQuote(quote);
                              setAdminNotes(quote.admin_notes || "");
                            }}
                            className="text-gray-400 hover:text-white"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setQuoteToDelete(quote);
                              setDeleteDialogOpen(true);
                            }}
                            className="text-red-400 hover:text-red-300"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </motion.tr>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={!!selectedQuote} onOpenChange={() => setSelectedQuote(null)}>
        <DialogContent className="max-w-3xl bg-navy-medium border-navy-light max-h-[95vh] overflow-y-auto w-[95vw] sm:w-full">
          <DialogHeader>
            <DialogTitle className="text-white text-2xl">
              Demande de devis - {selectedQuote?.company_name}
            </DialogTitle>
          </DialogHeader>

          {selectedQuote && (
            <div className="space-y-6">
              {/* Status Actions */}
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    updateStatusMutation.mutate({
                      id: selectedQuote.id,
                      status: "contacted",
                    })
                  }
                  className="bg-navy-light border-navy-light text-white hover:bg-navy-light/80"
                >
                  Marquer comme contacté
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    updateStatusMutation.mutate({
                      id: selectedQuote.id,
                      status: "accepted",
                      quote: selectedQuote,
                    })
                  }
                  disabled={updateStatusMutation.isPending}
                  className="bg-green-500/20 border-green-500/50 text-green-300 hover:bg-green-500/30"
                >
                  {updateStatusMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <UserPlus className="h-4 w-4 mr-2" />
                  )}
                  Accepter + Créer compte client
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    updateStatusMutation.mutate({
                      id: selectedQuote.id,
                      status: "rejected",
                    })
                  }
                  className="bg-red-500/20 border-red-500/50 text-red-300 hover:bg-red-500/30"
                >
                  Rejeter
                </Button>
              </div>

              {/* Company Info */}
              <div className="bg-navy-light p-4 rounded-lg space-y-3">
                <h3 className="font-semibold text-white">Informations entreprise</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-400">Entreprise</p>
                    <p className="text-white">{selectedQuote.company_name}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Taille</p>
                    <p className="text-white">{selectedQuote.company_size || "Non renseigné"}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Contact</p>
                    <p className="text-white">{selectedQuote.contact_name}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Email</p>
                    <p className="text-white">{selectedQuote.contact_email}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Téléphone</p>
                    <p className="text-white">{selectedQuote.contact_phone || "Non renseigné"}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Site web</p>
                    <p className="text-white">{selectedQuote.website_url || "Non renseigné"}</p>
                  </div>
                </div>
              </div>

              {/* Project Info */}
              <div className="bg-navy-light p-4 rounded-lg space-y-3">
                <h3 className="font-semibold text-white">Détails du projet</h3>
                <div>
                  <p className="text-gray-400 text-sm mb-1">Offre sélectionnée</p>
                  <p className="text-white font-semibold">{selectedQuote.offer_name}</p>
                </div>
                {selectedQuote.selected_options && selectedQuote.selected_options.length > 0 && (
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Options</p>
                    <ul className="space-y-1">
                      {selectedQuote.selected_options.map((option: string, index: number) => (
                        <li key={index} className="text-white text-sm">• {option}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div>
                  <p className="text-gray-400 text-sm mb-1">Description</p>
                  <p className="text-white text-sm">{selectedQuote.project_description}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-400 text-sm">Délai souhaité</p>
                    <p className="text-white">{selectedQuote.desired_deadline || "Non renseigné"}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Budget estimé</p>
                    <p className="text-white">{selectedQuote.estimated_budget || "Non renseigné"}</p>
                  </div>
                </div>
              </div>

              {/* Pricing */}
              <div className="bg-navy-light p-4 rounded-lg space-y-3">
                <h3 className="font-semibold text-white">Tarification</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Frais d'installation</span>
                    <span className="text-white font-semibold">{selectedQuote.setup_price}€</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Mensuel</span>
                    <span className="text-white font-semibold">{selectedQuote.monthly_price}€/mois</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-navy-light">
                    <span className="text-primary font-semibold">Premier paiement estimé</span>
                    <span className="text-primary font-bold text-lg">{selectedQuote.total_estimate}€</span>
                  </div>
                </div>
              </div>

              {/* Admin Notes */}
              <div className="space-y-3">
                <Label htmlFor="adminNotes" className="text-white">
                  Notes administratives
                </Label>
                <Textarea
                  id="adminNotes"
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Ajoutez vos notes internes ici..."
                  className="bg-navy-light border-navy-light text-white min-h-[100px]"
                />
                <Button
                  onClick={() =>
                    updateNotesMutation.mutate({
                      id: selectedQuote.id,
                      notes: adminNotes,
                    })
                  }
                  className="w-full bg-primary hover:bg-primary/90"
                >
                  Enregistrer les notes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={() => {
          if (quoteToDelete) {
            deleteMutation.mutate(quoteToDelete.id);
            setDeleteDialogOpen(false);
            setQuoteToDelete(null);
          }
        }}
        title="Supprimer la demande de devis"
        itemName={quoteToDelete?.company_name}
      />
    </div>
  );
};