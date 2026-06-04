import  { useState } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import Orderinfo from '../components/Orderinfo'
import HistoryOrderinfo from '../components/HistoryOrderinfo'

const Orders = () => {
    const [orderinfoopen,setorderinfoopen] = useState<boolean>(true);
    const [Historyorderinfoopen,setHistoryorderinfoopen] = useState<boolean>(true);

  return (
    
    <>
    <Header/>
    <div className='container mx-auto  px-4 min-h-[70vh] h-fit  '>
        <div onClick={()=>setorderinfoopen(!orderinfoopen)} className='bg-[#111827] mb-10 rounded-lg shadow cursor-pointer flex justify-between p-1 '>
        <h1 className='font-bold text-3xl text-white'>Current Orders</h1>
        {!orderinfoopen&&
<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" className="size-10 text-white">
<path stroke-linecap="round" stroke-linejoin="round" d="m9 12.75 3 3m0 0 3-3m-3 3v-7.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
</svg>}
{
    orderinfoopen&&
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" className="size-10 text-white">
  <path stroke-linecap="round" stroke-linejoin="round" d="m15 11.25-3-3m0 0-3 3m3-3v7.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
</svg>
}
        </div>
        {orderinfoopen&&
        <div>
            <Orderinfo/>
        </div>}
                <div onClick={()=>setHistoryorderinfoopen(!Historyorderinfoopen)} className='bg-[#111827] mb-10 mt-5 rounded-lg shadow cursor-pointer flex justify-between p-1'>
        <h1 className='font-bold text-3xl text-white'>Orders History</h1>
        {!Historyorderinfoopen&&
<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" className="size-10 text-white">
<path stroke-linecap="round" stroke-linejoin="round" d="m9 12.75 3 3m0 0 3-3m-3 3v-7.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
</svg>}
{
    Historyorderinfoopen&&
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" className="size-10 text-white">
  <path stroke-linecap="round" stroke-linejoin="round" d="m15 11.25-3-3m0 0-3 3m3-3v7.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
</svg>
}
        </div>
        {Historyorderinfoopen&&
        <div>
            <HistoryOrderinfo/>
        </div>
        }
    </div>
    <Footer/>
    </>
  )
}

export default Orders