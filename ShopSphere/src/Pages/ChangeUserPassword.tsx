
import Header from '../components/Header'
import Footer from '../components/Footer'
import { useUserContext } from '../context/UserContext'
import { useForm } from 'react-hook-form'
import type { SubmitHandler} from 'react-hook-form'
import  { authApi } from '../services/Api'
import type { ChangeUserPasswordData } from '../types/Customer'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'

type formtypsinput={
    newPassword:string,
    currentPassword:string,
    confirmPassword:string
}
const ChangeUserPassword = () => {
    const {user}=useUserContext()
    const {register,handleSubmit ,watch, formState:{errors,isSubmitting}}=useForm<formtypsinput>()
    const onSubmit:SubmitHandler<formtypsinput>=(data)=>{
        const Changpassworddata:ChangeUserPasswordData={
        currentPassword:data.currentPassword,
        newPassword:data.newPassword
        }
        
        const ChangePassword=async()=>{
            try{
                if(user?.customerID){
            const Response= await authApi.ChangePassword(user?.customerID,Changpassworddata);
            toast.success(`${Response}`)}
        }
        catch(error)
        {
            console.log(error);
            toast.error('Failed To Change Password')
        }
        }
ChangePassword();
}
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
    <Header />
      <div className="container mx-auto px-4 max-h-[130vh] h-[70vh] ">
        <h1 className='text-2xl font-black mb-5'>Change Password</h1>
    <div className="max-w-full max-h-full  px-8 py-4 bg-white rounded-lg shadow-md dark:bg-gray-800">
        <form  className="grid grid-cols-1 gap-3" onSubmit={handleSubmit(onSubmit)}>
         <div className='flex flex-col'>
        <label htmlFor="currentPassword" className='text-white'>
            current Password
        </label>
        <input
    type="password"
        id='currentPassword' 
        placeholder='Current Password'
    className="block w-full px-4 py-2 mt-2 text-gray-700 placeholder-gray-500 bg-white border rounded-lg dark:placeholder-gray-400 focus:border-blue-400 dark:focus:border-blue-300 focus:ring-opacity-40 focus:outline-none focus:ring focus:ring-blue-300" 
    {...register("currentPassword", {
        required: "Current Password is required",
        minLength: {
            value: 6,
            message: "Current Password must be at least 6 characters"
        },
        maxLength: {
            value: 50,
            message: "Current Password must not exceed 50 characters"
        },
        validate: {
            hasUpperCase: (value) => /[A-Z]/.test(value) || "Current Password must contain at least one uppercase letter",
            hasLowerCase: (value) => /[a-z]/.test(value) || "Current Password must contain at least one lowercase letter",
            hasNumber: (value) => /[0-9]/.test(value) || "Current Password must contain at least one number",
            hasSpecialChar: (value) => /[!@#$%^&*(),.?":{}|<>]/.test(value) || "Current Password must contain at least one special character"
        }
    })}
/>
{errors.currentPassword && <span className="text-red-500">{errors.currentPassword.message}</span>}
        </div>
                 <div className='flex flex-col'>
        <label htmlFor="newPassword" className='text-white'>
            New Password
        </label>
        <input
    type="password"
        id='newPassword' 
        placeholder='New Password'
    className="block w-full px-4 py-2 mt-2 text-gray-700 placeholder-gray-500 bg-white border rounded-lg dark:placeholder-gray-400 focus:border-blue-400 dark:focus:border-blue-300 focus:ring-opacity-40 focus:outline-none focus:ring focus:ring-blue-300" 
    {...register("newPassword", {
        required: "New Password is required",
        minLength: {
            value: 6,
            message: "New Password must be at least 6 characters"
        },
        maxLength: {
            value: 50,
            message: "New Password must not exceed 50 characters"
        },
        validate: {
            hasUpperCase: (value) => /[A-Z]/.test(value) || "New Password must contain at least one uppercase letter",
            hasLowerCase: (value) => /[a-z]/.test(value) || "New Password must contain at least one lowercase letter",
            hasNumber: (value) => /[0-9]/.test(value) || "New Password must contain at least one number",
            hasSpecialChar: (value) => /[!@#$%^&*(),.?":{}|<>]/.test(value) || "New Password must contain at least one special character"
        }
    })}
/>
{errors.newPassword && <span className="text-red-500">{errors.newPassword.message}</span>}
        </div>
        <div className='flex flex-col'>
        <label htmlFor="confirmPassword" className='text-white'>
            Confirm Password
        </label>
        <input
        className="block w-full px-4 py-2 mt-2 text-gray-700 placeholder-gray-500 bg-white border rounded-lg dark:placeholder-gray-400 focus:border-blue-400 dark:focus:border-blue-300 focus:ring-opacity-40 focus:outline-none focus:ring focus:ring-blue-300" 
        id='confirmPassword' 
        placeholder='Confirm Password'
        type="password"
    {...register("confirmPassword", {
        required: "Please confirm your password",
        validate: (value) => value === watch("newPassword") || "Passwords do not match"
    })}
/>
{errors.confirmPassword && <span className="text-red-500">{errors.confirmPassword.message}</span>}
        </div>
        <div className="flex flex-row-reverse items-center justify-center gap-2 mt-4 ">
    <button 
    type='submit' 
    disabled={isSubmitting} 
    className="px-3 py-1 text-sm font-bold text-gray-100 transition-colors duration-300 transform bg-gray-600 rounded cursor-pointer hover:bg-gray-500">
        {!isSubmitting?'Change':'Loading'}</button>
    </div>
        </form>
</div>
</div>
<Footer/>
    </div>
  )
}
export default ChangeUserPassword