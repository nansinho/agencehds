import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";

interface TechnologyBadgesProps {
  technologies: string[];
  onRemove?: (tech: string) => void;
  editable?: boolean;
}

const POPULAR_TECHNOLOGIES = [
  // Frontend
  { name: "React", color: "bg-blue-500/20 text-blue-400 border-blue-400/50 shadow-[0_0_10px_rgba(59,130,246,0.3)]" },
  { name: "Vue.js", color: "bg-green-500/20 text-green-400 border-green-400/50 shadow-[0_0_10px_rgba(34,197,94,0.3)]" },
  { name: "TypeScript", color: "bg-blue-600/20 text-blue-400 border-blue-400/50 shadow-[0_0_10px_rgba(37,99,235,0.3)]" },
  { name: "Tailwind CSS", color: "bg-cyan-500/20 text-cyan-400 border-cyan-400/50 shadow-[0_0_10px_rgba(6,182,212,0.3)]" },
  { name: "Next.js", color: "bg-gray-300/20 text-gray-200 border-gray-300/50 shadow-[0_0_10px_rgba(209,213,219,0.3)]" },
  
  // Backend
  { name: "Node.js", color: "bg-green-600/20 text-green-400 border-green-400/50 shadow-[0_0_10px_rgba(22,163,74,0.3)]" },
  { name: "Python", color: "bg-yellow-500/20 text-yellow-400 border-yellow-400/50 shadow-[0_0_10px_rgba(234,179,8,0.3)]" },
  { name: "PHP", color: "bg-purple-600/20 text-purple-400 border-purple-400/50 shadow-[0_0_10px_rgba(147,51,234,0.3)]" },
  { name: "WordPress", color: "bg-blue-600/20 text-blue-400 border-blue-400/50 shadow-[0_0_10px_rgba(37,99,235,0.3)]" },
  
  // Database
  { name: "PostgreSQL", color: "bg-blue-500/20 text-blue-400 border-blue-400/50 shadow-[0_0_10px_rgba(59,130,246,0.3)]" },
  { name: "MySQL", color: "bg-orange-500/20 text-orange-400 border-orange-400/50 shadow-[0_0_10px_rgba(249,115,22,0.3)]" },
  { name: "MongoDB", color: "bg-green-700/20 text-green-400 border-green-400/50 shadow-[0_0_10px_rgba(21,128,61,0.3)]" },
  { name: "Supabase", color: "bg-emerald-600/20 text-emerald-400 border-emerald-400/50 shadow-[0_0_10px_rgba(5,150,105,0.3)]" },
  
  // AI & Tools
  { name: "OpenAI", color: "bg-green-500/20 text-green-400 border-green-400/50 shadow-[0_0_10px_rgba(34,197,94,0.3)]" },
  { name: "Lovable AI", color: "bg-pink-500/20 text-pink-400 border-pink-400/50 shadow-[0_0_10px_rgba(236,72,153,0.3)]" },
  { name: "Stripe", color: "bg-purple-500/20 text-purple-400 border-purple-400/50 shadow-[0_0_10px_rgba(168,85,247,0.3)]" },
  { name: "WooCommerce", color: "bg-purple-600/20 text-purple-400 border-purple-400/50 shadow-[0_0_10px_rgba(147,51,234,0.3)]" },
];

export const TechnologyBadges = ({ technologies, onRemove, editable = false }: TechnologyBadgesProps) => {
  const getTechColor = (tech: string): string => {
    const found = POPULAR_TECHNOLOGIES.find(t => 
      t.name.toLowerCase() === tech.toLowerCase()
    );
    return found?.color || "bg-gray-500/20 text-gray-300 border-gray-400/50 shadow-[0_0_10px_rgba(156,163,175,0.3)]";
  };

  return (
    <div className="flex flex-wrap gap-2">
      {technologies.map((tech, index) => (
        <Badge
          key={index}
          variant="outline"
          className={`${getTechColor(tech)} px-2 py-0.5 text-xs font-semibold transition-all duration-200 hover:scale-110 hover:brightness-125`}
        >
          {tech}
          {editable && onRemove && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onRemove(tech);
              }}
              className="ml-2 hover:text-destructive transition-colors"
              type="button"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </Badge>
      ))}
    </div>
  );
};

export const TechnologySelector = ({ 
  onSelect 
}: { 
  onSelect: (tech: string) => void 
}) => {
  return (
    <div className="space-y-4">
      <h4 className="text-sm font-medium text-muted-foreground">Technologies populaires</h4>
      <div className="flex flex-wrap gap-2">
        {POPULAR_TECHNOLOGIES.map((tech) => (
          <Badge
            key={tech.name}
            variant="outline"
            className={`${tech.color} px-2 py-0.5 text-xs cursor-pointer hover:scale-110 hover:brightness-125 transition-all duration-200 font-semibold`}
            onClick={() => onSelect(tech.name)}
          >
            {tech.name}
          </Badge>
        ))}
      </div>
    </div>
  );
};
