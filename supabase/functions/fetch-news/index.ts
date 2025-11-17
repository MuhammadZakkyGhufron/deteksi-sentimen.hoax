import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { category = 'general', country = 'id', pageSize = 10 } = await req.json();
    const NEWS_API_KEY = Deno.env.get('NEWS_API_KEY');

    if (!NEWS_API_KEY) {
      throw new Error('NEWS_API_KEY tidak dikonfigurasi');
    }

    console.log('Mengambil berita:', { category, country, pageSize });

    // Strategi hybrid: coba top-headlines dulu, jika gagal gunakan everything endpoint
    const categoryMap: Record<string, string> = {
      general: 'general',
      business: 'business',
      technology: 'technology',
      entertainment: 'entertainment',
      health: 'health',
      science: 'science',
      sports: 'sports',
    };
    
    const mappedCategory = categoryMap[category] || 'general';
    
    // Query keywords untuk fallback everything endpoint
    const queryMap: Record<string, string> = {
      general: 'Indonesia',
      business: 'Indonesia ekonomi bisnis',
      technology: 'Indonesia teknologi',
      entertainment: 'Indonesia hiburan',
      health: 'Indonesia kesehatan',
      science: 'Indonesia sains',
      sports: 'Indonesia olahraga',
    };
    
    // Coba top-headlines terlebih dahulu
    let url = `https://newsapi.org/v2/top-headlines?country=${country}&category=${mappedCategory}&pageSize=${pageSize}&apiKey=${NEWS_API_KEY}`;
    console.log('Mencoba URL top-headlines:', url);
    
    let response = await fetch(url);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error dari NewsAPI top-headlines:', response.status, errorText);
      throw new Error(`NewsAPI error: ${response.status}`);
    }

    let data = await response.json();
    console.log('Response dari top-headlines:', JSON.stringify(data));

    // Jika tidak ada hasil dari top-headlines, coba everything endpoint
    if (!data.articles || data.articles.length === 0) {
      console.log('Tidak ada hasil dari top-headlines, mencoba everything endpoint...');
      const query = queryMap[category] || 'Indonesia';
      url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&sortBy=publishedAt&pageSize=${pageSize}&language=id&apiKey=${NEWS_API_KEY}`;
      console.log('Mencoba URL everything:', url);
      
      response = await fetch(url);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error dari NewsAPI everything:', response.status, errorText);
        throw new Error(`NewsAPI error: ${response.status}`);
      }
      
      data = await response.json();
      console.log('Response dari everything:', JSON.stringify(data));
    }

    const result = data;

    return new Response(JSON.stringify(result), {
      headers: { 
        ...corsHeaders, 
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      },
    });
  } catch (error) {
    console.error('Error dalam fetch-news:', error);
    const errorMessage = error instanceof Error ? error.message : 'Terjadi kesalahan yang tidak diketahui';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { 
        status: 500, 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        } 
      }
    );
  }
});