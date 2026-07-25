import { data } from "../database/database.js";
import bcrypt from "bcrypt";
import { genSalt } from "bcrypt";
import jwt from "jsonwebtoken";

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

export { signuppage }
