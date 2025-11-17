import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Newspaper, RefreshCw, ExternalLink, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface NewsArticle {
  title: string;
  description: string;
  url: string;
  urlToImage: string;
  publishedAt: string;
  source: {
    name: string;
  };
}

interface NewsFeedProps {
  onAnalyzeNews: (text: string) => void;
}

export const NewsFeed = ({ onAnalyzeNews }: NewsFeedProps) => {
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState("general");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [intervalMs, setIntervalMs] = useState(300000);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const categories = [
    { id: "general", label: "Umum" },
    { id: "business", label: "Bisnis" },
    { id: "technology", label: "Teknologi" },
    { id: "sports", label: "Olahraga" },
    { id: "entertainment", label: "Hiburan" },
    { id: "health", label: "Kesehatan" },
    { id: "science", label: "Sains" },
  ];

  const fetchNews = async (selectedCategory: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('fetch-news', {
        body: { 
          category: selectedCategory,
          country: 'id',
          pageSize: 10
        }
      });

      if (error) throw error;

      if (data.articles && data.articles.length > 0) {
        setNews(data.articles);
        setLastUpdated(new Date());
        toast.success("Berita berhasil dimuat");
      } else {
        setLastUpdated(new Date());
        toast.info("Tidak ada berita ditemukan");
      }
    } catch (error) {
      console.error('Error fetching news:', error);
      toast.error("Gagal memuat berita");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews(category);
  }, []);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(() => fetchNews(category), intervalMs);
    return () => clearInterval(id);
  }, [autoRefresh, intervalMs, category]);

  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === 'visible') {
        fetchNews(category);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [category]);
  
  const handleCategoryChange = (newCategory: string) => {
    setCategory(newCategory);
    fetchNews(newCategory);
  };

  const handleAnalyzeArticle = (article: NewsArticle) => {
    const textToAnalyze = `${article.title}. ${article.description || ''}`;
    onAnalyzeNews(textToAnalyze);
    toast.info("Menganalisis berita...");
  };

  return (
    <Card className="p-6 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-hover)] transition-all bg-gradient-to-br from-card to-card/50">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Newspaper className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Berita Terkini</h2>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Auto-refresh</span>
            <Switch checked={autoRefresh} onCheckedChange={setAutoRefresh} />
          </div>
          <div className="hidden sm:block">
            <Select value={String(intervalMs)} onValueChange={(v) => setIntervalMs(parseInt(v, 10))}>
              <SelectTrigger className="h-8 w-[120px]">
                <SelectValue placeholder="Interval" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="60000">1 menit</SelectItem>
                <SelectItem value="300000">5 menit</SelectItem>
                <SelectItem value="600000">10 menit</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {lastUpdated && (
            <span className="hidden md:block text-xs text-muted-foreground">
              {new Date(lastUpdated).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchNews(category)}
            disabled={loading}
            className="gap-2 hover-scale"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Muat Ulang
          </Button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map((cat) => (
          <Button
            key={cat.id}
            variant={category === cat.id ? "default" : "outline"}
            size="sm"
            onClick={() => handleCategoryChange(cat.id)}
            disabled={loading}
            className="hover-scale"
          >
            {cat.label}
          </Button>
        ))}
      </div>

      {/* News List */}
      <div className="space-y-4 max-h-[600px] overflow-y-auto">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-3 p-4 rounded-lg border border-border/50">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          ))
        ) : news.length > 0 ? (
          news.map((article, index) => (
            <div
              key={index}
              className="p-4 rounded-lg border border-border/50 hover:border-primary/50 transition-all hover-scale bg-gradient-to-br from-background to-muted/20"
            >
              <div className="flex gap-4">
                {article.urlToImage && (
                  <img
                    src={article.urlToImage}
                    alt={article.title}
                    className="w-24 h-24 object-cover rounded-lg flex-shrink-0"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-semibold text-foreground line-clamp-2">
                      {article.title}
                    </h3>
                  </div>
                  
                  {article.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                      {article.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="secondary" className="text-xs">
                        {article.source.name}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(article.publishedAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleAnalyzeArticle(article)}
                        className="gap-1 hover-scale"
                      >
                        <TrendingUp className="h-3 w-3" />
                        Analisis
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(article.url, '_blank')}
                        className="gap-1 hover-scale"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Baca
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-muted-foreground text-center py-8">
            Tidak ada berita tersedia. Klik "Muat Ulang" untuk mencoba lagi.
          </p>
        )}
      </div>
    </Card>
  );
};
