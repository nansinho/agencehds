import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sparkles, AlertCircle, CheckCircle2, Lightbulb, TrendingUp } from "lucide-react";
import { useState } from "react";

interface ProjectReview {
  overall_score: number;
  strengths: string[];
  improvements: {
    category: string;
    priority: string;
    issue: string;
    suggestion: string;
  }[];
  improved_description: string;
  suggested_technologies: string[];
  improved_short_description: string;
}

interface ProjectReviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  review: ProjectReview | null;
  onApplyImprovements: (improvements: {
    description?: string;
    short_description?: string;
    technologies?: string[];
  }) => void;
}

export const ProjectReviewDialog = ({ 
  open, 
  onOpenChange, 
  review,
  onApplyImprovements 
}: ProjectReviewDialogProps) => {
  const [selectedImprovements, setSelectedImprovements] = useState<{
    description: boolean;
    short_description: boolean;
    technologies: boolean;
  }>({
    description: false,
    short_description: false,
    technologies: false,
  });

  if (!review) return null;

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500/20 text-red-600 border-red-500/30';
      case 'medium': return 'bg-yellow-500/20 text-yellow-600 border-yellow-500/30';
      case 'low': return 'bg-blue-500/20 text-blue-600 border-blue-500/30';
      default: return 'bg-gray-500/20 text-gray-600 border-gray-500/30';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'description': return '📝';
      case 'technologies': return '⚙️';
      case 'structure': return '🏗️';
      case 'seo': return '🔍';
      case 'content': return '✍️';
      default: return '💡';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600';
    if (score >= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const handleApply = () => {
    const improvements: any = {};
    
    if (selectedImprovements.description) {
      improvements.description = review.improved_description;
    }
    if (selectedImprovements.short_description) {
      improvements.short_description = review.improved_short_description;
    }
    if (selectedImprovements.technologies) {
      improvements.technologies = review.suggested_technologies;
    }

    onApplyImprovements(improvements);
    onOpenChange(false);
  };

  const hasSelectedImprovements = Object.values(selectedImprovements).some(v => v);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Sparkles className="w-6 h-6 text-primary" />
            Révision IA du Projet
          </DialogTitle>
          <DialogDescription>
            Analyse complète et suggestions d'améliorations personnalisées
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-[70vh] pr-4">
          <div className="space-y-6">
            {/* Score Global */}
            <Card className="p-6 bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold mb-1">Score de Qualité</h3>
                  <p className="text-sm text-muted-foreground">Évaluation globale du projet</p>
                </div>
                <div className={`text-6xl font-bold ${getScoreColor(review.overall_score)}`}>
                  {review.overall_score}/10
                </div>
              </div>
            </Card>

            {/* Points Forts */}
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                Points Forts
              </h3>
              <div className="space-y-2">
                {review.strengths.map((strength, idx) => (
                  <Card key={idx} className="p-3 bg-green-500/5 border-green-500/20">
                    <p className="text-sm">✓ {strength}</p>
                  </Card>
                ))}
              </div>
            </div>

            <Separator />

            {/* Améliorations Suggérées */}
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Améliorations Suggérées
              </h3>
              <div className="space-y-3">
                {review.improvements.map((improvement, idx) => (
                  <Card key={idx} className="p-4 hover:border-primary/30 transition-colors">
                    <div className="flex items-start gap-3">
                      <div className="text-2xl">{getCategoryIcon(improvement.category)}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className={getPriorityColor(improvement.priority)}>
                            {improvement.priority === 'high' ? 'Priorité Haute' : 
                             improvement.priority === 'medium' ? 'Priorité Moyenne' : 
                             'Priorité Basse'}
                          </Badge>
                          <Badge variant="outline">
                            {improvement.category}
                          </Badge>
                        </div>
                        <p className="text-sm font-medium text-red-600 mb-2 flex items-start gap-1">
                          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                          {improvement.issue}
                        </p>
                        <p className="text-sm text-green-600 flex items-start gap-1">
                          <Lightbulb className="w-4 h-4 mt-0.5 flex-shrink-0" />
                          {improvement.suggestion}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            <Separator />

            {/* Contenu Amélioré */}
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                Contenu Amélioré
              </h3>
              
              <div className="space-y-4">
                {/* Description courte améliorée */}
                <Card className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">Description Courte</h4>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedImprovements.short_description}
                        onChange={(e) => setSelectedImprovements({
                          ...selectedImprovements,
                          short_description: e.target.checked
                        })}
                        className="rounded"
                      />
                      <span className="text-sm">Appliquer</span>
                    </label>
                  </div>
                  <p className="text-sm text-muted-foreground">{review.improved_short_description}</p>
                </Card>

                {/* Description complète améliorée */}
                <Card className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">Description Complète</h4>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedImprovements.description}
                        onChange={(e) => setSelectedImprovements({
                          ...selectedImprovements,
                          description: e.target.checked
                        })}
                        className="rounded"
                      />
                      <span className="text-sm">Appliquer</span>
                    </label>
                  </div>
                  <div className="text-sm text-muted-foreground whitespace-pre-line">
                    {review.improved_description}
                  </div>
                </Card>

                {/* Technologies suggérées */}
                {review.suggested_technologies.length > 0 && (
                  <Card className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">Technologies Suggérées</h4>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedImprovements.technologies}
                          onChange={(e) => setSelectedImprovements({
                            ...selectedImprovements,
                            technologies: e.target.checked
                          })}
                          className="rounded"
                        />
                        <span className="text-sm">Ajouter</span>
                      </label>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {review.suggested_technologies.map((tech, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          + {tech}
                        </Badge>
                      ))}
                    </div>
                  </Card>
                )}
              </div>
            </div>
          </div>
        </ScrollArea>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Fermer
          </Button>
          <Button 
            onClick={handleApply}
            disabled={!hasSelectedImprovements}
            className="gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Appliquer les améliorations sélectionnées
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
