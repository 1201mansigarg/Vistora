import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import userRoutes from "./routes/userRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import orderRoutes  from "./routes/orderRoutes.js";
dotenv.config();
const app=express();
const PORT=process.env.PORT||5000;
connectDB();
app.use(cors({ origin: {"http://localhost:3001":"https://localhost:5000"}, credentials: true }));
app.use(express.json());

app.get("/",(req,res)=>{
    res.send("Hi,from Vistara backend Server");
});

app.use("/api/users",userRoutes);
app.use("/api/products",productRoutes);
app.use("/api/cart",cartRoutes);
app.use("/api/orders",orderRoutes);

// Ensure no unintended unique index blocks ordering same product repeatedly
mongoose.connection.on("connected", async () => {
  try {
    const coll = mongoose.connection.db.collection("orders");
    const indexes = await coll.indexes();
    const bad = indexes.find((idx) => idx.unique && idx.key && idx.key["orderItems.product"] === 1);
    if (bad) {
      await coll.dropIndex(bad.name);
      console.log("Dropped unintended unique index:", bad.name);
    }
  } catch (e) {
    console.warn("Index check failed:", e.message);
  }
});

app.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`);
})
