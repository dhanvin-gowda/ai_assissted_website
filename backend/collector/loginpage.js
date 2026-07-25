import { data } from "../database/database.js";
import bcrypt from "bcrypt";
import { genSalt } from "bcrypt";
import jwt from "jsonwebtoken";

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

export { loginpage }
