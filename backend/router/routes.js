
import { Router } from "express";
import { maindashboard, loginpage, signuppage, dashboard, uploadMiddleware, getStats } from "../collector/collector.js"
const router = Router()

router.get("/", maindashboard)
    .post("/", maindashboard)
router.get("/signup", signuppage)
    .post("/signup", signuppage)
router.get("/login", loginpage)
    .post("/login", loginpage)
router.get("/dashboard", uploadMiddleware, dashboard)
    .post("/dashboard", uploadMiddleware, dashboard)
router.get("/progress", getStats)
    .post("/progress", getStats)


export { router }