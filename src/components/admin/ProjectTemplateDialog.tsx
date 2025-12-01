import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PROJECT_TEMPLATES, ProjectTemplate } from "@/data/projectTemplates";

interface ProjectTemplateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectTemplate: (template: ProjectTemplate) => void;
}

export const ProjectTemplateDialog = ({ open, onOpenChange, onSelectTemplate }: ProjectTemplateDialogProps) => {
  const handleSelectTemplate = (template: ProjectTemplate) => {
    onSelectTemplate(template);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Choisir un Template de Projet</DialogTitle>
          <DialogDescription>
            Sélectionnez un template pré-configuré pour démarrer rapidement
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {PROJECT_TEMPLATES.map((template) => (
            <Card 
              key={template.id}
              className="p-4 hover:border-primary transition-all duration-200 cursor-pointer"
              onClick={() => handleSelectTemplate(template)}
            >
              <div className="flex items-start gap-3">
                <div className="text-4xl">{template.icon}</div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-1">{template.name}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{template.description}</p>
                  <div className="flex flex-wrap gap-1">
                    {template.technologies.map((tech, idx) => (
                      <span 
                        key={idx}
                        className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded-full"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
