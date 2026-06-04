// src/Pages/Cart.tsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.tsx';
import type { CartItem } from '../types/Cart';
import Header from '../components/Header.tsx';
import Footer from '../components/Footer.tsx';


const Cart: React.FC = () => {
  const { cartItems, cartTotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();

  const handleQuantityChange = (item: CartItem, newQuantity: number): void => {
    updateQuantity(item.productId, newQuantity);
  };

  if (cartItems.length === 0) {
    return (
        <div>
    <Header/>
      <div className="container mx-auto px-4 py-16 text-center h-[70vh]">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
        <Link to="/" className="bg-blue-600 text-white px-6 py-2 rounded-lg inline-block">
          Continue Shopping
        </Link>
      </div>
      <Footer/>
      </div>
    );
  }

  return (
  <div>
    <Header/>
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-8">Shopping Cart</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => (
            <div key={item.productId} className="flex gap-4 bg-white p-4 rounded-lg shadow-md dark:bg-gray-800 text-white">
              <img
                src={item.imgurl||'/placeholder.jpg'}
                alt={item.name}
                className="w-24 h-24 object-cover rounded"
              />
              
              <div className="flex-1">
                <Link to={`/ProductInfo/${item.productId}`}>
                  <h3 className="font-semibold hover:text-blue-600">{item.name}</h3>
                </Link>
                <p className="text-gray-600">${item.price}</p>
                
                <div className="flex items-center gap-2 mt-2">
                  <button
                    onClick={() => handleQuantityChange(item, item.quantity - 1)}
                    className="px-2 py-1 border font-bold text-white uppercase transition-colors duration-300 transform bg-gray-800 rounded dark:bg-gray-700 hover:bg-gray-700 dark:hover:bg-gray-600 disabled:opacity-50"
                  >
                    -
                  </button>
                  <span className="w-8 text-center">{item.quantity}</span>
                  <button
                    onClick={() => handleQuantityChange(item, item.quantity + 1)}
                    disabled={item.quantity >= item.stock}
                    className="px-2 py-1 border font-bold text-white uppercase transition-colors duration-300 transform bg-gray-800 rounded dark:bg-gray-700 hover:bg-gray-700 dark:hover:bg-gray-600 disabled:opacity-50"
                  > 
                    +
                  </button>
                  
                  <button
                    onClick={() => removeFromCart(item.productId)}
                    className="ml-4 text-red-500 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
              </div>
              
              <div className="text-right">
                <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>
        
        {/* Order Summary */}
        
        <div className="bg-white p-6 rounded-lg shadow-md dark:bg-gray-800 text-white">
          <h2 className="text-xl font-bold mb-4">Order Summary</h2>
          
          <div className="space-y-2 border-b pb-4">
            {cartItems.map((item) => (
              <div key={item.productId} className="flex justify-between text-sm">
                <span>{item.name} x{item.quantity}</span>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          
          <div className="flex justify-between font-bold text-lg mt-4">
            <span>Total:</span>
            <span>${cartTotal.toFixed(2)}</span>
          </div>
          
          <button
            onClick={() => navigate('/checkout')}
            className="w-full bg-blue-600 text-white py-3 rounded-lg mt-6 hover:bg-blue-700"
          >
            Proceed to Checkout
          </button>
          
          <button
            onClick={clearCart}
            className="w-full text-red-500 py-2 mt-2 hover:text-red-700"
          >
            Clear Cart
          </button>
        </div>
      </div>
      </div>
      <Footer />
    </div>
  );
};

export default Cart;