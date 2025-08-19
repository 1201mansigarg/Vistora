import express from "express";
import { registerUser,loginUser } from "../controllers/userController.js";
import protect from "../middleware/authMiddleware.js";

const router=express.Router();
router.post("/signup",registerUser);
router.post("/login",loginUser);

router.get("/profile",protect,(req,res)=>{
    res.send("You are authorized");
});
export default router;