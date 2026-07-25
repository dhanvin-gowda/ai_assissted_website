import { data } from "../database/database.js";
import jwt from "jsonwebtoken";
import { QdrantClient } from "@qdrant/js-client-rest";
import { randomUUID } from "crypto";

const client = new QdrantClient({ host: "localhost", port: 6333 });

const MODEL_MAP = {
   code: "cohere/north-mini-code:free",
   debug: "cohere/north-mini-code:free",
   translate: "cohere/north-mini-code:free",
   quiz: "cohere/north-mini-code:free",
   recipe: "cohere/north-mini-code:free",
   fitness: "cohere/north-mini-code:free",
   weather: "cohere/north-mini-code:free",
   news: "cohere/north-mini-code:free",
   help: "cohere/north-mini-code:free",
   research: "nvidia/nemotron-3-ultra-550b-a55b:free",
   search: "nvidia/nemotron-3-ultra-550b-a55b:free",
   analyze: "nvidia/nemotron-3-ultra-550b-a55b:free",
   plan: "nvidia/nemotron-3-ultra-550b-a55b:free",
   calculate: "nvidia/nemotron-3-ultra-550b-a55b:free",
   review: "nvidia/nemotron-3-ultra-550b-a55b:free",
   travel: "nvidia/nemotron-3-ultra-550b-a55b:free",
   health: "nvidia/nemotron-3-ultra-550b-a55b:free",
   math: "nvidia/nemotron-3-ultra-550b-a55b:free",
   science: "nvidia/nemotron-3-ultra-550b-a55b:free",
   explain: "google/gemma-4-31b-it:free",
   summarize: "google/gemma-4-31b-it:free",
   write: "google/gemma-4-31b-it:free",
   brainstorm: "google/gemma-4-31b-it:free",
   learn: "google/gemma-4-31b-it:free",
   teach: "google/gemma-4-31b-it:free",
   email: "google/gemma-4-31b-it:free",
   resume: "google/gemma-4-31b-it:free",
   history: "google/gemma-4-31b-it:free",
   chat: "google/gemma-4-31b-it:free",
};

const FALLBACK_MODELS = [
   "cohere/north-mini-code:free",
   "nvidia/nemotron-3-ultra-550b-a55b:free",
   "google/gemma-4-31b-it:free",
];

const CLASSIFICATION_PROMPT = `you are a query classification system.
classify the user's request into exactly one of the following categories:
code, debug, explain, summarize, translate, write, research, search, analyze,
plan, brainstorm, calculate, learn, teach, quiz, review, email, resume, travel,
recipe, health, fitness, math, science, history, weather, news, chat, or help.
return only the category name exactly as written in the list. do not include
markdown, punctuation, quotes, explanations, or any additional text.
choose the single best matching category. if multiple categories seem applicable,
select the most specific one.`;

async function classifyQuery(message) {
   const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "post",
      headers: {
         "content-type": "application/json",
         Authorization: `Bearer ${process.env.GROQ_API}`,
      },
      body: JSON.stringify({
         model: "llama-3.3-70b-versatile",
         messages: [{ role: "user", content: `${message} , ${CLASSIFICATION_PROMPT}` }],
      }),
   });

   if (!response.ok) {
      throw new Error(`Groq classification failed: ${response.status}`);
   }

   const data = await response.json();
   const category = data.choices?.[0]?.message?.content?.replace(/\*\*/g, "").trim().toLowerCase();
   if (!category) {
      throw new Error("Empty classification response from Groq");
   }
   return category;
}

async function callOpenRouter(message, model) {
   const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "post",
      headers: {
         Authorization: `Bearer ${process.env.OPEN_ROUTER}`,
         "Content-Type": "application/json",
      },
      body: JSON.stringify({
         model,
         messages: [{ role: "user", content: message }],
      }),
   });

   if (!response.ok) {
      throw new Error(`OpenRouter failed (${model}): ${response.status}`);
   }

   return response.json();
}

