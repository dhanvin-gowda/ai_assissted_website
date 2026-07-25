import express from "express";
import cors from "cors"
import {router} from "./router/routes.js"

const app = express();
app.use(cors({origin:"http://localhost:5173"}))
app.use(express.json())
app.use(router)

app.listen(8000,()=>{console.log("started: 8000")})