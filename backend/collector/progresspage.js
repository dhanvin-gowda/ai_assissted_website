import { data } from "../database/database.js";
import jwt from "jsonwebtoken";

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
         Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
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
            return content;
         }
      } catch (err) {
         console.log(`Model ${model} failed:`, err.message);
      }
   }

   throw new Error("All models failed to generate a response");
}

function verifyAuth(req) {
   const authHeader = req.headers.authorization;
   if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return { error: "Missing or invalid authorization header" };
   }
   const token = authHeader.split(" ")[1];
   try {
      const decoded = jwt.verify(token, process.env.JWT_TOKEN);
      return { decoded };
   } catch {
      return { error: "Invalid or expired token" };
   }
}

const startSession = async (req, res) => {
   const auth = verifyAuth(req);
   if (auth.error) {
      return res.status(401).json({ message: auth.error });
   }

   const { message } = req.body;
   if (!message || typeof message !== "string" || message.trim().length === 0) {
      return res.status(400).json({ message: "Message is required" });
   }

   try {
      const findUser = await data.findOne({ email: auth.decoded.email });
      if (!findUser) {
         return res.status(404).json({ message: "User not found" });
      }

      const topic = await classifyQuery(message);

      const teachingPrompt = `You are a helpful tutor. The student asked: "${message}"
Explain the concept clearly and concisely in 2-3 paragraphs. Use simple language.
After teaching, generate ONE short multiple-choice question (with 4 options A, B, C, D) 
to test the student's understanding of this topic.
Format your response as:
TEACHING:
[your teaching content here]

QUESTION:
[your multiple choice question]
A) [option]
B) [option]
C) [option]
D) [option]`;

      const model = MODEL_MAP[topic] || "google/gemma-4-31b-it:free";
      const aiResponse = await generateWithFallback(teachingPrompt, model);

      let teaching = aiResponse;
      let miniQuestion = "";

      const questionMatch = aiResponse.match(/QUESTION:\s*([\s\S]*?)$/i);
      if (questionMatch) {
         teaching = aiResponse.replace(/QUESTION:\s*[\s\S]*?$/i, "").trim();
         teaching = teaching.replace(/^TEACHING:\s*/i, "").trim();
         miniQuestion = questionMatch[1].trim();
      }

      await data.findOneAndUpdate(
         { email: auth.decoded.email },
         { $inc: { totalChatSessions: 1 } }
      );

      return res.status(200).json({
         topic,
         teaching,
         miniQuestion,
      });
   } catch (err) {
      console.log("startSession error:", err);
      return res.status(500).json({ message: "An error occurred while starting the session" });
   }
};

const submitAnswer = async (req, res) => {
   const auth = verifyAuth(req);
   if (auth.error) {
      return res.status(401).json({ message: auth.error });
   }

   const { topic, miniQuestion, answer } = req.body;
   if (!topic || !miniQuestion || !answer) {
      return res.status(400).json({ message: "topic, miniQuestion, and answer are required" });
   }

   try {
      const evaluationPrompt = `You are a quiz evaluator. 
Question: ${miniQuestion}
Student Answer: ${answer}

Evaluate if the student's answer is correct. 
Respond in EXACTLY this JSON format (no markdown, no code blocks):
{"correct": true/false, "explanation": "brief explanation of why it is correct or incorrect"}`;

      const evalModel = "google/gemma-4-31b-it:free";
      let evaluation = await generateWithFallback(evaluationPrompt, evalModel);

      evaluation = evaluation.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();
      let parsed;
      try {
         parsed = JSON.parse(evaluation);
      } catch {
         parsed = { correct: false, explanation: evaluation };
      }

      const isCorrect = parsed.correct === true;
      const scoreIncrement = isCorrect ? 10 : -5;

      const user = await data.findOne({ email: auth.decoded.email });
      if (!user) {
         return res.status(404).json({ message: "User not found" });
      }

      const topicIndex = user.topicScores.findIndex((t) => t.topic === topic);
      if (topicIndex >= 0) {
         user.topicScores[topicIndex].attempts += 1;
         if (isCorrect) user.topicScores[topicIndex].correct += 1;
         user.topicScores[topicIndex].score = Math.max(
            0,
            Math.min(100, user.topicScores[topicIndex].score + scoreIncrement)
         );
         user.topicScores[topicIndex].lastPracticed = new Date();
      } else {
         user.topicScores.push({
            topic,
            score: Math.max(0, scoreIncrement),
            attempts: 1,
            correct: isCorrect ? 1 : 0,
            lastPracticed: new Date(),
         });
      }

      const totalCorrect = user.topicScores.reduce((sum, t) => sum + t.correct, 0);
      if (totalCorrect >= 5 && !user.achievements.includes("First Steps")) {
         user.achievements.push("First Steps");
      }
      if (totalCorrect >= 15 && !user.achievements.includes("Knowledge Seeker")) {
         user.achievements.push("Knowledge Seeker");
      }
      if (totalCorrect >= 30 && !user.achievements.includes("Master Learner")) {
         user.achievements.push("Master Learner");
      }

      const topicCount = user.topicScores.filter((t) => t.score >= 50).length;
      if (topicCount >= 3 && !user.achievements.includes("Multi-Topic Pro")) {
         user.achievements.push("Multi-Topic Pro");
      }

      await user.save();

      const updatedTopic = user.topicScores.find((t) => t.topic === topic);

      return res.status(200).json({
         correct: isCorrect,
         explanation: parsed.explanation,
         updatedScore: updatedTopic.score,
         topic,
      });
   } catch (err) {
      console.log("submitAnswer error:", err);
      return res.status(500).json({ message: "An error occurred while evaluating the answer" });
   }
};

const getStats = async (req, res) => {
   const auth = verifyAuth(req);
   if (auth.error) {
      return res.status(401).json({ message: auth.error });
   }

   try {
      const user = await data.findOne({ email: auth.decoded.email });
      if (!user) {
         return res.status(404).json({ message: "User not found" });
      }

      return res.status(200).json({
         topicScores: user.topicScores || [],
         totalChatSessions: user.totalChatSessions || 0,
         achievements: user.achievements || [],
      });
   } catch (err) {
      console.log("getStats error:", err);
      return res.status(500).json({ message: "An error occurred while fetching stats" });
   }
};

const progresspage = async (req, res) => {
   const { type } = req.body;

   switch (type) {
      case "start_session":
         return startSession(req, res);
      case "submit_answer":
         return submitAnswer(req, res);
      case "get_stats":
         return getStats(req, res);
      default:
         return res.status(400).json({ message: "Invalid progress request type" });
   }
};

export { progresspage };
