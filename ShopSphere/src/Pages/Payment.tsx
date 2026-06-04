import { useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import WalletTransactionstable from "../components/WalletTransactionstable";
import OrderPaymentTable from "../components/OrderPaymentTable";



const Payment = () => {
        const [walletTransactionsopen,setwalletTransactionsopen] = useState<boolean>(true);
        const [orderPaymentOpen,setorderPaymentOpen] = useState<boolean>(true);
  return (   <>
    <Header/>
    <div className='container mx-auto  px-4 min-h-[70vh] h-fit  '>
        <div onClick={()=>setwalletTransactionsopen(!walletTransactionsopen)} className='bg-[#111827] mb-10 rounded-lg shadow cursor-pointer flex justify-between p-1 '>
        <h1 className='font-bold text-3xl text-white'>Wallet Transactions</h1>
        {!walletTransactionsopen&&
<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" className="size-10 text-white">
<path stroke-linecap="round" stroke-linejoin="round" d="m9 12.75 3 3m0 0 3-3m-3 3v-7.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
</svg>}
{
    walletTransactionsopen&&
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" className="size-10 text-white">
  <path stroke-linecap="round" stroke-linejoin="round" d="m15 11.25-3-3m0 0-3 3m3-3v7.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
</svg>
}
        </div>
        {walletTransactionsopen&&
        <div>
            <WalletTransactionstable/>
        </div>}
                <div onClick={()=>setorderPaymentOpen(!orderPaymentOpen)} className='bg-[#111827] mb-10 mt-5 rounded-lg shadow cursor-pointer flex justify-between p-1'>
        <h1 className='font-bold text-3xl text-white'>Order Payments</h1>
        {!orderPaymentOpen&&
<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" className="size-10 text-white">
<path stroke-linecap="round" stroke-linejoin="round" d="m9 12.75 3 3m0 0 3-3m-3 3v-7.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
</svg>}
{
    orderPaymentOpen&&
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" className="size-10 text-white">
  <path stroke-linecap="round" stroke-linejoin="round" d="m15 11.25-3-3m0 0-3 3m3-3v7.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
</svg>
}
        </div>
        {orderPaymentOpen&&
        <div>
            <OrderPaymentTable/>
        </div>
        }
    </div>
    <Footer/>
    </>
  )
}

export default Payment