
import { GoogleGenAI, Type, Modality } from "@google/genai";

// Always initialize GoogleGenAI inside functions to ensure the most current API key from process.env.API_KEY is used.

export const generateLeagueChallenge = async (theme: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a 5-question Japanese N5 tournament challenge with the theme: "${theme}". 
      RULES:
      1. Use only Hiragana/Katakana and very basic N5 Kanji.
      2. Questions should be varied (translations, grammar, logic).
      3. Return as JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            theme: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  q: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  answer: { type: Type.STRING },
                  explanation: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    return null;
  }
};

export const generateReadingPassage = async (difficulty: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate an N5 Japanese reading passage for a "Speed Read Challenge". 
      Difficulty: ${difficulty}. 
      RULES:
      1. ONLY USE HIRAGANA AND KATAKANA. NO KANJI.
      2. The passage should be about 150-200 characters.
      3. Provide 3 comprehension questions.
      4. Provide an English summary.
      5. Return as JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            passage: { type: Type.STRING },
            summary: { type: Type.STRING },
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
    return null;
  }
};

export const evaluateHandwriting = async (base64Image: string, targetChar: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        { inlineData: { data: base64Image.split(',')[1], mimeType: "image/png" } },
        { text: `Evaluate this student's handwritten character: "${targetChar}". Check for stroke balance, proportion, and N5 legibility. Provide a score out of 10 and a short encouraging tip in English.` }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            feedback: { type: Type.STRING }
          }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Evaluation error:", error);
    return null;
  }
};

export const generateKanjiParagraph = async (targetKanji: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a short Japanese paragraph (N5 level) that contains the Kanji "${targetKanji}". 
      RULES:
      1. USE ONLY HIRAGANA, KATAKANA, AND THE TARGET KANJI.
      2. Keep it under 100 characters.
      3. Return as JSON with the paragraph, a romaji version, and an English translation.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            paragraph: { type: Type.STRING },
            romaji: { type: Type.STRING },
            translation: { type: Type.STRING }
          }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    return null;
  }
};

export const generateScramble = async (lesson: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a valid Japanese N5 sentence using Lesson ${lesson} grammar. ONLY USE HIRAGANA/KATAKANA. Return the sentence and a list of its words scrambled.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            original: { type: Type.STRING },
            scrambled: { type: Type.ARRAY, items: { type: Type.STRING } },
            meaning: { type: Type.STRING }
          }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    return null;
  }
};

export const getCulturalContext = async (word: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `Find a real-world Japanese usage of the word "${word}" in news or formal contexts. Provide the sentence, its source title, and the URL.`,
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
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Generate a daily Japanese learning challenge for N5 level. Include 3 vocab words and 1 simple sentence. Return as JSON.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            vocab: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  ja: { type: Type.STRING },
                  romaji: { type: Type.STRING },
                  en: { type: Type.STRING }
                }
              }
            },
            sentence: {
              type: Type.OBJECT,
              properties: {
                ja: { type: Type.STRING },
                romaji: { type: Type.STRING },
                en: { type: Type.STRING }
              }
            }
          }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    return null;
  }
};

export const generateAdaptiveStory = async (recentMistakes: string[], lesson: string) => {
  const prompt = `Create a short Japanese story (N5 level) for Lesson ${lesson} using these target words: ${recentMistakes.join(', ')}. 
  
  CRITICAL RULES:
  1. USE ONLY HIRAGANA AND KATAKANA. NO KANJI AT ALL.
  2. The story should be 5 sentences long.
  3. Provide romaji for each sentence.
  4. Provide English translation for each sentence.
  5. Provide Bangla (Bengali) translation for each sentence.
  6. Include 3 comprehension questions in English.`;
  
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

export const generateConversation = async (scenario: string) => {
  const prompt = `Generate a Japanese N5 level conversation for the scenario: "${scenario}". 
  CRITICAL RULES: 
  1. ONLY USE HIRAGANA AND KATAKANA. NO KANJI.
  2. Structure it as a series of turns.
  3. The user will be given 3 choices for each of their turns.
  4. Provide Romaji, English, and Bangla translations for every Japanese text.
  5. Return as a JSON object with a 'title' and a 'turns' array. Each turn should have speaker, text, romaji, translationEn, translationBn, and optional choices array.`;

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
                  choices: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        text: { type: Type.STRING },
                        romaji: { type: Type.STRING },
                        translationEn: { type: Type.STRING },
                        translationBn: { type: Type.STRING }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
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
      config: { imageConfig: { aspectRatio: "1:1" } }
    });
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    return null;
  } catch (error) {
    return null;
  }
};
