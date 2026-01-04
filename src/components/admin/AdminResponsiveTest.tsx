import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Eye, Edit, Trash2, Plus, Smartphone, Tablet, Monitor } from "lucide-react";

const AdminResponsiveTest = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState<"mobile" | "tablet" | "desktop">("desktop");

  // Données de test
  const testData = Array.from({ length: 10 }, (_, i) => ({
    id: i + 1,
    name: `Élément ${i + 1}`,
    category: ["Web", "Mobile", "Design"][i % 3],
    status: ["En cours", "Terminé", "En attente"][i % 3],
    priority: ["Haute", "Moyenne", "Basse"][i % 3],
    date: new Date(2024, 0, i + 1).toLocaleDateString('fr-FR'),
    email: `test${i + 1}@example.com`,
    description: `Description détaillée de l'élément ${i + 1}`,
  }));

  const stats = [
    { title: "Total", value: "42", icon: Monitor, color: "text-blue-500", bgColor: "bg-blue-500/10" },
    { title: "En cours", value: "12", icon: Smartphone, color: "text-yellow-500", bgColor: "bg-yellow-500/10" },
    { title: "Terminés", value: "28", icon: Tablet, color: "text-green-500", bgColor: "bg-green-500/10" },
    { title: "En attente", value: "2", icon: Eye, color: "text-red-500", bgColor: "bg-red-500/10" },
  ];

  return (
    <div className="space-y-6">
      {/* Header avec info */}
      <div className="bg-gradient-to-r from-primary/10 to-secondary/10 p-4 sm:p-6 rounded-lg border border-primary/20">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">🧪 Test Responsive</h1>
        <p className="text-sm sm:text-base text-muted-foreground mb-4">
          Cette page teste tous les composants responsive de l'admin
        </p>

        <div className="flex flex-wrap gap-2">
          <Button
            variant={selectedSize === "mobile" ? "default" : "outline"}
            onClick={() => setSelectedSize("mobile")}
            size="sm"
          >
            <Smartphone className="w-4 h-4 mr-2" />
            Mobile
          </Button>
          <Button
            variant={selectedSize === "tablet" ? "default" : "outline"}
            onClick={() => setSelectedSize("tablet")}
            size="sm"
          >
            <Tablet className="w-4 h-4 mr-2" />
            Tablette
          </Button>
          <Button
            variant={selectedSize === "desktop" ? "default" : "outline"}
            onClick={() => setSelectedSize("desktop")}
            size="sm"
          >
            <Monitor className="w-4 h-4 mr-2" />
            Desktop
          </Button>
        </div>
      </div>

      {/* Stats Cards - Test responsive grid */}
      <div>
        <h2 className="text-xl font-bold mb-4">📊 Cards Responsive (1 col mobile → 2 col tablet → 4 col desktop)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <Card key={idx}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                      <h3 className="text-2xl sm:text-3xl font-bold mt-2">{stat.value}</h3>
                    </div>
                    <div className={`p-3 rounded-full ${stat.bgColor}`}>
                      <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Table avec scroll horizontal */}
      <Card>
        <CardHeader>
          <CardTitle>📋 Table Responsive avec Scroll Horizontal</CardTitle>
          <CardDescription>
            Sur mobile, la table a un scroll horizontal. Sur desktop, tout est visible.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto -mx-6 px-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[100px]">ID</TableHead>
                  <TableHead className="min-w-[150px]">Nom</TableHead>
                  <TableHead className="min-w-[200px]">Email</TableHead>
                  <TableHead className="min-w-[120px]">Catégorie</TableHead>
                  <TableHead className="min-w-[120px]">Statut</TableHead>
                  <TableHead className="min-w-[100px]">Priorité</TableHead>
                  <TableHead className="min-w-[100px]">Date</TableHead>
                  <TableHead className="min-w-[150px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {testData.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">#{item.id}</TableCell>
                    <TableCell>{item.name}</TableCell>
                    <TableCell className="text-sm">{item.email}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{item.category}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          item.status === "Terminé"
                            ? "default"
                            : item.status === "En cours"
                            ? "secondary"
                            : "outline"
                        }
                      >
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          item.priority === "Haute"
                            ? "destructive"
                            : item.priority === "Moyenne"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {item.priority}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">{item.date}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 sm:gap-2">
                        <Button variant="ghost" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Boutons responsive */}
      <Card>
        <CardHeader>
          <CardTitle>🔘 Boutons Responsive</CardTitle>
          <CardDescription>
            Texte masqué sur mobile, visible sur desktop. Icônes toujours visibles.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button size="sm">
              <Plus className="w-4 h-4 mr-0 sm:mr-2" />
              <span className="hidden sm:inline">Nouveau</span>
              <span className="sm:hidden">+</span>
            </Button>
            <Button variant="outline" size="sm">
              <Eye className="w-4 h-4 mr-0 sm:mr-2" />
              <span className="hidden sm:inline">Voir les détails</span>
            </Button>
            <Button variant="secondary" size="sm">
              <Edit className="w-4 h-4 mr-0 sm:mr-2" />
              <span className="hidden sm:inline">Modifier</span>
            </Button>
            <Button variant="destructive" size="sm">
              <Trash2 className="w-4 h-4 mr-0 sm:mr-2" />
              <span className="hidden sm:inline">Supprimer</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Dialog responsive */}
      <Card>
        <CardHeader>
          <CardTitle>💬 Dialog/Modal Responsive</CardTitle>
          <CardDescription>
            Le dialog prend 95% de la largeur sur mobile, taille normale sur desktop
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Ouvrir le Dialog
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[95vh] overflow-y-auto w-[95vw] sm:w-full">
              <DialogHeader>
                <DialogTitle className="text-base sm:text-lg">Formulaire Responsive</DialogTitle>
                <DialogDescription className="text-xs sm:text-sm">
                  Testez le redimensionnement de votre navigateur
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Grid 2 colonnes */}
                <div>
                  <h3 className="font-semibold mb-3 text-sm sm:text-base">Grid 2 colonnes (1 mobile → 2 desktop)</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs sm:text-sm">Nom</Label>
                      <Input placeholder="Votre nom" className="text-sm" />
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Prénom</Label>
                      <Input placeholder="Votre prénom" className="text-sm" />
                    </div>
                  </div>
                </div>

                {/* Grid 3 colonnes */}
                <div>
                  <h3 className="font-semibold mb-3 text-sm sm:text-base">
                    Grid 3 colonnes (1 mobile → 2 tablet → 3 desktop)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-xs sm:text-sm">Catégorie</Label>
                      <Select>
                        <SelectTrigger className="text-sm">
                          <SelectValue placeholder="Choisir" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="web">Web</SelectItem>
                          <SelectItem value="mobile">Mobile</SelectItem>
                          <SelectItem value="design">Design</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Statut</Label>
                      <Select>
                        <SelectTrigger className="text-sm">
                          <SelectValue placeholder="Choisir" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="new">Nouveau</SelectItem>
                          <SelectItem value="progress">En cours</SelectItem>
                          <SelectItem value="done">Terminé</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Priorité</Label>
                      <Select>
                        <SelectTrigger className="text-sm">
                          <SelectValue placeholder="Choisir" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Basse</SelectItem>
                          <SelectItem value="medium">Moyenne</SelectItem>
                          <SelectItem value="high">Haute</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Textarea */}
                <div>
                  <Label className="text-xs sm:text-sm">Description</Label>
                  <Textarea
                    placeholder="Entrez une description détaillée..."
                    rows={4}
                    className="text-sm"
                  />
                </div>

                {/* Boutons responsive */}
                <div className="flex flex-col sm:flex-row justify-end gap-2 pt-4 border-t">
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="w-full sm:w-auto">
                    Annuler
                  </Button>
                  <Button className="w-full sm:w-auto">
                    Enregistrer
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      {/* Guide de test */}
      <Card className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-green-500/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            ✅ Comment tester
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-start gap-2">
            <Smartphone className="w-5 h-5 mt-0.5 text-blue-500 flex-shrink-0" />
            <div>
              <strong>Mobile (&lt; 640px) :</strong> Réduisez votre navigateur. Les tables scrollent horizontalement,
              les grids passent en 1 colonne, les boutons n'affichent que les icônes.
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Tablet className="w-5 h-5 mt-0.5 text-yellow-500 flex-shrink-0" />
            <div>
              <strong>Tablette (640px - 1024px) :</strong> Les grids passent en 2 colonnes,
              les textes des boutons réapparaissent.
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Monitor className="w-5 h-5 mt-0.5 text-green-500 flex-shrink-0" />
            <div>
              <strong>Desktop (&gt; 1024px) :</strong> Tout est visible, les grids en 3 colonnes maximum,
              aucun scroll nécessaire.
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminResponsiveTest;
