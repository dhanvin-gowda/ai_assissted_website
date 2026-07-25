import { data } from "../database/database.js";
import dotenv from "dotenv";
import multer from "multer";
import jwt from "jsonwebtoken";
import { signuppage } from "./signuppage.js";
import { loginpage } from "./loginpage.js";
import { fileuploadpage } from "./fileuploadpage.js";
import { aipage } from "./aipage.js";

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

const dashboard = async (req, res) => {
   if (req.file) {
      return fileuploadpage(req, res);
   }

   if (req.body.type === "ai_chat") {
      return aipage(req, res);
   }
}

export { maindashboard, signuppage, loginpage, dashboard, uploadMiddleware }
