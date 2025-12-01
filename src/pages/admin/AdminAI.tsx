import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AIContentGenerator } from "@/components/admin/AIContentGenerator";
import { AIOrderAnalysis } from "@/components/admin/AIOrderAnalysis";
import { AIPricingSuggestions } from "@/components/admin/AIPricingSuggestions";
import { Sparkles, TrendingUp, Zap } from "lucide-react";

const AdminAI = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Fonctionnalités IA</h1>
        <p className="text-muted-foreground mt-2">
          Utilisez l'intelligence artificielle pour optimiser votre business
        </p>
      </div>

      <Tabs defaultValue="content" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-secondary">
          <TabsTrigger
            value="content"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            <Sparkles className="h-4 w-4 mr-2" />
            Contenu Blog
          </TabsTrigger>
          <TabsTrigger
            value="analysis"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            Analyse Données
          </TabsTrigger>
          <TabsTrigger
            value="pricing"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            <Zap className="h-4 w-4 mr-2" />
            Suggestions Prix
          </TabsTrigger>
        </TabsList>

        <TabsContent value="content" className="mt-6">
          <AIContentGenerator />
        </TabsContent>

        <TabsContent value="analysis" className="mt-6">
          <AIOrderAnalysis />
        </TabsContent>

        <TabsContent value="pricing" className="mt-6">
          <AIPricingSuggestions />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminAI;