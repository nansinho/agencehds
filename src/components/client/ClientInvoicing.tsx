import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileText, Download } from "lucide-react";

interface ClientInvoicingProps {
  clientEmail?: string;
}

export const ClientInvoicing = ({ clientEmail }: ClientInvoicingProps) => {
  const { data: orders } = useQuery({
    queryKey: ["client-orders-billing", clientEmail],
    queryFn: async () => {
      if (!clientEmail) return [];
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("customer_email", clientEmail)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!clientEmail,
  });

  const { data: invoices } = useQuery({
    queryKey: ["client-invoices", clientEmail],
    queryFn: async () => {
      if (!clientEmail) return [];
      const { data, error } = await supabase
        .from("invoices")
        .select("*")
        .eq("customer_email", clientEmail)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!clientEmail,
  });

  const getStatusColor = (status: string) => {
    const colors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      paid: "default",
      pending: "secondary",
      overdue: "destructive",
      draft: "outline",
    };
    return colors[status] || "outline";
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      paid: "Payée",
      pending: "En attente",
      overdue: "En retard",
      draft: "Brouillon",
    };
    return labels[status] || status;
  };

  return (
    <Card className="border-navy-light bg-navy-medium/30 backdrop-blur">
      <CardHeader>
        <CardTitle className="text-2xl">Facturation</CardTitle>
        <CardDescription>Informations de facturation et paiements</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Plans */}
        {orders && orders.length > 0 && (
          <div>
            <h3 className="font-semibold mb-3">Forfaits Actifs</h3>
            <div className="space-y-3">
              {orders.map((order) => (
                <div key={order.id} className="p-4 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Type d'offre</p>
                      <p className="font-semibold">{order.offer_type}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Prix mensuel</p>
                      <p className="font-semibold text-primary">{order.monthly_price}€/mois</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Frais d'installation</p>
                      <p className="font-semibold">{order.setup_price}€</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Statut paiement</p>
                      <Badge variant={order.payment_status === "paid" ? "default" : "secondary"}>
                        {order.payment_status === "paid" ? "Payé" : "En attente"}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Invoices List */}
        <div>
          <h3 className="font-semibold mb-3">Historique des Factures</h3>
          <div className="space-y-3">
            {invoices?.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">Aucune facture disponible</p>
              </div>
            ) : (
              invoices?.map((invoice) => (
                <div
                  key={invoice.id}
                  className="p-4 border border-navy-light rounded-lg bg-navy-medium/50 flex items-center justify-between"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <FileText className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-semibold">{invoice.invoice_number}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(invoice.created_at).toLocaleDateString("fr-FR")}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge variant={getStatusColor(invoice.status)}>
                        {getStatusLabel(invoice.status)}
                      </Badge>
                      <span className="font-bold text-primary">{invoice.total_amount}€</span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Télécharger
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
