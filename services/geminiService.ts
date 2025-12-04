import { GoogleGenAI } from "@google/genai";

const getClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        throw new Error("API Key not found in environment variables");
    }
    return new GoogleGenAI({ apiKey });
};

export const analyzeDifferences = async (original: string, modified: string): Promise<string> => {
    try {
        const ai = getClient();
        
        // Truncate for token limits if necessary, though Gemini has a huge context window.
        // Simple truncation to avoid complete failure on massive docs.
        const safeOriginal = original.slice(0, 30000); 
        const safeModified = modified.slice(0, 30000);

        const prompt = `
        You are an expert document editor. 
        Compare the following two document versions and provide a concise summary of the key changes.
        Focus on meaning changes rather than just typo corrections unless they are significant.
        Structure the response with bullet points.
        
        --- ORIGINAL DOCUMENT START ---
        ${safeOriginal}
        --- ORIGINAL DOCUMENT END ---

        --- MODIFIED DOCUMENT START ---
        ${safeModified}
        --- MODIFIED DOCUMENT END ---
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                thinkingConfig: { thinkingBudget: 0 } // Low latency
            }
        });

        return response.text || "No analysis generated.";
    } catch (error) {
        console.error("Gemini Analysis Error:", error);
        return "Failed to analyze differences using AI. Please check your API key and connection.";
    }
};
