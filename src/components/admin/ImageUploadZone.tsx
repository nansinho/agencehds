import { useState, useCallback } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface ImageUploadZoneProps {
  value: string[];
  onChange: (images: string[]) => void;
  label?: string;
  maxImages?: number;
}

export const ImageUploadZone = ({ 
  value, 
  onChange, 
  label = "Images",
  maxImages = 10 
}: ImageUploadZoneProps) => {
  const [urlInput, setUrlInput] = useState("");

  const handleAddUrl = useCallback(() => {
    if (!urlInput.trim()) return;
    
    if (value.length >= maxImages) {
      toast.error(`Maximum ${maxImages} images autorisées`);
      return;
    }

    onChange([...value, urlInput.trim()]);
    setUrlInput("");
    toast.success("Image ajoutée");
  }, [urlInput, value, maxImages, onChange]);

  const handleRemove = useCallback((index: number) => {
    const newImages = value.filter((_, i) => i !== index);
    onChange(newImages);
    toast.success("Image supprimée");
  }, [value, onChange]);

  return (
    <div className="space-y-4">
      <Label>{label}</Label>
      
      {/* URL Input */}
      <div className="flex gap-2">
        <Input
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="https://exemple.com/image.jpg ou /src/assets/image.jpg"
          onKeyPress={(e) => e.key === "Enter" && handleAddUrl()}
        />
        <Button type="button" onClick={handleAddUrl} variant="secondary">
          <Upload className="w-4 h-4 mr-2" />
          Ajouter
        </Button>
      </div>

      {/* Image Grid */}
      {value.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {value.map((image, index) => (
            <Card key={index} className="relative group overflow-hidden">
              <div className="aspect-video bg-muted flex items-center justify-center">
                {image ? (
                  <img 
                    src={image} 
                    alt={`Image ${index + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ddd' width='100' height='100'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999' font-size='14'%3EErreur%3C/text%3E%3C/svg%3E";
                    }}
                  />
                ) : (
                  <ImageIcon className="w-8 h-8 text-muted-foreground" />
                )}
              </div>
              
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => handleRemove(index)}
              >
                <X className="w-4 h-4" />
              </Button>
              
              <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs p-2 truncate opacity-0 group-hover:opacity-100 transition-opacity">
                {image}
              </div>
            </Card>
          ))}
        </div>
      )}

      {value.length === 0 && (
        <Card className="p-8 border-dashed">
          <div className="text-center text-muted-foreground">
            <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Aucune image ajoutée</p>
            <p className="text-xs mt-1">Ajoutez des URLs d'images ci-dessus</p>
          </div>
        </Card>
      )}

      <p className="text-xs text-muted-foreground">
        {value.length}/{maxImages} images • Accepte les URLs ou chemins vers /src/assets/
      </p>
    </div>
  );
};
