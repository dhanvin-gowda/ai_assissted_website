
import { Router } from "express";
import { maindashboard, loginpage, signuppage, dashboard, uploadMiddleware } from "../collector/collector.js"
const router = Router()

router.get("/", maindashboard)
    .post("/", maindashboard)
router.get("/signup", signuppage)
    .post("/signup", signuppage)
router.get("/login", loginpage)
    .post("/login", loginpage)
router.get("/dashboard", uploadMiddleware, dashboard)
    .post("/dashboard", uploadMiddleware, dashboard)


export { router }