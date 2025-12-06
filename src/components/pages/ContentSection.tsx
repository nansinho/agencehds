import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import DOMPurify from "dompurify";

interface ContentSectionProps {
  content: string;
  title: string;
}

const ContentSection = ({ content, title }: ContentSectionProps) => {
  const cleanContent = (htmlContent: string): string => {
    if (!htmlContent) return "";
    return htmlContent
      .replace(/```html\s*/gi, "")
      .replace(/```\s*/g, "")
      .replace(/^\s*html\s*/gim, "")
      .replace(/style="[^"]*"/gi, "")
      .replace(/class="[^"]*"/gi, "");
  };

  return (
    <section className="py-24">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="inline-block text-primary text-sm font-semibold tracking-wider uppercase mb-4">
            En Savoir Plus
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            {title}
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <Card className="bg-card border-border overflow-hidden max-w-5xl mx-auto">
            <CardContent className="p-8 md:p-12">
              <div 
                className="prose prose-lg max-w-none
                  prose-headings:text-foreground prose-headings:font-bold
                  prose-h1:text-3xl prose-h1:mt-10 prose-h1:mb-6 prose-h1:text-primary prose-h1:border-b prose-h1:border-border prose-h1:pb-4
                  prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-5 prose-h2:text-primary prose-h2:border-b prose-h2:border-border/50 prose-h2:pb-3
                  prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-4 prose-h3:text-foreground
                  prose-p:text-muted-foreground prose-p:leading-relaxed prose-p:mb-5
                  prose-li:text-muted-foreground prose-li:leading-relaxed
                  prose-strong:text-foreground prose-strong:font-semibold
                  prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                  prose-ul:space-y-2 prose-ul:my-5
                  prose-ol:space-y-2 prose-ol:my-5
                  prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:pl-6 prose-blockquote:italic prose-blockquote:text-muted-foreground
                  prose-code:bg-secondary prose-code:px-2 prose-code:py-1 prose-code:rounded prose-code:text-sm
                  prose-pre:bg-secondary prose-pre:p-4 prose-pre:rounded-xl
                  prose-img:rounded-xl prose-img:shadow-lg"
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(cleanContent(content)) }}
              />
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  );
};

export default ContentSection;
