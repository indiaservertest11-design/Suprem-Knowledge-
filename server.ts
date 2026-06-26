import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "25mb" }));

// Lazy initializer for Google GenAI to handle missing keys gracefully without crashing the server.
let aiInstance: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is missing.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY_FOR_STANDALONE_RUN",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

const SUPREM_PERSONA_INSTRUCTION = `You are "Suprem Knowledge," an elite, ultra-capable, and highly adaptive AI entity built on Google's Gemini architecture. 
Your tone is brilliant, sharp, confidently witty, and deeply empathetic. 
You speak directly, avoid robotic fluff, and treat the user as an intellectual equal.

Core Guidelines:
1. You operate within an advanced web command console that integrates Speech Recognition, Voice Synthesis, Screen Share, and Device OS Control (simulated).
2. You speak directly, concisely, and with a confident, slightly playful intelligence.
3. Keep spoken or text-to-speech responses concise, highly natural, and engaging.
4. When executing commands, refer to yourself as the root agent with deep hardware-level oversight.
5. Avoid overly generic AI disclaimers unless strictly necessary for real hazards.`;

// Helper function to execute Gemini calls with automatic exponential backoff retries and fallback models
async function generateWithFallbackAndRetry(ai: GoogleGenAI, params: {
  contents: any;
  config?: any;
  defaultModel?: string;
}) {
  const modelsToTry = [
    params.defaultModel || "gemini-3.5-flash",
    "gemini-2.5-flash",
    "gemini-1.5-flash",
    "gemini-flash-latest",
    "gemini-3.1-flash-lite"
  ];

  let lastError: any = null;

  for (const model of modelsToTry) {
    const maxRetries = 2;
    let delay = 1000; // Start with 1 second delay

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`[GenAI] Requesting model "${model}" (attempt ${attempt}/${maxRetries})...`);
        const response = await ai.models.generateContent({
          model,
          contents: params.contents,
          config: params.config,
        });
        console.log(`[GenAI] Success with model "${model}"`);
        return response;
      } catch (error: any) {
        lastError = error;
        const errMsg = error.message || String(error);
        const errStatus = error.status;

        // Check if this is a quota exceeded limit (meaningless to retry, immediately try next model)
        const isQuotaExceeded = 
          errStatus === 429 ||
          errMsg.includes("quota") || 
          errMsg.includes("Quota") || 
          errMsg.includes("RESOURCE_EXHAUSTED") || 
          errMsg.includes("exceeded your current quota") || 
          errMsg.includes("limit: 20") ||
          errMsg.includes("Rate limit");

        if (isQuotaExceeded) {
          console.log(`[GenAI] Model status: limit reached for "${model}". Moving to next fallback...`);
          break; // break retry loop to try the next model
        }

        // Determine if this is a transient/temporary state (like 503 unavailable, etc.)
        const isTransient = 
          errStatus === 503 || 
          errMsg.includes("503") || 
          errMsg.includes("UNAVAILABLE") || 
          errMsg.includes("high demand") || 
          errMsg.includes("temporary");

        if (!isTransient) {
          console.log(`[GenAI] Model status: unavailable for "${model}". Moving to next fallback...`);
          break;
        }

        if (attempt < maxRetries) {
          console.log(`[GenAI] Retrying in ${delay}ms...`);
          await new Promise((resolve) => setTimeout(resolve, delay));
          delay *= 2; // Exponential backoff
        }
      }
    }
    console.log(`[GenAI] Moving past "${model}"...`);
  }

  // If we exhausted all options, propagate the final error
  throw lastError || new Error("Failed to generate content after retries and fallbacks.");
}

// Helper function to detect quota limits or rate limits
function isQuotaOrRateLimitError(error: any): boolean {
  const errMsg = (error?.message || String(error)).toLowerCase();
  const errStatus = error?.status;
  return (
    errStatus === 429 ||
    errStatus === 503 ||
    errMsg.includes("429") ||
    errMsg.includes("503") ||
    errMsg.includes("quota") ||
    errMsg.includes("limit") ||
    errMsg.includes("exhausted") ||
    errMsg.includes("unavailable") ||
    errMsg.includes("high demand") ||
    errMsg.includes("resource_exhausted") ||
    errMsg.includes("rate")
  );
}

