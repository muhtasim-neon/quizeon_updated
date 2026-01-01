
import { GoogleGenAI, Type } from "@google/genai";

// Always initialize GoogleGenAI inside functions to ensure the most current API key from process.env.API_KEY is used.

export const generateAdaptiveStory = async (recentMistakes: string[], lesson: string) => {
  const prompt = `Create a short Japanese story (N5 level) for Lesson ${lesson} using these target words: ${recentMistakes.join(', ')}. 
  
  CRITICAL RULES:
  1. USE ONLY HIRAGANA AND KATAKANA. NO KANJI AT ALL.
  2. The story should be 5 sentences long.
  3. Provide romaji for each sentence.
  4. Provide English translation for each sentence.
  5. Provide Bangla (Bengali) translation for each sentence.
  6. Include 3 comprehension questions in English with 4 options and the correct answer.
  
  Return valid JSON.`;

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            content: { type: Type.ARRAY, items: { type: Type.STRING } },
            romaji: { type: Type.ARRAY, items: { type: Type.STRING } },
            translationEn: { type: Type.ARRAY, items: { type: Type.STRING } },
            translationBn: { type: Type.ARRAY, items: { type: Type.STRING } },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  q: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  answer: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Story generation error:", error);
    return null;
  }
};

export const generateKanjiMnemonic = async (kanji: string, meaning: string) => {
  const prompt = `Create a professional mnemonic illustration for the Japanese Kanji "${kanji}" which means "${meaning}". The artwork should creatively integrate the physical shape of the Kanji character itself into a scene or object that represents its meaning. For example, if the Kanji is 'Mountain', the strokes should look like peaks. High-quality, educational vector style, minimalist, clear.`;

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: [{ text: prompt }],
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Mnemonic image generation error:", error);
    return null;
  }
};

export const getCulturalContext = async (word: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `Find a real-world Japanese usage of the word "${word}" in news, literature, or formal contexts. Provide the sentence, its source title, and the URL.`,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });
    return {
      text: response.text,
      sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    };
  } catch (error) {
    console.error("Cultural context error:", error);
    return null;
  }
};

export const generateDailyChallenge = async () => {
  const prompt = `Generate an elite daily Japanese N5 mission. 
  Requirements: 
  1. 10 Vocabulary items (ja, romaji, en).
  2. 5 Kanji items (kanji, romaji, meaning).
  3. 1 Example sentence using some of these items.
  Return strictly JSON.`;

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            vocab: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: { ja: { type: Type.STRING }, romaji: { type: Type.STRING }, en: { type: Type.STRING } }
              }
            },
            kanji: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: { ja: { type: Type.STRING }, romaji: { type: Type.STRING }, meaning: { type: Type.STRING } }
              }
            },
            sentence: {
              type: Type.OBJECT,
              properties: { ja: { type: Type.STRING }, romaji: { type: Type.STRING }, en: { type: Type.STRING } }
            }
          }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (e) { return null; }
};

export const generateScramble = async (lesson: string) => {
  const prompt = `Generate a scrambled Japanese N5 sentence for lesson ${lesson}. Return JSON.`;
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            original: { type: Type.STRING },
            meaning: { type: Type.STRING },
            scrambled: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (e) { return null; }
};

export const generateConversation = async (scenario: string) => {
  const prompt = `Create a Japanese N5 conversation script for "${scenario}". Return JSON.`;
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            turns: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  speaker: { type: Type.STRING },
                  text: { type: Type.STRING },
                  romaji: { type: Type.STRING },
                  translationEn: { type: Type.STRING },
                  translationBn: { type: Type.STRING },
                  choices: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { text: { type: Type.STRING }, romaji: { type: Type.STRING }, translationEn: { type: Type.STRING }, translationBn: { type: Type.STRING } } } }
                }
              }
            }
          }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (e) { return null; }
};

export const evaluateHandwriting = async (dataUrl: string, target: string) => {
  const base64 = dataUrl.split(',')[1];
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        { inlineData: { data: base64, mimeType: "image/png" } },
        { text: `Evaluate this handwriting for "${target}". Score 1-10. JSON.` }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: { score: { type: Type.NUMBER }, feedback: { type: Type.STRING } }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (e) { return null; }
};

export const generateKanjiParagraph = async (kanji: string) => {
  const prompt = `Generate an N5 paragraph with the kanji "${kanji}". JSON.`;
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: { paragraph: { type: Type.STRING }, romaji: { type: Type.STRING }, translation: { type: Type.STRING } }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (e) { return null; }
};

export const generateLeagueChallenge = async (theme: string) => {
  const prompt = `Create 5 N5 quiz questions for "${theme}". JSON.`;
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: { questions: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { q: { type: Type.STRING }, options: { type: Type.ARRAY, items: { type: Type.STRING } }, answer: { type: Type.STRING } } } } }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (e) { return null; }
};

export const generateReadingPassage = async (difficulty: string) => {
  const prompt = `Generate an N5 reading passage (${difficulty}). JSON.`;
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: { title: { type: Type.STRING }, passage: { type: Type.STRING }, summary: { type: Type.STRING }, questions: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { q: { type: Type.STRING }, options: { type: Type.ARRAY, items: { type: Type.STRING } }, answer: { type: Type.STRING } } } } }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (e) { return null; }
};

export const generatePatternChallenge = async () => {
  const prompt = `Create a Japanese odd one out pattern challenge. JSON.`;
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: { description: { type: Type.STRING }, items: { type: Type.ARRAY, items: { type: Type.STRING } }, answer: { type: Type.STRING }, explanation: { type: Type.STRING } }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (e) { return null; }
};

export const generateCommuteDrill = async () => {
  const prompt = `Create 5 rapid-fire N5 questions for commute. JSON.`;
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: { questions: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { q: { type: Type.STRING }, options: { type: Type.ARRAY, items: { type: Type.STRING } }, answer: { type: Type.STRING } } } } }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (e) { return null; }
};

export const generateSongChallenge = async () => {
  const prompt = `Create missing lyrics challenge (N5 style). JSON.`;
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: { title: { type: Type.STRING }, lines: { type: Type.ARRAY, items: { type: Type.STRING } }, translations: { type: Type.ARRAY, items: { type: Type.STRING } }, missingWords: { type: Type.ARRAY, items: { type: Type.STRING } }, options: { type: Type.ARRAY, items: { type: Type.ARRAY, items: { type: Type.STRING } } } }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (e) { return null; }
};
