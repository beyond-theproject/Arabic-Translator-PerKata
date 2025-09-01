import { GoogleGenAI, Type } from "@google/genai";
import type { WordTranslation } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.error("API_KEY is not set in environment variables.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const translationSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      arabic: {
        type: Type.STRING,
        description: 'The original Arabic word. The harakat (vowel marks) MUST be wrapped in a valid, properly closed HTML span tag with green color, like this: <span style="color:green;">َ</span>.',
      },
      translation: {
        type: Type.STRING,
        description: 'The Indonesian translation of the word.',
      },
      pronunciation: {
        type: Type.STRING,
        description: 'The romanized transliteration of the Arabic word.',
      },
      analysis: {
        type: Type.OBJECT,
        description: 'Detailed grammatical analysis of the word.',
        properties: {
          nahwu: {
            type: Type.STRING,
            description: 'A detailed but concise explanation of the Nahwu (syntax/grammar) rule. It MUST include the I\'rab (grammatical case, e.g., marfū\', manṣūb, majrūr) and the specific reason for the final harakat. For example: "Marfū\' (dhommah) because it is the fa\'il (subject) of the verb." or "Majrūr (kasrah) because it is preceded by a preposition.".'
          },
          sharaf: {
            type: Type.STRING,
            description: 'A concise explanation of the Sharaf (morphology) of the word (e.g., its root, form/wazan, and type like Isim Fa\'il).'
          },
          fiil: {
            type: Type.STRING,
            description: 'A concise explanation of the Fi\'il (verb) analysis, including its type (Madhi, Mudhari\', Amr) and tense. If the word is not a verb, return "N/A".'
          }
        },
        required: ['nahwu', 'sharaf', 'fiil']
      },
      confidence: {
        type: Type.NUMBER,
        description: 'A confidence score from 0.0 to 1.0 indicating the likelihood that the Arabic word was recognized correctly. 1.0 is highest confidence.',
      }
    },
    required: ['arabic', 'translation', 'pronunciation', 'analysis', 'confidence'],
  },
};

export async function translateWordByWord(text: string): Promise<WordTranslation[]> {
  if (!API_KEY) {
    throw new Error("API Key is not configured. Please set the API_KEY environment variable.");
  }

  const prompt = `Translate the following Arabic text into Indonesian, word by word, with high contextual accuracy for connecting words.

**Key Instructions:**
1.  **Grammatical Precision (Nahwu & Sharaf):** Analyze the text with a deep understanding of Arabic grammar. Pay close attention to the function of each word (e.g., fi'il/verb, ism/noun, harf/particle) and its grammatical case (i'rab). The harakat you add MUST reflect the correct grammatical structure.
2.  **Harakat Formatting:** For each word, you MUST add the correct harakat (vowel marks) based on your grammatical analysis. Crucially, wrap ONLY the harakat characters in a valid, properly closed, green-colored HTML span tag. For example, the word "kataba" should be formatted as \`ك<span style="color:green;">َ</span>ت<span style="color:green;">َ</span>ب<span style="color:green;">َ</span>\`.
3.  **Grammatical Analysis:** For EACH word, you MUST provide a detailed grammatical analysis in an object with the key \`analysis\`, containing three sub-keys: \`nahwu\`, \`sharaf\`, and \`fiil\`.
    *   \`nahwu\`: Explain the syntax rule, its I'rab (grammatical case), AND the specific reason for its final harakat. For example: "Marfū' with dhommah because it is the subject (Fa'il)", "Majrūr with kasrah because it follows a preposition". This is the most critical part of the analysis.
    *   \`sharaf\`: Explain the morphology (root, form/wazan).
    *   \`fiil\`: Explain the verb type (Madhi, Mudhari', etc.). If the word is not a verb, return "N/A".
4.  **Contextual Connectors:** Pay special attention to common connecting words (prepositions, conjunctions, particles). Translate them contextually to ensure the Indonesian phrasing is natural and grammatically correct. For example, \`هُوَ\` can be 'ia (adalah)', \`إِلَى\` should be 'kepada', the words in \`وَمَا كَانَتْ\` should be translated to form 'Dan tidaklah', and \`إِلَّا\` as 'melainkan'. Choose the best Indonesian equivalent based on the surrounding words.
5.  **JSON Output:** The output must be a valid JSON array where each object represents one Arabic word and has keys for 'arabic' (with styled harakat), 'translation', 'pronunciation', 'analysis', and a 'confidence' of 1.0.
6.  **Preserve Order:** The order of words in the output array must match the original text.
7.  **Clean JSON:** Do not add any explanation, introductory text, or markdown formatting. The response must be only the raw JSON array.

Arabic text: "${text}"`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: translationSchema,
      },
    });

    const jsonString = response.text;
    const parsedJson = JSON.parse(jsonString);
    
    if (Array.isArray(parsedJson) && parsedJson.every(item => 'arabic' in item && 'translation' in item && 'pronunciation' in item && 'analysis' in item)) {
        return parsedJson as WordTranslation[];
    } else {
        throw new Error("Invalid JSON structure received from API.");
    }
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to get translation from the AI model. Please check the console for details.");
  }
}


export async function translateImageWordByWord(imageData: string, mimeType: string): Promise<WordTranslation[]> {
  if (!API_KEY) {
    throw new Error("API Key is not configured. Please set the API_KEY environment variable.");
  }

  const prompt = `First, perform precise OCR on the Arabic text in the image. Then, for each word identified, provide a detailed word-by-word grammatical analysis and translation into Indonesian.

Adhere strictly to the provided JSON schema for the output. For each word, you MUST:
1.  **Harakat Formatting:** Add correct harakat and wrap ONLY the harakat characters in a green HTML span, like this: \`ك<span style="color:green;">َ</span>ت<span style="color:green;">َ</span>ب<span style="color:green;">َ</span>\`.
2.  **Grammatical Analysis:** Provide a detailed \`nahwu\` analysis including the I'rab and its reason, a \`sharaf\` analysis for morphology, and a \`fiil\` analysis for verbs (or "N/A").
3.  **Confidence Score:** Assign an accurate OCR confidence score from 0.0 to 1.0.

Return ONLY the raw JSON array.`;

  const imagePart = {
    inlineData: {
      mimeType: mimeType,
      data: imageData,
    },
  };
  const textPart = { text: prompt };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: translationSchema,
      }
    });

    let jsonString = response.text.trim();
    
    // Clean up potential markdown formatting from the response as a safeguard
    if (jsonString.startsWith('```json')) {
        jsonString = jsonString.substring(7, jsonString.length - 3).trim();
    } else if (jsonString.startsWith('```')) {
        jsonString = jsonString.substring(3, jsonString.length - 3).trim();
    }

    const parsedJson = JSON.parse(jsonString);

    if (Array.isArray(parsedJson) && parsedJson.every(item => 'arabic' in item && 'translation' in item && 'pronunciation' in item && 'analysis' in item)) {
        return parsedJson as WordTranslation[];
    } else {
        throw new Error("Invalid JSON structure received from API.");
    }
  } catch (error) {
    console.error("Error calling Gemini API for image translation:", error);
    throw new Error("Failed to get translation from the AI model for the image. Please check the console for details.");
  }
}