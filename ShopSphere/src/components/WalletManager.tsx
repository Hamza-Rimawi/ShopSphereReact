// src/components/WalletManager.jsx
import { useState } from 'react';
import { useUserContext } from '../context/UserContext';
import toast from 'react-hot-toast';
import { walletApi } from '../services/Api';
import type { AddWalletMoneyRequest } from '../types/Wallet';
import { createPortal } from 'react-dom';

interface walletManagerprops{
  Close():void
}
const WalletManager = ({Close}:walletManagerprops) => {
  const { user, updateUserBalance } = useUserContext();
  const [amount, setAmount] = useState(100);
  const handelonClose=()=>{
    Close();
  }
  const handleAddMoney = async () => {
    // Simulate payment processing
    toast.loading('Processing payment...');
    try{
    if(!user){
      throw new Error
    }else{

    await new Promise(resolve => setTimeout(resolve, 1000));
    const addRequest:AddWalletMoneyRequest ={
      amount:amount,
      customerID:user?.customerID,
      paymentMethod:'Demo'
    }
    // Add money to wallet
    const newBalance = user.balance + amount;
    const response = await walletApi.AddWalletMoney(addRequest)
    updateUserBalance(newBalance);
    toast.dismissAll();
    toast.success(`$${newBalance} ${response} to wallet successfully!`);
    handelonClose();
    setAmount(100);}}
    catch(error){
      console.log(error)
      toast.error('falid to fund the wallet')
    }
  };

  const presetAmounts = [50, 100, 200, 500];

  return (
    <>
    {createPortal(
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 ">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-2">
            <div className='flex flex-row mb-4 justify-between'>
            <h2 className="text-xl font-bold ">Fund Wallet</h2>
            <h2 className="text-xl font-bold ">Balance:${user?.balance}</h2>
            </div>
            {/* Preset Amounts */}
            <div className="grid grid-cols-4 gap-2 mb-4">
              {presetAmounts.map((amt) => (
                <button
                  key={amt}
                  onClick={() => setAmount(amt)}
                  className={`py-2 px-3 rounded-lg border ${
                    amount === amt 
                      ? 'bg-blue-600 text-white border-blue-600' 
                      : 'border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  ${amt}
                </button>
              ))}
            </div>
            
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Custom Amount
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                min="1"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div className="bg-gray-50 rounded-lg p-3 mb-4 text-sm">
              <p className="font-semibold text-gray-700">💳 Demo Payment</p>
              <p className="text-gray-500 text-xs">No real charge. Card: 4242 4242 4242 4242</p>
            </div>
            
            <button
              onClick={handleAddMoney}
              className="w-full bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700"
            >
              Add ${amount} to Wallet
            </button>
            
            <button
              onClick={() => handelonClose()}
              className="w-full text-gray-500 py-2 mt-2 hover:text-gray-700"
            >
              Cancel
            </button>
          </div>
        </div>
      ,document.body)}
    </>
  );
};

export default WalletManager;