async function generateWithFallback(message, selectedModel) {
   const modelsToTry = [selectedModel, ...FALLBACK_MODELS.filter((m) => m !== selectedModel)];

   for (const model of modelsToTry) {
      try {
         const result = await callOpenRouter(message, model);
         const content = result.choices?.[0]?.message?.content;
         if (content) {
            console.log(`Response from model: ${model}`);
            return content;
         }
      } catch (err) {
         console.log(`Model ${model} failed:`, err.message);
      }
   }

   throw new Error("All models failed to generate a response");
}

const aipage = async (req, res) => {
   if (req.body.type !== "ai_chat") {
      return res.status(400).json({ message: "Invalid request type" });
   }

   const { message } = req.body;
   if (!message || typeof message !== "string" || message.trim().length === 0) {
      return res.status(400).json({ message: "Message is required" });
   }

   try {
      // 1. Guardrail check
      const guardrail = await fetch("https://api.enkryptai.com/guardrails/policy/detect", {
         method: "post",
         headers: {
            "Content-Type": "application/json",
            "X-Enkrypt-Policy": "aiwebsite",
            apikey: process.env.GUARDRAIL,
         },
         body: JSON.stringify({ text: message }),
      });

      const guardrail_resp = await guardrail.json();
      if (guardrail_resp?.summary?.injection_attack > 0) {
         return res.status(200).json({ messages: guardrail_resp.result_message });
      }

      // 2. Authenticate user
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
         return res.status(401).json({ message: "Missing or invalid authorization header" });
      }

      const token = authHeader.split(" ")[1];
      let decoded;
      try {
         decoded = jwt.verify(token, process.env.JWT_TOKEN);
      } catch {
         return res.status(401).json({ message: "Invalid or expired token" });
      }

      const findemail = await data.findOne({ email: decoded.email });
      if (!findemail) {
         return res.status(404).json({ message: "User not found" });
      }

      await data.findOneAndUpdate({ email: decoded.email }, { question: message });

      // 3. Generate embedding
      let embeddingValues;
      try {
         const embedding_req = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-2:embedContent",
            {
               method: "post",
               headers: {
                  "Content-Type": "application/json",
                  "x-goog-api-key": process.env.GOOGLE_GEMINI_API,
               },
               body: JSON.stringify({
                  model: "models/gemini-embedding-2",
                  content: {
                     parts: [{ text: message }],
                  },
               }),
            }
         );

         if (!embedding_req.ok) {
            throw new Error(`Embedding API failed: ${embedding_req.status}`);
         }

         const embedding_resp = await embedding_req.json();
         const embeddingValues = embedding_resp.embedding?.values;
         if (!embeddingValues || embeddingValues.length === 0) {
            throw new Error("Empty embedding response");
         }
      } catch (err) {
         console.log("Embedding error (non-fatal):", err.message);
      }

      // 4. Store in Qdrant
      if (embeddingValues) {
         try {
            
            const vector = embeddingValues.slice(0, 4);
            await client.upsert("chat", {
               wait: true,
               points: [
                  {
                     id: randomUUID(),
                     vector,
                     payload: { text: message },
                  },
               ],
            });
         } catch (err) {
            console.log("Qdrant error (non-fatal):", err.message);
         }
      }

      // 5. Classify query and select model
      let model_name = "google/gemma-4-31b-it:free";
      try {
         const category = await classifyQuery(message);
         console.log("Classified as:", category);
         if (MODEL_MAP[category]) {
            model_name = MODEL_MAP[category];
         }
      } catch (err) {
         console.log("Classification error:", err.message);
      }

      // 6. Generate response with fallback
      const aiResponse = await generateWithFallback(message, model_name);

      // 7. Save answer and respond
      await data.findOneAndUpdate({ email: decoded.email }, { answer: aiResponse });
      return res.status(200).json({ messages: aiResponse });
   } catch (err) {
      console.log("aipage error:", err);
      return res.status(500).json({ message: "An error occurred while processing your request" });
   }
};

export { aipage };
