
import { Injectable } from '@angular/core';
import { GoogleGenAI, GenerateContentResponse } from '@google/genai';

// IMPORTANT: Do not use this in production. API keys should be handled securely.
// This is a placeholder for the Applet environment where process.env is available.
declare var process: any;

export interface GeminiResponse {
  text: string;
  sources: { title: string; uri: string }[];
}

@Injectable({ providedIn: 'root' })
export class GeminiService {
  private ai: GoogleGenAI | null = null;
  private apiKey: string = '';

  constructor() {
    try {
      this.apiKey = process.env.API_KEY;
      if (this.apiKey) {
        this.ai = new GoogleGenAI({ apiKey: this.apiKey });
      }
    } catch (e) {
      console.error('API_KEY environment variable not found.', e);
    }
  }
  
  isConfigured(): boolean {
    return !!this.ai;
  }

  async getFiscalInfo(prompt: string): Promise<GeminiResponse> {
    if (!this.ai) {
      throw new Error('Gemini AI client is not initialized. Please configure the API Key.');
    }

    try {
      const response: GenerateContentResponse = await this.ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `En el contexto de las regulaciones fiscales y de facturación electrónica en Colombia (DIAN), responde a la siguiente pregunta: "${prompt}"`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const text = response.text;
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      
      const sources = groundingChunks
        .map((chunk: any) => ({
            title: chunk.web?.title || 'Fuente sin título',
            uri: chunk.web?.uri || '#'
        }))
        .filter((source: any) => source.uri !== '#');

      return { text, sources };
    } catch (error) {
      console.error('Error calling Gemini API:', error);
      throw new Error('Failed to get information from the AI assistant.');
    }
  }
}
