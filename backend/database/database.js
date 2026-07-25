import dotenv from "dotenv";

dotenv.config();
import mongoose from "mongoose";

mongoose.connect("mongodb://127.0.0.1:27017/logindetails")
    .then(() => { console.log("connected") })
    .catch(err => { console.log(err) })

const user = new mongoose.Schema({
    email: {
        type: String,
        required: true,
    },
    password: {
        type: String,
        required: true,
    },
    
    question:{
        type:String,
    },
    answer:{
        type:String,
    }
})

const data = mongoose.model("logindetails", user);


export { data }
