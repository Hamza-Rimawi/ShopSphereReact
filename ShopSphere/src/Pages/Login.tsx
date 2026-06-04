import  { useState } from 'react'
import image from '../image/ymefn.jpg'
import {authApi} from '../services/Api'
import toast from 'react-hot-toast';
import { Link} from 'react-router-dom';

const Login = () => {
    const[username,setuserName]=useState<string>("");
    const[password,setPassword]=useState<string>("");
    const[disableloginbtn,setdisableloginbtn]=useState<boolean>(false);
    const handlsubmit=async()=>{
        const logindata ={
            username,
            password
        }
        try{
            setdisableloginbtn(true)
        await authApi.login(logindata);
            toast.success("Login successful");
            window.location.replace("/") // to reload the page and update the user context
       
        }
       catch (error) {
        console.log(error)
        toast.error("invalid login credentials");
      }
    finally{
        setdisableloginbtn(false)
    }
    }
  return (
    <div className=' h-screen flex justify-center items-center '>
            
<img className=' w-full h-full absolute -z-50  object-cover ' src={image} alt="" />

            

    <div className='mx-2 w-full max-w-sm'>
        
    <div className=" w-full max-w-sm mx-auto overflow-hidden bg-white rounded-lg shadow-md dark:bg-gray-800">
    <div className="px-6 py-4">
        <div className="flex justify-center mx-auto">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="white" className="size-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
        </svg>
        </div>

        <h3 className="mt-3 text-xl font-medium text-center text-gray-600 dark:text-gray-200">Welcome</h3>

        <p className="mt-1 text-center text-gray-500 dark:text-gray-400">Login or create account</p>

        <form>
            <div className="w-full mt-4">
                <input className="block w-full px-4 py-2 mt-2 text-gray-700 placeholder-gray-500 bg-white border rounded-lg dark:placeholder-gray-400 focus:border-blue-400 dark:focus:border-blue-300 focus:ring-opacity-40 focus:outline-none focus:ring focus:ring-blue-300" 
                type="text" 
                placeholder="Username" 
                value={username}
                onChange={(e)=>{setuserName(e.target.value)}}
                aria-label="Username" />
            </div>

            <div className="w-full mt-4">
                <input 
                className="block w-full px-4 py-2 mt-2 text-gray-700 placeholder-gray-500 bg-white border rounded-lg dark:placeholder-gray-400 focus:border-blue-400 dark:focus:border-blue-300 focus:ring-opacity-40 focus:outline-none focus:ring focus:ring-blue-300" 
                type="password"
                 placeholder="Password"
                 value={password}
                 onChange={(e)=>{setPassword(e.target.value)}} 
                 aria-label="Password" />
            </div>

            <div className="flex items-center justify-between mt-4">

                <button onClick={handlsubmit} disabled={disableloginbtn} className="px-6 py-2 text-sm font-medium tracking-wide text-white capitalize transition-colors duration-300 transform bg-blue-500 rounded-lg hover:bg-blue-400 focus:outline-none focus:ring focus:ring-blue-300 focus:ring-opacity-50">
                    Sign In
                </button>
            </div>
        </form>
    </div>

    <div className="flex items-center justify-center py-4 text-center bg-gray-50 dark:bg-gray-700">
        <span className="text-sm text-gray-600 dark:text-gray-200">Don't have an account? </span>

        <Link to="/Register" className="mx-2 text-sm font-bold text-blue-500 dark:text-blue-400 hover:underline">Register</Link>
    </div>
    </div>
</div>
</div>

  )
}

export default Login