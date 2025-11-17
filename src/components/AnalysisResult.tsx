import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle, AlertCircle, TrendingUp } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export interface AnalysisData {
  sentiment: "positive" | "negative" | "neutral";
  sentimentScore: number;
  isHoax: boolean;
  hoaxConfidence: number;
  timestamp: Date;
  text: string;
  reason: string;
}

interface AnalysisResultProps {
  result: AnalysisData;
}

export const AnalysisResult = ({ result }: AnalysisResultProps) => {
  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case "positive":
        return "bg-success text-success-foreground";
      case "negative":
        return "bg-danger text-danger-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getSentimentLabel = (sentiment: string) => {
    switch (sentiment) {
      case "positive": return "POSITIF";
      case "negative": return "NEGATIF";
      case "neutral": return "NETRAL";
      default: return sentiment.toUpperCase();
    }
  };

  const getHoaxStatus = () => {
    if (result.isHoax) {
      return {
        icon: <AlertTriangle className="h-5 w-5" />,
        label: "Potensi Hoaks Terdeteksi",
        color: "bg-danger text-danger-foreground",
      };
    }
    return {
      icon: <CheckCircle className="h-5 w-5" />,
      label: "Tampak Sah",
      color: "bg-success text-success-foreground",
    };
  };

  const hoaxStatus = getHoaxStatus();

  return (
    <Card className="p-6 space-y-6 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-hover)] transition-all animate-scale-in bg-gradient-to-br from-card to-card/50">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-1">Hasil Analisis</h3>
          <p className="text-sm text-muted-foreground">
            {result.timestamp.toLocaleString('id-ID')}
          </p>
        </div>
        <div className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-secondary/20">
          <TrendingUp className="h-5 w-5 text-primary" />
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">Analisis Sentimen</span>
            <Badge className={`${getSentimentColor(result.sentiment)} animate-scale-in`}>
              {getSentimentLabel(result.sentiment)}
            </Badge>
          </div>
          <Progress value={result.sentimentScore} className="h-2" />
          <p className="text-xs text-muted-foreground">
            Kepercayaan: {result.sentimentScore.toFixed(1)}%
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">Deteksi Hoaks</span>
            <Badge className={`${hoaxStatus.color} animate-scale-in`}>
              <span className="flex items-center gap-1">
                {hoaxStatus.icon}
                {hoaxStatus.label}
              </span>
            </Badge>
          </div>
          <Progress value={result.hoaxConfidence} className="h-2" />
          <p className="text-xs text-muted-foreground">
            Kepercayaan: {result.hoaxConfidence.toFixed(1)}%
          </p>
        </div>
      </div>

      <div className={`p-4 rounded-lg border animate-fade-in ${
        result.isHoax 
          ? 'bg-danger/10 border-danger/20' 
          : 'bg-success/10 border-success/20'
      }`}>
        <div className="flex items-start gap-3">
          {result.isHoax ? (
            <AlertCircle className="h-5 w-5 text-danger mt-0.5 flex-shrink-0" />
          ) : (
            <CheckCircle className="h-5 w-5 text-success mt-0.5 flex-shrink-0" />
          )}
          <div>
            <h4 className={`text-sm font-medium mb-1 ${
              result.isHoax ? 'text-danger' : 'text-success'
            }`}>
              {result.isHoax ? 'Peringatan' : 'Informasi'}
            </h4>
            <p className="text-xs text-foreground/80 mb-2">
              {result.reason}
            </p>
            {result.isHoax && (
              <p className="text-xs text-foreground/60 italic">
                Harap verifikasi dari sumber terpercaya sebelum membagikan.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-border">
        <p className="text-sm text-foreground/70 line-clamp-3">{result.text}</p>
      </div>
    </Card>
  );
};
