import React, { useContext, useState } from "react";
import{useParams,Link} from "react-router-dom";
import "./ProductDetails.css";
import { ProductContext } from "../Context/ProductContext";
import { CartContext } from "../Context/CartContext";
import { AuthContext } from "../Context/AuthContext";
import axios from "axios";
const ProductDetails=()=>{
    const {id}=useParams();
    const{allProducts} =useContext(ProductContext);
    const{addToCart}=useContext(CartContext);
    const { token } = useContext(AuthContext);
    const [review, setReview] = useState({ rating: 5, comment: "" });
    const product = allProducts.find((p) => String(p._id) === String(id));

    if(!product){
        return <h2>Product not found</h2>
    }
    return(
        <div className="product-detail-container">
            <img src={product.image} alt={product.name} className="detail-img"></img>
            <div className="detail-info">
                <h2>{product.name}</h2>
                {(product.rating != null) && (
                  <p style={{ margin: '6px 0' }}>
                    Rating: {product.rating} ⭐ ({product.numReviews || 0} reviews)
                  </p>
                )}
                <p className="detail-price">₹{product.price.toLocaleString("en-IN")}</p>
                <p className="detail-description">{product.description}</p>
                <button className="product-btn" onClick={()=>addToCart(product)}> Add to Cart</button>
                <div className="reviews-box" style={{ marginTop: 16 }}>
                  <h3>Rate this product</h3>
                  <form onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      await axios.post(
                        `http://localhost:5000/api/products/${id}/reviews`,
                        review,
                        { headers: { Authorization: `Bearer ${token}` } }
                      );
                      alert("Thanks for your review!");
                    } catch (err) {
                      alert(err.response?.data?.message || "Failed to add review");
                    }
                  }}>
                    <select
                      value={review.rating}
                      onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })}
                    >
                      <option value={5}>5</option>
                      <option value={4}>4</option>
                      <option value={3}>3</option>
                      <option value={2}>2</option>
                      <option value={1}>1</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Write a short review"
                      value={review.comment}
                      onChange={(e) => setReview({ ...review, comment: e.target.value })}
                    />
                    <button type="submit" className="product-btn">Submit</button>
                  </form>
                </div>
                <br/>
                <Link to="/" className="back-link">⬅ Go Back</Link>
            </div>
            </div>
    );
};
export default ProductDetails;