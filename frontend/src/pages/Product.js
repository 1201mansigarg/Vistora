import React, { useContext, useMemo } from "react";
import { ProductContext } from "../Context/ProductContext";
import { CartContext } from "../Context/CartContext";
import { Link, useLocation } from "react-router-dom";
import './Product.css';

const Product = () => {
  const { allProducts } = useContext(ProductContext);
  const { addToCart, cartItems, increaseQty, decreaseQty } = useContext(CartContext);
  const location = useLocation();

  const query = new URLSearchParams(location.search).get("q") || "";
  const filtered = useMemo(() => {
    if (!query) return allProducts;
    const q = query.toLowerCase();
    return allProducts.filter((p) =>
      (p.name || "").toLowerCase().includes(q) || (p.category || "").toLowerCase().includes(q)
    );
  }, [allProducts, query]);

  const getQty = (id) => {
    const item = cartItems.find((item) => item.product === id);
    return item ? item.quantity : 0;
  };

  return (
    <div className="product-page-wrapper">
      <h2>All Products</h2>
      <div className="shop-grid">
        {filtered.map((product) => {
          const quantity = getQty(product._id);

          return (
            <div className="shop-card" key={product._id}>
              <Link to={`/product/${product._id}`} className="link-no-decoration">
                <img src={product.image} alt={product.name} />
              </Link>
              <div className="shop-card-content">
                <h3>{product.name}</h3>
                <p>₹{product.price.toLocaleString('en-IN')}</p>
              </div>
              <div className="shop-buttons">
                {quantity === 0 ? (
                  <button onClick={() => addToCart(product)} className="shop-btn add-btn">Add to Cart</button>
                ) : (
                  <div className="qty-control">
                    <button onClick={() => decreaseQty(product._id)} className="qty-btn">-</button>
                    <span className="qty-count">{quantity}</span>
                    <button onClick={() => increaseQty(product._id)} className="qty-btn">+</button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Product;
