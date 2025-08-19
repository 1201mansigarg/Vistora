import axios from "axios";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import Product from "./models/productModel.js";

dotenv.config();
await connectDB();
const fetchAndSeedProducts= async()=>{
    try{
        const {data}= await axios.get("https://dummyjson.com/products?limit=100");

        const allowedCategories=[
          "smartphones","laptops","women-dresses",
          "women-shoes","mens-shirts","men-shoes","beauty","frangrances","skincare","home-decoration","groceries","furniture","women-bags","women-jeweleery","sunglasses" 
        ];
        const transformedProducts=data.products.map(p=>({
             name:p.title,
             description:p.description,
             price:p.price,
             category:p.category,
             image:p.thumbnail,
             rating:p.rating,
             numReviews:Math.floor(Math.random()*200)+1,
             countInStock:Math.floor(Math.random()*20)+1,

        }));

        await Product.deleteMany();
        await Product.insertMany(transformedProducts);

        console.log("Product seeded successfully from DummyJSON API");
        process.exit();
    }catch(error){
        console.error("Seeding failed:",error.message);
        process.exit(1);
    }
};
fetchAndSeedProducts();