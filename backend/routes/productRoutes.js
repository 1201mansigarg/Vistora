import express from "express";
import { getAllProducts, getProductById, addReview } from "../controllers/productController.js";
import protect from "../middleware/authMiddleware.js";
const router=express.Router();
router.get("/",getAllProducts);
router.get("/:id", getProductById);
router.post("/:id/reviews", protect, addReview);
export default router;