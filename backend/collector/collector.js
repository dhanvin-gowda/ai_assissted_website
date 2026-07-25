import { data } from "../database/database.js";
import dotenv from "dotenv";
import multer from "multer";
import bcrypt from "bcrypt";
import { genSalt } from "bcrypt";
import jwt from "jsonwebtoken";
import { QdrantClient } from "@qdrant/js-client-rest"
import { randomUUID } from "crypto"

const client = new QdrantClient({ host: "localhost", port: 6333 })

dotenv.config();


const upload = multer({ storage: multer.memoryStorage() });
const uploadMiddleware = upload.single("file");

const maindashboard = async (req, res) => {
   try {
      const verify_token = await jwt.verify(req.headers.authorization.split(" ")[1], process.env.JWT_TOKEN, { expiresIn: "1m" });
      console.log(verify_token)
      if (verify_token) {
         return res.status(200).json({ message: "success" });
      }
   }
   catch (err) {
      console.log(err)
   }

}

const signuppage = async (req, res) => {

   try {

      const check_email = await data.findOne({ email: req.body.email });
      if (check_email) {
         return res.status(400).json({ message: "email already exists" })
      }
      const salt = await genSalt(10);
      const hashing = await bcrypt.hash(req.body.password, salt);
      await data.create({
         email: req.body.email,
         password: hashing,
      })
      const token = jwt.sign({ email: req.body.email }, process.env.JWT_TOKEN, { expiresIn: "1m" })
      console.log(token)
      return res.status(201).json({
         message: "signedup , please login",
         token
      })

   }
   catch (err) {
      console.log(err)
      return res.status(400).json({ message: "internal server error" });
   }
}

const loginpage = async (req, res) => {

   try {
      const salt = await genSalt(10);

      const check_email = await data.findOne({ email: req.body.email });
      if (!check_email) {
         return res.status(400).json({ message: "invalid email" })
      }
      const passs = await bcrypt.compare(req.body.password, check_email.password);
      const token = jwt.sign({ email: req.body.email }, process.env.JWT_TOKEN, { expiresIn: "1d" })
      if (!passs) {
         return res.status(400).json({ message: "incorrect password" })
      }

      return res.status(200).json({ message: "success", token })
   }
   catch (err) {
      console.log(err)

      return res.status(500).json({ message: "internal error" })
   }
}

