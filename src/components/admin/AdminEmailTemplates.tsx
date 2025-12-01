import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Save, Mail, Eye } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface EmailTemplate {
  id: string;
  template_key: string;
  subject: string;
  html_content: string;
  description: string | null;
  is_active: boolean;
}

export const AdminEmailTemplates = () => {
  const queryClient = useQueryClient();
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [editedSubject, setEditedSubject] = useState("");
  const [editedContent, setEditedContent] = useState("");

  const { data: templates, isLoading } = useQuery({
    queryKey: ["email-templates"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("email_templates")
        .select("*")
        .order("template_key");
      
      if (error) throw error;
      return data as EmailTemplate[];
    },
  });

  const updateTemplateMutation = useMutation({
    mutationFn: async ({ id, subject, content }: { id: string; subject: string; content: string }) => {
      const { error } = await supabase
        .from("email_templates")
        .update({
          subject,
          html_content: content,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["email-templates"] });
      toast.success("Template sauvegardé avec succès");
      setSelectedTemplate(null);
    },
    onError: () => {
      toast.error("Erreur lors de la sauvegarde");
    },
  });

  const handleEditTemplate = (template: EmailTemplate) => {
    setSelectedTemplate(template);
    setEditedSubject(template.subject);
    setEditedContent(template.html_content);
  };

  const handleSaveTemplate = () => {
    if (!selectedTemplate) return;
    
    updateTemplateMutation.mutate({
      id: selectedTemplate.id,
      subject: editedSubject,
      content: editedContent,
    });
  };

  const getTemplateDisplayName = (key: string) => {
    const names: Record<string, string> = {
      contact_confirmation: "Confirmation de contact",
      contact_admin_notification: "Notification admin",
    };
    return names[key] || key;
  };

  if (isLoading) {
    return <div>Chargement...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Templates d'emails</h2>
        <p className="text-muted-foreground">Gérez les templates d'emails professionnels</p>
      </div>

      <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 p-4 rounded-lg">
        <h3 className="font-semibold mb-2 text-blue-900 dark:text-blue-100">📝 Variables disponibles</h3>
        <div className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
          <p><code className="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded">{'{{name}}'}</code> - Nom du contact</p>
          <p><code className="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded">{'{{email}}'}</code> - Email du contact</p>
          <p><code className="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded">{'{{phone}}'}</code> - Téléphone (optionnel)</p>
          <p><code className="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded">{'{{subject}}'}</code> - Sujet du message</p>
          <p><code className="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded">{'{{message}}'}</code> - Message du contact</p>
          <p><code className="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded">{'{{siteName}}'}</code> - Nom du site</p>
          <p><code className="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded">{'{{footerText}}'}</code> - Texte du pied de page</p>
          <p><code className="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded">{'{{#if phone}}...{{/if}}'}</code> - Condition</p>
        </div>
      </div>

      <div className="grid gap-6">
        {templates?.map((template) => (
          <Card key={template.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-primary" />
                  <div>
                    <CardTitle>{getTemplateDisplayName(template.template_key)}</CardTitle>
                    <CardDescription>{template.description}</CardDescription>
                  </div>
                </div>
                <Badge variant={template.is_active ? "default" : "secondary"}>
                  {template.is_active ? "Actif" : "Inactif"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">Sujet</Label>
                  <p className="text-sm text-muted-foreground mt-1">{template.subject}</p>
                </div>
                
                <div className="flex gap-2">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" onClick={() => handleEditTemplate(template)}>
                        <Eye className="w-4 h-4 mr-2" />
                        Modifier
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Modifier le template: {getTemplateDisplayName(template.template_key)}</DialogTitle>
                      </DialogHeader>
                      {selectedTemplate?.id === template.id && (
                        <div className="space-y-4">
                          <div>
                            <Label>Sujet</Label>
                            <Input
                              value={editedSubject}
                              onChange={(e) => setEditedSubject(e.target.value)}
                              placeholder="Sujet de l'email"
                            />
                          </div>
                          <div>
                            <Label>Contenu HTML</Label>
                            <Textarea
                              value={editedContent}
                              onChange={(e) => setEditedContent(e.target.value)}
                              rows={20}
                              className="font-mono text-xs"
                            />
                          </div>
                          <div className="flex justify-end gap-2">
                            <Button
                              onClick={handleSaveTemplate}
                              disabled={updateTemplateMutation.isPending}
                            >
                              <Save className="w-4 h-4 mr-2" />
                              Sauvegarder
                            </Button>
                          </div>
                        </div>
                      )}
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
