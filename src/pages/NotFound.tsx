import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-center space-y-6 p-8 animate-fade-in">
        <div className="flex justify-center mb-4">
          <div className="p-4 rounded-full bg-warning/10">
            <AlertCircle className="w-16 h-16 text-warning" />
          </div>
        </div>
        <h1 className="text-6xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">404</h1>
        <p className="text-xl text-muted-foreground">Ups! Halaman tidak ditemukan</p>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Halaman yang Anda cari tidak ada atau telah dipindahkan.
        </p>
        <Link to="/">
          <Button variant="default" size="lg" className="mt-4 bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-all hover-scale">
            Kembali ke Beranda
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
