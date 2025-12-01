import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { FileText, Upload, CheckCircle, Clock, XCircle, AlertCircle } from "lucide-react";

interface ClientDeliverablesProps {
  orderId: string;
}

export const ClientDeliverables = ({ orderId }: ClientDeliverablesProps) => {
  const queryClient = useQueryClient();
  const [selectedDeliverable, setSelectedDeliverable] = useState<any>(null);
  const [fileUrl, setFileUrl] = useState("");

  const { data: deliverables } = useQuery({
    queryKey: ["deliverables", orderId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("deliverables")
        .select("*")
        .eq("order_id", orderId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const submitDeliverableMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("deliverables")
        .update({
          file_url: fileUrl,
          status: "submitted",
          submitted_at: new Date().toISOString(),
        })
        .eq("id", selectedDeliverable.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["deliverables"] });
      setSelectedDeliverable(null);
      setFileUrl("");
      toast.success("Livrable soumis avec succès");
    },
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "rejected":
        return <XCircle className="h-5 w-5 text-red-500" />;
      case "submitted":
        return <Clock className="h-5 w-5 text-blue-500" />;
      case "in_progress":
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      default:
        return <FileText className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: "En attente",
      in_progress: "En cours",
      submitted: "Soumis",
      approved: "Approuvé",
      rejected: "Rejeté",
    };
    return labels[status] || status;
  };

  return (
    <Card className="border-navy-light bg-navy-medium/30 backdrop-blur">
      <CardHeader>
        <CardTitle className="text-2xl">Livrables</CardTitle>
        <CardDescription>Documents et livrables à valider</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {deliverables?.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Aucun livrable pour le moment</p>
            </div>
          ) : (
            deliverables?.map((deliverable) => (
              <div key={deliverable.id} className="p-4 border border-navy-light rounded-lg bg-navy-medium/50">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-3 flex-1">
                    {getStatusIcon(deliverable.status)}
                    <div className="flex-1">
                      <h3 className="font-semibold">{deliverable.title}</h3>
                      {deliverable.description && (
                        <p className="text-sm text-muted-foreground mt-1">{deliverable.description}</p>
                      )}
                      {deliverable.due_date && (
                        <p className="text-xs text-muted-foreground mt-2">
                          Échéance: {new Date(deliverable.due_date).toLocaleDateString("fr-FR")}
                        </p>
                      )}
                    </div>
                  </div>
                  <Badge variant={deliverable.status === "approved" ? "default" : "secondary"}>
                    {getStatusLabel(deliverable.status)}
                  </Badge>
                </div>

                {deliverable.feedback && (
                  <div className="mt-3 p-3 rounded-lg bg-navy-dark/50">
                    <p className="text-xs font-semibold text-muted-foreground mb-1">Feedback</p>
                    <p className="text-sm">{deliverable.feedback}</p>
                  </div>
                )}

                {deliverable.file_url ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={() => window.open(deliverable.file_url, "_blank")}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Voir le fichier
                  </Button>
                ) : deliverable.status === "pending" || deliverable.status === "in_progress" ? (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-3"
                        onClick={() => setSelectedDeliverable(deliverable)}
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        Soumettre
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Soumettre le livrable</DialogTitle>
                        <DialogDescription>{deliverable.title}</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <Input
                          placeholder="URL du fichier (Google Drive, Dropbox, etc.)"
                          value={fileUrl}
                          onChange={(e) => setFileUrl(e.target.value)}
                        />
                        <Button
                          onClick={() => submitDeliverableMutation.mutate()}
                          disabled={!fileUrl}
                        >
                          Soumettre le livrable
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                ) : null}
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};
