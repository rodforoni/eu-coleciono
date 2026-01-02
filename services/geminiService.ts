import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export interface AnalyzedItem {
  name: string;
  brand: string;
  category: string;
  estimatedValue: number;
}

export const analyzeCollectibleImage = async (base64Image: string): Promise<AnalyzedItem> => {
  if (!apiKey) {
    console.warn("API Key missing, returning mock data");
    return {
      name: "Item Identificado",
      brand: "Marca Genérica",
      category: "Geral",
      estimatedValue: 0
    };
  }

  try {
    // Strip the data URL prefix if present to get just the base64 data
    const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, "");

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Data
            }
          },
          {
            text: `Analise esta imagem de um item colecionável. 
            Identifique o nome provável do item, a marca ou modelo, a categoria a qual pertence, e um valor estimado aproximado em Reais (apenas numero).
            Se não tiver certeza do valor, coloque 0.
            Responda APENAS com JSON.`
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            brand: { type: Type.STRING },
            category: { type: Type.STRING },
            estimatedValue: { type: Type.NUMBER },
          },
          required: ["name", "brand", "category", "estimatedValue"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as AnalyzedItem;
    }
    
    throw new Error("Não foi possível analisar a imagem.");

  } catch (error) {
    console.error("Erro na análise Gemini:", error);
    throw error;
  }
};