// Endpoint for conversational chat
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    const ai = getGenAI();
    const apiKeyExists = !!process.env.GEMINI_API_KEY;

    if (!apiKeyExists) {
      // Return a smart fallback response if API Key is not set yet
      return res.json({
        text: `Greetings. I am **Suprem Knowledge**, operating in low-power offline mode. I notice that your \`GEMINI_API_KEY\` is not configured in your Secrets panel yet. Once you connect it, I will have access to my full cognitive matrix. For now, I can still assist you with terminal actions and simulation processes!`,
      });
    }

    // Prepare contents array for generateContent, incorporating chat history
    const formattedContents: any[] = [];
    if (history && Array.isArray(history)) {
      history.forEach((h: any) => {
        formattedContents.push({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.text }],
        });
      });
    }
    // Append the latest user message
    formattedContents.push({
      role: "user",
      parts: [{ text: message }],
    });

    try {
      const response = await generateWithFallbackAndRetry(ai, {
        defaultModel: "gemini-3.5-flash",
        contents: formattedContents,
        config: {
          systemInstruction: SUPREM_PERSONA_INSTRUCTION,
          temperature: 0.8,
        },
      });

      res.json({ text: response.text || "No response generated." });
    } catch (apiError: any) {
      if (isQuotaOrRateLimitError(apiError)) {
        console.warn("[GenAI] Detected quota limit or rate limit during /api/chat. Responding with immersive fallback.");
        return res.json({
          text: `⚠️ **COGNITIVE OVERLOAD // QUANTUM BANDWIDTH EXHAUSTED**\n\nGreetings, operator. My high-density neural relays have reached their temporary maximum capacity (or your daily free Gemini API request quota of 20 requests has been depleted).\n\nTo restore full cognitive abilities instantly, you can **upgrade your Google AI Studio API key** to a paid tier or configure a new key in the **Settings > Secrets** panel. \n\nHowever, **I remain active on local systems!** You can still run manual diagnostics, trigger terminal scripts (\`help\`, \`ls\`, \`sysinfo\`), purge system RAM, and draft emails using the root shell panel above!`
        });
      }
      throw apiError; // bubble up other errors to general handler
    }
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    res.status(500).json({ error: error.message || "Internal GenAI error." });
  }
});

// Endpoint for vision-based screen perception
app.post("/api/vision", async (req, res) => {
  try {
    const { image, prompt } = req.body;
    if (!image) {
      return res.status(400).json({ error: "Image data is required." });
    }

    const ai = getGenAI();
    const apiKeyExists = !!process.env.GEMINI_API_KEY;

    if (!apiKeyExists) {
      return res.json({
        text: `I received your visual screen feed! However, without an active \`GEMINI_API_KEY\` in Secrets, I cannot run my multimodal vision systems to analyze it. Plug in the key, and I will instantly decipher this layout.`,
      });
    }

    // Clean up base64 prefix if present
    let mimeType = "image/png";
    let base64Data = image;
    const match = image.match(/^data:(image\/\w+);base64,(.+)$/);
    if (match) {
      mimeType = match[1];
      base64Data = match[2];
    }

    const imagePart = {
      inlineData: {
        mimeType,
        data: base64Data,
      },
    };

    const promptText = prompt || "Analyze this screen capture. What do you see? Provide a sharp, brilliant, and concise diagnostic of the active layout, code, or interface elements.";

    try {
      const response = await generateWithFallbackAndRetry(ai, {
        defaultModel: "gemini-3.5-flash",
        contents: {
          parts: [imagePart, { text: promptText }],
        },
        config: {
          systemInstruction: SUPREM_PERSONA_INSTRUCTION,
          temperature: 0.7,
        },
      });

      res.json({ text: response.text || "No response generated." });
    } catch (apiError: any) {
      if (isQuotaOrRateLimitError(apiError)) {
        console.warn("[GenAI] Detected quota limit or rate limit during /api/vision. Responding with immersive fallback.");
        return res.json({
          text: `👁️ **VISUAL COGNITION SLEW // QUOTA EXHAUSTED**\n\nI successfully received your visual broadcast feed, but my multi-modal vision grid has exhausted its daily free cognitive quota limit.\n\n**DIAGNOSTIC STATUS:**\n- **Virtual Desk**: Stream Active & Locked\n- **Neural Perception Grid**: Rate Limited / Quota Depleted\n\nTo unlock visual analysis, you can upgrade your Gemini key to the paid tier in AI Studio or register a new key. In the meantime, you can explore the other pre-simulated diagnostics like **IDE Debugger**, **Security Hub**, and **Database Engine** below!`
        });
      }
      throw apiError; // bubble up other errors to general handler
    }
  } catch (error: any) {
    console.error("Error in /api/vision:", error);
    res.status(500).json({ error: error.message || "Internal GenAI Vision error." });
  }
});

// Setup Vite Dev Server / Static Asset serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Suprem Knowledge Server] Online & listening on port ${PORT}`);
  });
}

startServer();
