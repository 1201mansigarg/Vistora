import Product from "../models/productModel.js";
export const getAllProducts=async(req ,res)=>{
    try{
        const products=await Product.find();
        res.json(products);
    }catch(err){
        res.status(500).json({message:err.message});
    }
};

export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    // Simple aggregate: update rating and numReviews
    const newNum = (product.numReviews || 0) + 1;
    const newRating = ((product.rating || 0) * (product.numReviews || 0) + Number(rating || 0)) / newNum;
    product.numReviews = newNum;
    product.rating = Number(newRating.toFixed(1));
    await product.save();
    res.json({ message: "Review added", rating: product.rating, numReviews: product.numReviews });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};