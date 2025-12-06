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
                className="city-content max-w-none text-muted-foreground leading-relaxed
                  [&>h1]:text-3xl [&>h1]:font-bold [&>h1]:text-primary [&>h1]:mt-10 [&>h1]:mb-6 [&>h1]:border-b [&>h1]:border-border [&>h1]:pb-4
                  [&>h2]:text-2xl [&>h2]:font-bold [&>h2]:text-primary [&>h2]:mt-10 [&>h2]:mb-5 [&>h2]:border-b [&>h2]:border-border/50 [&>h2]:pb-3
                  [&>h3]:text-xl [&>h3]:font-semibold [&>h3]:text-foreground [&>h3]:mt-8 [&>h3]:mb-4
                  [&>h4]:text-lg [&>h4]:font-semibold [&>h4]:text-foreground [&>h4]:mt-6 [&>h4]:mb-3
                  [&>p]:mb-6 [&>p]:leading-relaxed
                  [&>ul]:my-6 [&>ul]:pl-6 [&>ul]:list-disc [&>ul]:space-y-3
                  [&>ol]:my-6 [&>ol]:pl-6 [&>ol]:list-decimal [&>ol]:space-y-3
                  [&_li]:leading-relaxed
                  [&>strong]:text-foreground [&>strong]:font-semibold
                  [&_strong]:text-foreground [&_strong]:font-semibold
                  [&>a]:text-primary [&>a]:underline [&>a]:underline-offset-4 hover:[&>a]:text-primary/80
                  [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-primary/80
                  [&>blockquote]:border-l-4 [&>blockquote]:border-primary [&>blockquote]:pl-6 [&>blockquote]:py-2 [&>blockquote]:my-6 [&>blockquote]:italic [&>blockquote]:text-muted-foreground
                  [&>hr]:my-8 [&>hr]:border-border"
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
