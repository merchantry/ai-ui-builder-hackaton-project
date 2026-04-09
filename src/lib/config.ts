const geminiApiKey = process.env.GEMINI_API_KEY;

if (!geminiApiKey) {
  throw new Error("Missing environment variable: GEMINI_API_KEY");
}

export const config = {
  gemini: {
    apiKey: geminiApiKey,
  },
};
