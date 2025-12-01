import { useEffect, useState } from "react";

export const ReadingProgress = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const article = document.querySelector('.article-content') as HTMLElement;
      if (!article) return;

      const articleTop = article.getBoundingClientRect().top + window.pageYOffset;
      const articleHeight = article.offsetHeight;
      const windowHeight = window.innerHeight;
      const scrolled = window.pageYOffset;

      // Calculate progress based on article position
      const articleScrolled = Math.max(0, scrolled - articleTop + windowHeight);
      const totalScrollable = articleHeight + windowHeight;
      const percentage = Math.min(100, (articleScrolled / totalScrollable) * 100);

      setProgress(percentage);
    };

    window.addEventListener('scroll', updateProgress);
    updateProgress(); // Initial calculation

    return () => window.removeEventListener('scroll', updateProgress);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] h-1 bg-transparent pointer-events-none">
      <div
        className="h-full bg-gradient-to-r from-primary via-primary/90 to-primary/70 transition-all duration-150 ease-out shadow-lg"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
};
