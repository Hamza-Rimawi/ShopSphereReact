import Header from '../components/Header'
import Footer from '../components/Footer'
import ShippingTable from '../components/ShippingTable'
import { useUserContext } from '../context/UserContext'
import { Link } from 'react-router-dom'


const Shipping = () => {
    const {user} = useUserContext();
  if(!user){
    
  return (
         <div>
    <Header/>
      <div className="container mx-auto px-4 py-16 text-center h-[70vh]">
        <h2 className="text-2xl font-bold mb-4">You Need to Sign in</h2>
        <Link to="/Login" className="bg-blue-600 text-white px-6 py-2 rounded-lg inline-block">
          Sign in
        </Link>
      </div>
      <Footer/>
      </div>
      )
}
    return (
   <div>
    <Header/>
    <section className="container px-4 mx-auto min-h-[70vh] h-fit">
    <h1 className='text-3xl font-bold mb-5'>Shipping Orders</h1>
    <ShippingTable/>
</section>
<Footer/>
   </div>
  )
}

export default Shipping