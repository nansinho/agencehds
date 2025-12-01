import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { List, Hash } from "lucide-react";

interface TocItem {
  id: string;
  text: string;
}

interface TableOfContentsProps {
  content: string;
}

export const TableOfContents = ({ content }: TableOfContentsProps) => {
  const [tocItems, setTocItems] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    // Parse HTML to extract H2 headings
    const parser = new DOMParser();
    const doc = parser.parseFromString(content, 'text/html');
    const h2Elements = doc.querySelectorAll('h2');
    
    const items: TocItem[] = [];
    h2Elements.forEach((h2, index) => {
      const text = h2.textContent || '';
      // Create a slug from the text
      const id = `section-${index}-${text.toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .substring(0, 50)}`;
      
      items.push({ id, text });
    });
    
    setTocItems(items);

    // Add IDs to actual H2 elements in DOM with retry logic
    const addIdsToHeadings = () => {
      const articleContent = document.querySelector('.article-content');
      if (articleContent) {
        const h2InDom = articleContent.querySelectorAll('h2');
        if (h2InDom.length === items.length) {
          h2InDom.forEach((h2, index) => {
            h2.id = items[index].id;
            h2.style.scrollMarginTop = '100px';
          });
          return true;
        }
      }
      return false;
    };

    // Try immediately
    if (!addIdsToHeadings()) {
      // Retry after a short delay
      const timeout = setTimeout(() => {
        addIdsToHeadings();
      }, 200);
      return () => clearTimeout(timeout);
    }
  }, [content]);

  useEffect(() => {
    // Track which section is currently in view
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-100px 0px -80% 0px'
      }
    );

    // Observe all H2 elements
    const articleContent = document.querySelector('.article-content');
    if (articleContent) {
      const h2Elements = articleContent.querySelectorAll('h2[id]');
      h2Elements.forEach((h2) => observer.observe(h2));
    }

    return () => observer.disconnect();
  }, [tocItems]);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  if (tocItems.length === 0) {
    return null;
  }

  return (
    <Card className="mb-8 sticky top-24 bg-card/95 backdrop-blur-sm border-2">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <List className="w-5 h-5 text-primary" />
          Sommaire
        </CardTitle>
      </CardHeader>
      <CardContent>
        <nav>
          <ul className="space-y-2">
            {tocItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => scrollToSection(item.id)}
                  className={`text-left w-full px-3 py-2 rounded-md transition-all text-sm hover:bg-primary/10 hover:text-primary flex items-center gap-2 ${
                    activeId === item.id
                      ? 'bg-primary/10 text-primary font-semibold border-l-2 border-primary'
                      : 'text-muted-foreground border-l-2 border-transparent'
                  }`}
                >
                  <Hash className="w-4 h-4 flex-shrink-0" />
                  <span className="flex-1">{item.text}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </CardContent>
    </Card>
  );
};
