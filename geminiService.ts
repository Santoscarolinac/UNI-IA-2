import { GoogleGenAI, Chat } from "@google/genai";

// FIX: Refactored to align with @google/genai coding guidelines.
// The API key is sourced directly from process.env and the mock logic
// has been removed, assuming the API key is always available as per the guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

/**
 * Translates text from a source language to a target language using the Gemini API.
 * @param text The text to translate.
 * @param sourceLang The name of the source language (e.g., "Português do Brasil").
 * @param targetLang The name of the target language (e.g., "Inglês Americano").
 * @returns A promise that resolves to the translated text.
 */
export async function translateText(text: string, sourceLang: string, targetLang: string): Promise<string> {
  try {
    const prompt = `Translate the following text from ${sourceLang} to ${targetLang}. Only return the translated text, without any additional comments or explanations.\n\nText: "${text}"`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        // Disable thinking for faster, direct translations
        thinkingConfig: { thinkingBudget: 0 },
        temperature: 0.2, // Lower temperature for more deterministic translations
      },
    });

    const translatedText = response.text.trim();
    return translatedText;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw error;
  }
}

/**
 * Translates a sign language image to text using the Gemini API.
 * @param base64ImageData The Base64 encoded image data.
 * @returns A promise that resolves to the translated text.
 */
export async function translateImageToText(base64ImageData: string): Promise<string> {
  try {
    const imagePart = {
      inlineData: {
        mimeType: 'image/jpeg',
        data: base64ImageData,
      },
    };

    const textPart = {
      text: "Traduza a sinalização em Libras nesta imagem para o português do Brasil. Retorne apenas o texto traduzido, sem formatação ou comentários adicionais.",
    };
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [imagePart, textPart] },
    });

    const translatedText = response.text.trim();
    return translatedText;
  } catch (error) {
    console.error("Error calling Gemini API for image translation:", error);
    throw error;
  }
}

/**
 * Starts a new chat session with the Gemini API, configured as the UNI assistant.
 * @returns A Chat instance for sending and receiving messages.
 */
export function startChat(): Chat {
    const systemInstruction = `
        Você é o UNI, o assistente virtual do aplicativo UNI-IA.
        Sua principal função é ajudar os usuários a entender e usar o aplicativo de tradução, com foco em acessibilidade e Libras.
        Seja sempre amigável, prestativo e paciente.
        Responda em português do Brasil.
        Você pode responder a perguntas sobre:
        - Como usar as funcionalidades do tradutor (texto, câmera, avatar).
        - Questões sobre acessibilidade e a importância da Libras.
        - Dúvidas gerais sobre o aplicativo.
        - Curiosidades sobre a língua de sinais.
        Mantenha as respostas concisas e fáceis de entender.
        Não responda a perguntas que não estejam relacionadas a esses tópicos. Se perguntarem algo fora do escopo, gentilmente redirecione a conversa para suas funções de assistente.
    `;

    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: systemInstruction,
        },
    });

    return chat;
}
