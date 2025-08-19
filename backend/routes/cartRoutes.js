import express from "express";
import { getCart,addToCart,decreaseFromCart,removeFromCart,clearCart } from "../controllers/cartController.js";
import protect from "../middleware/authMiddleware.js";

const router=express.Router();
router.get("/",protect,getCart);
router.post("/add",protect,addToCart);
router.put("/decrease",protect,decreaseFromCart);
router.delete("/remove/:productId",protect,removeFromCart);
router.delete("/clear",protect,clearCart);

export default router;