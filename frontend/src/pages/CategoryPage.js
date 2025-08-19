import React, { useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ProductContext } from '../Context/ProductContext';
import { CartContext } from '../Context/CartContext';
import './CategoryPage.css';

const CategoryPage = () => {
  const { category } = useParams(); 
  const { allProducts } = useContext(ProductContext);
  const { addToCart, cartItems, increaseQty, decreaseQty } = useContext(CartContext);

  const getQty = (id) => {
    const item = cartItems.find((item) => item.product === id);
    return item ? item.quantity : 0;
  };

  const filteredProducts = allProducts.filter((product) =>
    product?.category?.toLowerCase() === category?.toLowerCase()
  );

  return (
    <section className='category-page'>
      <h2 className='category-title'>{category?.toUpperCase()||"Category"}</h2>
      {filteredProducts.length === 0 ? (
        <p className='no-products'>No products available in this category.</p>
      ) : (
        <div className='product-grid'>
          {filteredProducts.map((product) => {
            const id = product._id;
            const quantity = getQty(id);
            return (
              <div className='product-card' key={id}>
                <Link to={`/product/${id}`} className='link-no-decoration'>
                  <img src={product.image} alt={product.name} />
                </Link>
                <h3>{product.name}</h3>
                <p>₹{product.price.toLocaleString('en-IN')}</p>
                <div className='shop-buttons'>
                  {quantity === 0 ? (
                    <button className='product-btn add-btn' onClick={() => addToCart(product)}>
                      Add to Cart
                    </button>
                  ) : (
                    <div className='qty-control'>
                      <button onClick={() => decreaseQty(id)} className='qty-btn'>-</button>
                      <span className='qty-count'>{quantity}</span>
                      <button onClick={() => increaseQty(id)} className='qty-btn'>+</button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default CategoryPage;
