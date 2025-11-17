import { useState } from "react";
import { AnalysisInput } from "@/components/AnalysisInput";
import { AnalysisResult, AnalysisData } from "@/components/AnalysisResult";
import { StatsCard } from "@/components/StatsCard";
import { RecentAnalyses } from "@/components/RecentAnalyses";
import { NewsFeed } from "@/components/NewsFeed";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Shield, TrendingUp, AlertTriangle, Activity, Download, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const Index = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentResult, setCurrentResult] = useState<AnalysisData | null>(null);
  const [analyses, setAnalyses] = useState<AnalysisData[]>([]);

  const analyzeWithAI = async (text: string): Promise<AnalysisData> => {
    const response = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-content`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    const aiResult = await response.json();
    
    return {
      sentiment: aiResult.sentiment,
      sentimentScore: aiResult.sentimentScore,
      isHoax: aiResult.isHoax,
      hoaxConfidence: aiResult.hoaxConfidence,
      timestamp: new Date(),
      text,
      reason: aiResult.reason,
    };
  };

  const handleAnalyze = async (text: string) => {
    setIsAnalyzing(true);
    try {
      const result = await analyzeWithAI(text);
      setCurrentResult(result);
      setAnalyses((prev) => [result, ...prev]);
      
      if (result.isHoax) {
        toast.error("Potensi Hoaks Terdeteksi!", {
          description: "Konten ini mungkin mengandung misinformasi.",
        });
      } else {
        toast.success("Analisis Selesai", {
          description: `Sentimen: ${result.sentiment === "positive" ? "Positif" : result.sentiment === "negative" ? "Negatif" : "Netral"}`,
        });
      }
    } catch (error) {
      toast.error("Analisis Gagal", {
        description: "Silakan coba lagi nanti.",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(analyses, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `analisis-sentimen-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Data berhasil diekspor");
  };

  const handleClearAll = () => {
    setAnalyses([]);
    setCurrentResult(null);
    toast.success("Semua data berhasil dihapus");
  };

  const totalAnalyses = analyses.length;
  const hoaxCount = analyses.filter((a) => a.isHoax).length;
  const positiveCount = analyses.filter((a) => a.sentiment === "positive").length;
  const hoaxRate = totalAnalyses > 0 ? ((hoaxCount / totalAnalyses) * 100).toFixed(1) : "0";

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-xl sticky top-0 z-50 animate-fade-in">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-br from-primary to-secondary shadow-[var(--shadow-glow)] hover:scale-105 transition-transform">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  SentimentGuard
                </h1>
                <p className="text-sm text-muted-foreground">
                  Pemantauan Media Sosial Berbasis AI
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {analyses.length > 0 && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExport}
                    className="gap-2 hover-scale"
                  >
                    <Download className="h-4 w-4" />
                    <span className="hidden sm:inline">Ekspor</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleClearAll}
                    className="gap-2 hover-scale text-danger hover:text-danger"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="hidden sm:inline">Hapus Semua</span>
                  </Button>
                </>
              )}
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 animate-fade-in">
          <StatsCard
            title="Total Analisis"
            value={totalAnalyses}
            icon={Activity}
            description="Semua analisis yang dilakukan"
          />
          <StatsCard
            title="Tingkat Deteksi Hoaks"
            value={`${hoaxRate}%`}
            icon={AlertTriangle}
            trend={{
              value: 5.2,
              isPositive: false,
            }}
            description="Misinformasi terdeteksi"
          />
          <StatsCard
            title="Sentimen Positif"
            value={positiveCount}
            icon={TrendingUp}
            trend={{
              value: 12.5,
              isPositive: true,
            }}
            description="Konten positif terdeteksi"
          />
          <StatsCard
            title="Akurasi Model AI"
            value="Real-time"
            icon={Shield}
            description="Ditenagai Google Gemini AI"
          />
        </div>

        {/* Analysis Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2 space-y-6">
            <AnalysisInput onAnalyze={handleAnalyze} isAnalyzing={isAnalyzing} />
            
            {currentResult && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <AnalysisResult result={currentResult} />
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <RecentAnalyses analyses={analyses} />
          </div>
        </div>

        {/* News Feed Section */}
        <div className="animate-fade-in">
          <NewsFeed onAnalyzeNews={handleAnalyze} />
        </div>

        {/* Footer Info */}
        <div className="mt-12 p-6 rounded-xl border border-border bg-gradient-to-br from-card to-card/50 hover:shadow-[var(--shadow-hover)] transition-all hover-scale">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-2">
                Tentang Sistem Ini
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                SentimentGuard menggunakan teknologi AI terkini (Google Gemini) untuk menganalisis 
                konten media sosial dan berita dalam bahasa Indonesia. Sistem ini mampu membedakan 
                antara berita negatif yang legitimate dari sumber kredibel dengan konten hoaks yang 
                tidak terverifikasi. Analisis dilakukan secara real-time dengan mempertimbangkan konteks, 
                sumber, dan kredibilitas informasi.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
