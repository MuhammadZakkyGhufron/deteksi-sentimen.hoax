import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, AlertTriangle, CheckCircle } from "lucide-react";
import { AnalysisData } from "./AnalysisResult";

interface RecentAnalysesProps {
  analyses: AnalysisData[];
}

export const RecentAnalyses = ({ analyses }: RecentAnalysesProps) => {
  const getSentimentLabel = (sentiment: string) => {
    switch (sentiment) {
      case "positive": return "Positif";
      case "negative": return "Negatif";
      case "neutral": return "Netral";
      default: return sentiment;
    }
  };

  return (
    <Card className="p-6 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-hover)] transition-all bg-gradient-to-br from-card to-card/50">
      <div className="flex items-center gap-2 mb-6">
        <Clock className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-semibold text-foreground">Analisis Terbaru</h2>
      </div>

      <div className="space-y-3">
        {analyses.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            Belum ada analisis. Mulai dengan menganalisis teks di atas.
          </p>
        ) : (
          analyses.slice(0, 5).map((analysis, index) => (
            <div
              key={index}
              className="p-4 rounded-lg border border-border/50 hover:border-primary/50 transition-all hover-scale bg-gradient-to-br from-background to-muted/20"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge
                    variant={
                      analysis.sentiment === "positive"
                        ? "default"
                        : analysis.sentiment === "negative"
                        ? "destructive"
                        : "secondary"
                    }
                    className="animate-scale-in"
                  >
                    {getSentimentLabel(analysis.sentiment)}
                  </Badge>
                  {analysis.isHoax ? (
                    <Badge variant="destructive" className="gap-1 animate-scale-in">
                      <AlertTriangle className="h-3 w-3" />
                      Hoaks
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="gap-1 bg-success/10 text-success border-success/20 animate-scale-in">
                      <CheckCircle className="h-3 w-3" />
                      Terverifikasi
                    </Badge>
                  )}
                </div>
                <span className="text-xs text-muted-foreground">
                  {analysis.timestamp.toLocaleTimeString('id-ID')}
                </span>
              </div>
              <p className="text-sm text-foreground/70 line-clamp-2">
                {analysis.text}
              </p>
            </div>
          ))
        )}
      </div>
    </Card>
  );
};
