import { GoogleGenAI } from "@google/genai";
import { agentPrompts } from "../utils/prompts";

// API functions for interacting with the Google Gemini API.

// If using Vite, extend ImportMetaEnv to include your env variables for TypeScript
interface ImportMetaEnv {
    readonly VITE_GOOGLE_API_KEY: string;
}

// Augment the global ImportMeta interface to include env (Vite)
declare global {
    interface ImportMeta {
        readonly env: ImportMetaEnv;
    }
}

let ai: GoogleGenAI;

function getGoogleGenAI() {
    if (ai) {
        return ai;
    }
    const apiKey = import.meta.env.VITE_GOOGLE_API_KEY;

    if (typeof apiKey !== 'string' || apiKey.trim() === '') {
        console.error("API Key is missing or empty. Make sure VITE_GOOGLE_API_KEY is set in your .env file and the server is restarted.");
        throw new Error("VITE_GOOGLE_API_KEY is not set in the environment variables.");
    }

    ai = new GoogleGenAI({ apiKey });
    return ai;
}

export const getPlaceholdersFromPrompt = (taskId: string): string[] => {
    const prompt = agentPrompts[taskId as keyof typeof agentPrompts];
    if (!prompt) return [];
    const regex = /{(\w+)}/g;
    const matches = prompt.match(regex);
    if (!matches) return [];
    return [...new Set(matches.map(p => p.substring(1, p.length - 1)))];
};

export async function callAIAgent(agentName: string, inputs: { [key: string]: string }) {
    let prompt = agentPrompts[agentName as keyof typeof agentPrompts];
    for (const key in inputs) {
        const placeholder = `{${key}}`;
        if (prompt.includes(placeholder)) {
            prompt = prompt.replace(new RegExp(placeholder, 'g'), inputs[key]);
        }
    }

    try {
        const genAI = getGoogleGenAI();
        // Using gemini-2.5-flash as it is a valid and fast model.
        const result = await genAI.models.generateContent({
            model: "models/gemini-2.5-flash",
            contents: [prompt]
        });
        return result.text;
    } catch (error) {
        console.error(`Error calling ${agentName} agent:`, error);
        return `### Error\nThere was an issue communicating with the AI agent for **${agentName}**. \n**Details:**\n
${(error as Error).message}\n\nPlease check the browser console for more information.`;
    }
}

export async function generateLogoImage(prompt: string) {
    try {
        const genAI = getGoogleGenAI();
        // The client-side SDK does not support image generation. This is a placeholder.
        return "Image generation is not yet implemented in this version.";
    } catch (error) {
        console.error('Error generating image:', error);
        return `### Image Generation Error\nThere was an issue creating your logo.\n**Details:**\n
${(error as Error).message}\n\nPlease try again or check the console for more details.`;
    }
}
