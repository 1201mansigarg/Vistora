import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Home.css';
import { ProductContext } from '../Context/ProductContext';
import { CartContext } from '../Context/CartContext';

const Home = () => {
  const { allProducts } = useContext(ProductContext);
  const { addToCart, cartItems, increaseQty, decreaseQty } = useContext(CartContext);
  const featuredProducts = allProducts?.slice(0, 4) || [];
  const navigate = useNavigate();

  const getQty = (id) => {
    const item = cartItems.find((item) => item.product === id);
    return item ? item.quantity : 0;
  };

  const handleCategoryClick = (category) => {
    navigate(`/category/${category}`);
  };

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { from: 'bot', text: "Hi! I'm Vistora Assistant. Ask me about products, orders, or navigation." },
  ]);
  const [input, setInput] = useState('');
  const [suggestions, setSuggestions] = useState([
    'orders', 'cart', 'show laptops', 'search fragrances', 'categories', 'contact support'
  ]);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    const text = input.trim();
    const lower = text.toLowerCase();
    const userMsg = { from: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    // Intent rules
    const navigateTo = (path) => {
      try { navigate(path); } catch (_) {}
    };

    const categoryMap = {
      laptops: 'laptops',
      furniture: 'furniture',
      fragrances: 'fragrances',
      beauty: 'beauty',
      groceries: 'groceries',
      'home decoration': 'home-decoration',
      'kitchen accessories': 'kitchen-accessories',
      "men's shirts": 'mens-shirts',
      "men's shoes": 'mens-shoes',
      "men's watches": 'mens-watches',
      'mobile accessories': 'mobile-accessories',
      phones: 'smartphones',
      smartphone: 'smartphones',
      smartphones: 'smartphones',
    };

    let reply = '';
    let handled = false;

    // Greetings / Help
    if (/^(hi|hello|hey)\b|\bhelp\b/.test(lower)) {
      reply = "Hi! I can help you find products and place orders. Try: 'orders', 'cart', 'show laptops', 'search fragrances'.";
      handled = true;
    }

    // Orders
    if (!handled && (lower.includes('orders') || lower.includes('order history'))) {
      reply = 'Opening your Orders page...';
      navigateTo('/orders');
      handled = true;
    }

    // Cart and Checkout
    if (!handled && (lower.includes('cart') || lower.includes('checkout'))) {
      reply = lower.includes('checkout')
        ? 'Go to your cart and click Proceed to Checkout.'
        : 'Opening your cart...';
      if (lower.includes('cart')) navigateTo('/cart');
      handled = true;
    }

    // Payment info
    if (!handled && (lower.includes('payment') || lower.includes('card') || lower.includes('otp'))) {
      reply = 'Card payments are processed instantly (no OTP). COD is also available.';
      handled = true;
    }

    // Returns / Refunds / Shipping
    if (!handled && (lower.includes('return') || lower.includes('refund'))) {
      reply = 'Returns/refunds: contact us via Contact page within 7 days with your order ID.';
      handled = true;
    }
    if (!handled && (lower.includes('shipping') || lower.includes('delivery'))) {
      reply = 'Shipping: most orders ship within 24-48 hours. You can track from the Orders page.';
      handled = true;
    }

    // Contact / Support
    if (!handled && (lower.includes('contact') || lower.includes('support') || lower.includes('help center'))) {
      reply = 'Opening Contact page for support...';
      navigateTo('/contact');
      handled = true;
    }

    // Search intents: "search X" or "find X" or "show X"
    const searchMatch = lower.match(/^(search|find)\s+(.+)/);
    const showMatch = lower.match(/^show\s+(.+)/);
    if (!handled && searchMatch) {
      const q = searchMatch[2].trim();
      reply = `Searching for "${q}" in products...`;
      navigateTo(`/product?q=${encodeURIComponent(q)}`);
      handled = true;
    }
    if (!handled && showMatch) {
      const term = showMatch[1].trim();
      const normalized = term.toLowerCase();
      if (categoryMap[normalized]) {
        reply = `Opening ${term} category...`;
        navigateTo(`/category/${categoryMap[normalized]}`);
      } else {
        reply = `Showing results for "${term}"...`;
        navigateTo(`/product?q=${encodeURIComponent(term)}`);
      }
      handled = true;
    }

    // Phones / Smartphones
    if (!handled && (lower.includes('phone') || lower.includes('smartphone'))) {
      reply = 'Showing smartphones...';
      navigateTo('/product?q=phone');
      handled = true;
    }

    // Categories list
    if (!handled && (lower === 'categories' || lower.includes('category'))) {
      const list = Object.keys(categoryMap)
        .filter(k => !['phones','smartphone','smartphones'].includes(k))
        .map(k => k.replace(/\b\w/g, c => c.toUpperCase()))
        .slice(0, 10)
        .join(', ');
      reply = `Popular categories: ${list}. Try "show laptops" or "show beauty".`;
      setSuggestions(['show laptops','show furniture','show beauty','show fragrances','show groceries']);
      handled = true;
    }

    // Track order
    const trackMatch = lower.match(/^(track|status)\s+([a-f0-9]{24})/);
    if (!handled && trackMatch) {
      const orderId = trackMatch[2];
      reply = `Order ${orderId} status: Processing (demo). Check Orders page for details.`;
      handled = true;
    }

    // Open product by name
    const openProd = lower.match(/^open\s+product\s+(.+)/);
    if (!handled && openProd) {
      const name = openProd[1].trim();
      reply = `Opening product results for "${name}"...`;
      navigateTo(`/product?q=${encodeURIComponent(name)}`);
      handled = true;
    }

    // Deals / Discounts
    if (!handled && (lower.includes('deal') || lower.includes('discount') || lower.includes('sale'))) {
      reply = 'Tip: search for keywords like "sale", "discount", or check Featured products.';
      navigateTo('/product?q=sale');
      handled = true;
    }

    // Clear chat
    if (!handled && (lower === 'clear chat' || lower === 'reset chat')) {
      setMessages([{ from: 'bot', text: "Chat cleared. How can I help you? Try 'orders', 'cart', 'show laptops'." }]);
      setSuggestions(['orders','cart','show laptops','search fragrances','categories']);
      return;
    }

    // Close chat
    if (!handled && (lower === 'close' || lower === 'close chat' || lower === 'bye')) {
      reply = 'Closing chat. Have a great day!';
      setTimeout(() => setOpen(false), 500);
      handled = true;
    }

    // Default fallback
    if (!handled) {
      reply = "Sorry, I didn't get that. Try 'orders', 'cart', 'show laptops', or 'search fragrances'.";
    }

    // Update suggestion chips heuristically
    if (handled && (lower.includes('order'))) setSuggestions(['track 507f1f77bcf86cd799439011','orders','cart']);
    else if (handled && (lower.includes('cart') || lower.includes('checkout'))) setSuggestions(['orders','show laptops','search fragrances']);
    else if (handled && (lower.startsWith('search') || lower.startsWith('show'))) setSuggestions(['show beauty','show fragrances','search phone']);
    else setSuggestions(['orders','cart','show laptops','search fragrances','categories','contact support']);

    setTimeout(() => setMessages((prev) => [...prev, { from: 'bot', text: reply }]), 250);
  };

  const sendSuggestion = (text) => {
    setInput(text);
    setTimeout(() => handleSend(), 0);
  };

  return (
    <>
      <section className='home-hero'>
        <div className='hero-content'>
          <h1>Welcome to Vistora</h1>
          <p>Your one-stop destination for all things trendy and affordable.</p>
          <Link to="/product" className='hero-btn'>Shop Now</Link>
        </div>
      </section>

      <section className='category-section'>
        <h2>Shop by Category</h2>
        <div className='category-grid'>
          <div className='category-card' onClick={() => handleCategoryClick('furniture')}>
            <h3>🪑 furniture</h3>
          </div>
          <div className='category-card' onClick={() => handleCategoryClick('laptops')}>
            <h3>💻 Laptops</h3>
          </div>
          <div className='category-card' onClick={() => handleCategoryClick('fragrances')}>
            <h3>🌸 Fragrances</h3>
          </div>
          <div className='category-card' onClick={() => handleCategoryClick('beauty')}>
            <h3>💄Beauty</h3>
          </div>
          <div className='category-card' onClick={() => handleCategoryClick('groceries')}>
            <h3>🛒 Groceries</h3>
          </div>
          <div className='category-card' onClick={() => handleCategoryClick('home-decoration')}>
            <h3>🖼️  Home Decoration</h3>
          </div>
          <div className='category-card' onClick={() => handleCategoryClick('kitchen-accessories')}>
            <h3>🍴 Kitchen Accessories</h3>
          </div>
          <div className='category-card' onClick={() => handleCategoryClick('mens-shirts')}>
            <h3>👕 Men's Shirt</h3>
          </div>
          <div className='category-card' onClick={() => handleCategoryClick('mens-shoes')}>
            <h3>👞 Men's Shoes</h3>
          </div>
          <div className='category-card' onClick={() => handleCategoryClick('mens-watches')}>
            <h3>⌚ Men's Watch</h3>
          </div>
          <div className='category-card' onClick={() => handleCategoryClick('mobile-accessories')}>
            <h3>📱 Mobile Accessories</h3>
          </div>
          
        </div>
      </section>

      <section className='featured-section'>
        <h2>Featured Products</h2>
        <div className='product-grid'>
          {featuredProducts.map((product) => {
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
                    <button className='product-btn add-btn' onClick={() => addToCart(product)}> Add to Cart</button>
                  ) : (
                    <div className='qty-control'>
                      <button onClick={() => decreaseQty(product._id)} className='qty-btn'>-</button>
                      <span className='qty-count'>{quantity}</span>
                      <button onClick={() => increaseQty(product._id)} className='qty-btn'>+</button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className={`chatbot ${open ? 'open' : ''}`}>
        {!open && (
          <button
            className='chatbot-toggle'
            onClick={() => setOpen(true)}
            aria-label="Open chat"
            title="Chat with us"
          >
            <span className="icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 6.75C4 5.23122 5.23122 4 6.75 4H17.25C18.7688 4 20 5.23122 20 6.75V13.25C20 14.7688 18.7688 16 17.25 16H9L5.6 18.6C5.07071 19.0107 4.25 18.6335 4.25 17.975V6.75C4.25 6.75 4.25 6.75 4 6.75Z" fill="currentColor"/>
              </svg>
            </span>
          </button>
        )}
        {open && (
          <div className='chatbot-window'>
            <div className='chatbot-header'>
              <span>Vistora Assistant</span>
              <button onClick={() => setOpen(false)}>×</button>
            </div>
            <div className='chatbot-messages'>
              {messages.map((m, i) => (
                <div key={i} className={`msg ${m.from}`}>{m.text}</div>
              ))}
              <div ref={bottomRef} />
            </div>
            <div className='chatbot-suggestions'>
              {suggestions.map((s, idx) => (
                <button key={idx} className='chip' onClick={() => sendSuggestion(s)}>{s}</button>
              ))}
            </div>
            <div className='chatbot-input'>
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder='Type your message...' />
              <button onClick={handleSend}>Send</button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Home;