const dashboard = async (req, res) => {
   if (req.file) {
      try {
         const B64_content = req.file.buffer.toString("base64");
         console.log("sending file")
         const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent",
            {
               method: "post",
               headers: {
                  "content-type": "application/json",
                  "x-goog-api-key": `${process.env.GOOGLE_GEMINI_API}`,
               },
               body: JSON.stringify({
                  contents: [
                     {
                        role: "user",
                        parts: [
                           {
                              inline_data: {
                                 mime_type: req.file.mimetype,
                                 data: B64_content,
                              }
                           },
                           {
                              text: "make short notes of this document",
                           }
                        ]
                     }
                  ]
               })
            }
         )
         const send_summarize = await response.json();
         console.log(send_summarize)
         if (!response.ok) {
            return res.status(400).json({ invalid_response: "invalid response is sent" })
         }
         return res.status(201).json({ message: send_summarize.candidates[0].content.parts[0].text })
      }
      catch (err) {
         console.log(err)
      }
   }


   if (req.body.type === "ai_chat") {
      try {
         const guardrail = await fetch("https://api.enkryptai.com/guardrails/policy/detect",
            {
               method: "post",
               headers: {
                  "Content-Type": "application/json",
                  "X-Enkrypt-Policy": "aiwebsite",
                  "apikey": process.env.GUARDRAIL,
               },
               body: JSON.stringify({
                  text: req.body.message,
               })
            }
         )

         const guardrail_resp = await guardrail.json();
         if (guardrail_resp.summary.injection_attack > 0) {
            return res.status(200).json({ messages: guardrail_resp.result_message })
         }
         const token = req.headers.authorization.split(" ")[1];
         const decoded = jwt.verify(token,process.env.JWT_TOKEN);
         const findemail=await data.findOne({email:decoded.email});
         await data.findOneAndUpdate({email: decoded.email}, { question: req.body.message});

         const embedding_req = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-2:embedContent",
            {
               method: "post",
               headers: {
                  "Content-Type": "application/json",
                  "x-goog-api-key": process.env.GOOGLE_GEMINI_API,
               },
               body: JSON.stringify({
                  "model": "models/gemini-embedding-2",
                  "content": {
                     "parts": [
                        {
                           "text": req.body.message,
                        }
                     ]
                  }
               })
            })
         const embedding_resp = await embedding_req.json();

         await client.upsert("chat", {
            wait: true, points: [
               {
                  id: crypto.randomUUID(),
                  vector: embedding_resp.embedding.values.slice(0, 4),
                  payload: { text: req.body.message }
               }
            ]
         })
         const response = await fetch("https://api.groq.com/openai/v1/chat/completions",
            {
               method: "post",
               headers: {
                  "content-type": "application/json",
                  "Authorization": `Bearer ${process.env.GROQ_API}`,
               },
               body: JSON.stringify({
                  model: "llama-3.3-70b-versatile",
                  messages: [{
                     role: "user",
                     content: `${req.body.message} , you are a query classification system. 
                     classify the user's request into exactly one of the following categories: 
                     code, debug, explain, summarize, translate, write, research, search, analyze,
                      plan, brainstorm, calculate, learn, teach, quiz, review, email, resume, travel,
                       recipe, health, fitness, math, science, history, weather, news, chat, or help.
                        return only the category name exactly as written in the list. do not include
                         markdown, punctuation, quotes, explanations, or any additional text. 
                         choose the single best matching category. if multiple categories seem applicable, 
                         select the most specific one. `
                  }]
               })
            }
         )
         const model_check = await response.json();
         const temp_model_name = model_check.choices[0].message.content.replace(/\*\*/g, "").trim().toLowerCase();
         console.log(temp_model_name);
         let model_name;
         const query_1 = ["code",
            "debug",
            "translate",
            "quiz",
            "recipe",
            "fitness",
            "weather",
            "news",
            "help"]
         const query_2 = [
            "research",
            "search",
            "analyze",
            "plan",
            "calculate",
            "review",
            "travel",
            "health",
            "math",
            "science"
         ]
         const query_3 = [
            "explain",
            "summarize",
            "write",
            "brainstorm",
            "learn",
            "teach",
            "email",
            "resume",
            "history",
            "chat"
         ]

         if (query_1.includes(temp_model_name)) {
            model_name = "cohere/north-mini-code:free";
         }

         if (query_2.includes(temp_model_name)) {
            model_name = "nvidia/nemotron-3-ultra-550b-a55b:free";
         }
         if (query_3.includes(temp_model_name)) {
            model_name = "google/gemma-4-31b-it:free";
         }
         else {
            model_name = "openrouter/free";
         }

         console.log("modelname", model_name)
         const open_router = await fetch('https://openrouter.ai/api/v1/chat/completions',
            {
               method: "post",
               headers: {
                  "Authorization": `Bearer ${process.env.OPEN_ROUTER}`,
                  'Content-Type': 'application/json',
               },
               body: JSON.stringify({
                  model: model_name,
                  messages: [
                     {
                        role: "user",
                        content: req.body.message,
                     }
                  ]
               })
            }
         )
         const open_router_resp = await open_router.json();
         console.log(open_router_resp);
         console.log(open_router_resp.choices[0].message.content);
         await data.findOneAndUpdate({email: decoded.email}, { answer: req.body.message});
         return res.status(200).json({ messages: open_router_resp.choices[0].message.content })

      }
      catch (err) {

         console.log(err)
      }
   }
}




export { maindashboard, signuppage, loginpage, dashboard, uploadMiddleware }
