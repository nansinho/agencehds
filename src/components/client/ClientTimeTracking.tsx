import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, CheckCircle, XCircle } from "lucide-react";

interface ClientTimeTrackingProps {
  clientEmail?: string;
}

export const ClientTimeTracking = ({ clientEmail }: ClientTimeTrackingProps) => {
  const { data: orders } = useQuery({
    queryKey: ["client-orders-time", clientEmail],
    queryFn: async () => {
      if (!clientEmail) return [];
      const { data, error } = await supabase
        .from("orders")
        .select("id")
        .eq("customer_email", clientEmail);
      if (error) throw error;
      return data;
    },
    enabled: !!clientEmail,
  });

  const orderIds = orders?.map(o => o.id) || [];

  const { data: timeLogs } = useQuery({
    queryKey: ["time-logs-all", clientEmail],
    queryFn: async () => {
      if (orderIds.length === 0) return [];
      const { data, error } = await supabase
        .from("time_logs")
        .select("*")
        .in("order_id", orderIds)
        .order("date", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: orderIds.length > 0,
  });

  const totalHours = timeLogs?.reduce((sum, log) => sum + parseFloat(log.hours.toString()), 0) || 0;
  const approvedHours = timeLogs?.filter(log => log.status === "approved").reduce((sum, log) => sum + parseFloat(log.hours.toString()), 0) || 0;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "rejected":
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  return (
    <Card className="border-navy-light bg-navy-medium/30 backdrop-blur">
      <CardHeader>
        <CardTitle className="text-2xl">Suivi du Temps</CardTitle>
        <CardDescription>Heures travaillées sur vos projets</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="p-4 rounded-lg bg-navy-dark/50">
            <p className="text-sm text-muted-foreground mb-1">Total heures</p>
            <p className="text-2xl font-bold">{totalHours.toFixed(2)}h</p>
          </div>
          <div className="p-4 rounded-lg bg-navy-dark/50">
            <p className="text-sm text-muted-foreground mb-1">Heures validées</p>
            <p className="text-2xl font-bold text-green-500">{approvedHours.toFixed(2)}h</p>
          </div>
        </div>

        <div className="space-y-3">
          {timeLogs?.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Aucun temps enregistré</p>
            </div>
          ) : (
            timeLogs?.map((log) => (
              <div key={log.id} className="p-4 border border-navy-light rounded-lg bg-navy-medium/50">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <p className="font-semibold">{log.task_description}</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {new Date(log.date).toLocaleDateString("fr-FR")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="font-mono">
                      {parseFloat(log.hours.toString()).toFixed(2)}h
                    </Badge>
                    {getStatusIcon(log.status)}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};
