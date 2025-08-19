import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from './pages/Home';
import Login from './pages/Login';
import Product from './pages/Product';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Signup from './pages/Signup';
import Navbar from './components/Navbar'; 
import { CartProvider } from "./Context/CartContext"; 
import {ProductProvider} from "./Context/ProductContext";
import Checkout from "./pages/Checkout";
import Thankyou from "./pages/Thankyou";
import { AuthProvider } from "./Context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import CategoryPage  from "./pages/CategoryPage";
import Contact from "./pages/Contact";
import OrderHistory from "./pages/OrderHistory";

const App = () => {
  return (
    <ProductProvider>
      <AuthProvider>
        <CartProvider>
          <Router>
            <Navbar />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/category/:category" element={<CategoryPage />} />
              <Route path="/product" element={<Product />} />
              <Route path="/product/:id" element={<ProductDetails />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/contact" element={<Contact/>} />

              <Route
                path="/cart"
                element={
                  <ProtectedRoute>
                    <Cart />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/checkout"
                element={
                  <ProtectedRoute>
                    <Checkout />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/orders"
                element={
                  <ProtectedRoute>
                    <OrderHistory />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/thankyou"
                element={
                  <ProtectedRoute>
                    <Thankyou />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </Router>
        </CartProvider>
      </AuthProvider>
    </ProductProvider>
  );
};

export default App;
