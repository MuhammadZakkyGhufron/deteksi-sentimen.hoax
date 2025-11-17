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
    const { text } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');

    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY tidak dikonfigurasi');
    }

    console.log('Menganalisis konten:', text.substring(0, 100) + '...');

    // Analisis menggunakan AI
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'system',
            content: `Anda adalah ahli analisis konten media Indonesia yang berpengalaman dalam deteksi sentimen dan identifikasi hoaks/misinformasi.

TUGAS ANDA:
1. Analisis sentimen konten (positive/negative/neutral)
2. Deteksi potensi hoaks dengan mempertimbangkan:
   - Sumber yang kredibel (media resmi) vs tidak kredibel
   - Klaim yang bisa diverifikasi vs spekulatif
   - Bahasa provokatif vs informatif
   - Berita negatif yang legitimate vs hoaks

PENTING: 
- Berita NEGATIF dari sumber kredibel (contoh: kalbaronline.com, kompas.com, detik.com) BUKAN hoaks!
- Konten dengan sentimen negatif bisa jadi berita valid tentang masalah sosial, kejahatan, atau peringatan.
- Hoaks biasanya mengandung klaim tidak terverifikasi, clickbait berlebihan, atau meminta share tanpa sumber jelas.

Format respons JSON:
{
  "sentiment": "positive|negative|neutral",
  "sentimentScore": 0-100,
  "isHoax": boolean,
  "hoaxConfidence": 0-100,
  "reason": "penjelasan detail dalam bahasa Indonesia"
}`
          },
          {
            role: 'user',
            content: `Analisis konten berikut:\n\n${text}`
          }
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "analyze_content",
              description: "Menganalisis sentimen dan deteksi hoaks pada konten",
              parameters: {
                type: "object",
                properties: {
                  sentiment: {
                    type: "string",
                    enum: ["positive", "negative", "neutral"],
                    description: "Sentimen keseluruhan konten"
                  },
                  sentimentScore: {
                    type: "number",
                    description: "Skor kepercayaan sentimen (0-100)"
                  },
                  isHoax: {
                    type: "boolean",
                    description: "Apakah konten berpotensi hoaks"
                  },
                  hoaxConfidence: {
                    type: "number",
                    description: "Tingkat kepercayaan deteksi hoaks (0-100)"
                  },
                  reason: {
                    type: "string",
                    description: "Penjelasan detail analisis dalam bahasa Indonesia"
                  }
                },
                required: ["sentiment", "sentimentScore", "isHoax", "hoaxConfidence", "reason"],
                additionalProperties: false
              }
            }
          }
        ],
        tool_choice: { type: "function", function: { name: "analyze_content" } }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error dari AI gateway:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit tercapai. Silakan coba lagi sebentar.' }),
          { 
            status: 429, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }
      
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'Kredit AI habis. Silakan top up terlebih dahulu.' }),
          { 
            status: 402, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }
      
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    console.log('Response dari AI:', JSON.stringify(data));

    // Ekstrak hasil dari tool call
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall || toolCall.function.name !== 'analyze_content') {
      throw new Error('Format respons AI tidak sesuai');
    }

    const result = JSON.parse(toolCall.function.arguments);
    console.log('Hasil analisis:', result);

    return new Response(JSON.stringify(result), {
      headers: { 
        ...corsHeaders, 
        'Content-Type': 'application/json' 
      },
    });
  } catch (error) {
    console.error('Error dalam analyze-content:', error);
    const errorMessage = error instanceof Error ? error.message : 'Terjadi kesalahan yang tidak diketahui';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { 
        status: 500, 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    );
  }
});
