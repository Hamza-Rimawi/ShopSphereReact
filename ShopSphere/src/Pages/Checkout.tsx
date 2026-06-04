import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useUserContext } from '../context/UserContext';
import WalletManager from '../components/WalletManager';
import { orderApi } from '../services/Api';
import toast from 'react-hot-toast';
import type { CheckOutRequest } from '../types/Order';

const Checkout = () => {
  const navigate = useNavigate();
  const { cartItems, cartTotal, clearCart } = useCart();
  const { user, updateUserBalance } = useUserContext();
  const [paymentMethod, setPaymentMethod] = useState('wallet');
  const [isProcessing, setIsProcessing] = useState(false);
  const [walletOpen,setwalletOpen]=useState(false);
  const handleCheckout = async () => {
    if(user){
    // Validate wallet balance
    if (paymentMethod === 'wallet' && user.balance < cartTotal) {
      toast.error('Insufficient balance. Please add money to wallet.');
      return;
    }

    setIsProcessing(true);

    try {
      // Prepare order data
      const CheckData:CheckOutRequest = {
        customerID: user.customerID,
        paymentMethod: paymentMethod === 'wallet' ? 'Wallet' : 'CashOnDelivery',
        cartItems: cartItems.map(item => ({
          productID: item.productId,
          quantity: item.quantity,
          price: item.price
        }))
      };

      // Call your checkout API (the stored procedure from earlier)
      const response = await orderApi.checkout(CheckData);

      if (response.success && response.orderId!==0) {
        // Deduct from wallet if wallet payment
        if (paymentMethod === 'wallet') {
          const newBalance = user.balance - cartTotal;
          updateUserBalance(newBalance);
        }

        // Clear cart
        clearCart();
        
        // Show success
        toast.success(` #${response.orderId} ${response.Message}`);
        
        // Redirect to orders page
        navigate('/orders');
      } else {
        toast.error(response.Message || 'Checkout failed');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error('Checkout failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  }};
 
  if(!user){
    
  return (
        <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-4">You Need to Sign in</h2>
        <button
          onClick={() => navigate('/Login')}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg"
        >
          Sign in
        </button>
      </div>
      )
}

  if (cartItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
        <button
          onClick={() => navigate('/')}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className='flex flex-row justify-between items-center mb-8'>
      <h1 className="text-2xl font-bold ">Checkout</h1>
      <button onClick={()=>navigate('/Cart')}>
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" className="size-10   hover:fill-red-600">
      <path stroke-linecap="round" stroke-linejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
      </button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column - Payment Methods */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Payment Method</h2>
          
          <div className="space-y-3">
            {/* Wallet Payment */}
            <label className="flex items-start p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="radio"
                name="paymentMethod"
                value="wallet"
                checked={paymentMethod === 'wallet'}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="mt-1 mr-3"
              />
              <div className="flex-1">
                <div className="flex justify-between items-center">
                  <span className="font-semibold">💰 Wallet Balance</span>
                  <span className="text-sm text-gray-500">
                    Available: ${user?.balance?.toFixed(2)}
                  </span>
                </div>
                <div className='flex flex-row justify-between items-center mt-2'>
                <p className="text-sm text-center text-gray-500">Pay using your wallet balance</p>
                <button className='  bg-blue-600 text-white px-2 py-1 rounded-lg font-normal hover:bg-blue-700 disabled:opacity-50'
                onClick={()=>setwalletOpen(!walletOpen)}>Fund Wallet</button>
                </div>
              </div>
            </label>
            
            {/* Cash on Delivery */}
            <label className="flex items-start p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="radio"
                name="paymentMethod"
                value="cod"
                checked={paymentMethod === 'cod'}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="mt-1 mr-3"
              />
              <div>
                <span className="font-semibold">🚚 Cash on Delivery</span>
                <p className="text-sm text-gray-500">Pay when you receive the order</p>
              </div>
            </label>
          </div>
          
          {/* Wallet Manager - Shows balance and add money */}
          {walletOpen && (
            <div className="mt-6">
              <WalletManager Close={()=>setwalletOpen(!walletOpen)} />
            </div>
          )}
        </div>
        
        {/* Right Column - Order Summary */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
          
          <div className="bg-white rounded-lg shadow p-6">
            {/* Order Items */}
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {cartItems.map((item) => (
                <div key={item.productId} className="flex justify-between text-sm">
                  <span>
                    {item.name} x{item.quantity}
                  </span>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            
            {/* Divider */}
            <div className="border-t my-4"></div>
            
            {/* Total */}
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>${cartTotal.toFixed(2)}</span>
            </div>
            
            {/* Checkout Button */}
            <button
              onClick={handleCheckout}
              disabled={isProcessing}
              className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
            >
              {isProcessing ? 'Processing...' : `Place Order $${cartTotal.toFixed(2)}`}
            </button>
            
            {/* Warning for insufficient balance */}
            {paymentMethod === 'wallet' && user?.balance < cartTotal && (
              <p className="text-red-500 text-sm text-center mt-3">
                Insufficient balance. Please add money to your wallet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;