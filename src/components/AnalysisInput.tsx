import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Search, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface AnalysisInputProps {
  onAnalyze: (text: string) => void;
  isAnalyzing: boolean;
}

export const AnalysisInput = ({ onAnalyze, isAnalyzing }: AnalysisInputProps) => {
  const [text, setText] = useState("");

  const handleAnalyze = () => {
    if (!text.trim()) {
      toast.error("Mohon masukkan teks untuk dianalisis");
      return;
    }
    onAnalyze(text);
  };

  return (
    <Card className="p-6 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-hover)] transition-all hover-scale bg-gradient-to-br from-card to-card/50">
      <div className="space-y-4">
        <div>
          <label htmlFor="analysis-text" className="text-sm font-medium text-foreground mb-2 block">
            Masukkan teks untuk analisis
          </label>
          <Textarea
            id="analysis-text"
            placeholder="Tempel teks media sosial, konten berita, atau teks apapun yang ingin Anda analisis untuk sentimen dan deteksi hoaks..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-[150px] resize-none border-border/50 focus:border-primary transition-colors"
            disabled={isAnalyzing}
          />
        </div>
        <Button
          onClick={handleAnalyze}
          disabled={isAnalyzing}
          className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-all hover:shadow-[var(--shadow-glow)] hover:scale-[1.02]"
          size="lg"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Menganalisis...
            </>
          ) : (
            <>
              <Search className="mr-2 h-4 w-4" />
              Analisis Teks
            </>
          )}
        </Button>
      </div>
    </Card>
  );
};
