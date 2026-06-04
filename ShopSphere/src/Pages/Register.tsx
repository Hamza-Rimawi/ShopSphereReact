
import Header from '../components/Header'
import Footer from '../components/Footer'
import { useForm } from 'react-hook-form'
import type { SubmitHandler} from 'react-hook-form'
import  { authApi } from '../services/Api'
import type { CustomerRegister } from '../types/Customer'
import toast from 'react-hot-toast'
import { useUserContext } from '../context/UserContext'


type formtypsinput={
    username:string,
    email:string,
    phone:string,
    address:string,
    fullname:string,
    password:string,
    confirmPassword:string
}
const Register = () => {
    const {user}=useUserContext()
    const {register,handleSubmit ,watch, formState:{errors,isSubmitting}}=useForm<formtypsinput>()
    const onSubmit:SubmitHandler<formtypsinput>=(data)=>{
         const userregisterdata:CustomerRegister={
            username:data.username,
            address:data.address,
            email:data.email,
            name:data.fullname,
            phone:data.phone,
            password:data.password
        }

        
        const Registeruser=async()=>{
            try{
            const registerResponse= await authApi.register(userregisterdata);
            await authApi.login({username:registerResponse.username,password:data.password});
            toast.success(`Successfully registered: ${registerResponse.username}`);
        }
        catch(error)
        {
            console.log(error);
            toast.error('Failed to Register')
        }
        }
Registeruser();
}
if(user){
    
  return (
         <div>
    <Header/>
      <div className="container mx-auto px-4 py-16 text-center h-[70vh]">
        <h2 className="text-2xl font-bold mb-4">You Need to Sign in</h2>
        <button onClick={async () => await authApi.logout()} className="bg-blue-600 text-white px-6 py-2 rounded-lg inline-block">
          Logout
        </button>
      </div>
      <Footer/>
      </div>)
}
else
  return (
    <div>
    <Header />
      <div className="container mx-auto px-4 max-h-[130vh] ">
        <h1 className='text-2xl font-black mb-5'>Register</h1>
    <div className="max-w-full max-h-full  px-8 py-4 bg-white rounded-lg shadow-md dark:bg-gray-800">
        <form  className="grid grid-cols-1 gap-3 md:grid-cols-2" onSubmit={handleSubmit(onSubmit)}>
                    <div className='flex flex-col'>
        <label htmlFor="Username" className='text-white'>
            Username
        </label>
        <input 
          {...register("username", {
        required: "Username is required",
        minLength: {
            value: 3,
            message: "Username must be at least 3 characters"
        },
        maxLength: {
            value: 20,
            message: "Username must not exceed 20 characters"
        },
        pattern: {
            value: /^[a-zA-Z0-9_]+$/,
            message: "Username can only contain letters, numbers, and underscores"
        },
        validate: {
            noSpaces: (value) => !value.includes(' ') || "Username cannot contain spaces",
            noSpecialChars: (value) => /^[a-zA-Z0-9_]+$/.test(value) || "Username can only contain letters, numbers, and underscores",
            startsWithLetter: (value) => /^[a-zA-Z]/.test(value) || "Username must start with a letter"
        }
    })}

        type="text" 
        id='username' 
        name='username' 
        placeholder='Username'
        className="block w-full px-4 py-2 mt-2 text-gray-700 placeholder-gray-500 bg-white border rounded-lg dark:placeholder-gray-400 focus:border-blue-400 dark:focus:border-blue-300 focus:ring-opacity-40 focus:outline-none focus:ring focus:ring-blue-300" />
        {errors.username && <div className="text-red-500">{errors.username.message}</div>}
        </div>
        <div className='flex flex-col'>
        <label htmlFor="fullname" className='text-white'>
            Full Name
        </label>
        <input
        {...register("fullname" ,
            {required:"Full name is required",
            validate:(value)=>{
             const pattern = /^[A-Za-z\s\-']+$/;
             if (!pattern.test(value)) 
        return "Full name must contain only letters, spaces, hyphens, or apostrophes";
        else
        return true;
    },minLength:{
        value:10,
        message:"Full Name must be at least 10 characters"
    }
    ,maxLength:{
        value:50,
        message:"Full name must not exceed 50 characters"
    }
}
)} 
        type="text" 
        id='fullname' 
        name='fullname' 
        placeholder='fullname' 

        className="block w-full px-4 py-2 mt-2 text-gray-700 placeholder-gray-500 bg-white border rounded-lg dark:placeholder-gray-400 focus:border-blue-400 dark:focus:border-blue-300 focus:ring-opacity-40 focus:outline-none focus:ring focus:ring-blue-300" />
        {errors.fullname&&<div className='text-red-500'>{errors.fullname.message}</div>}
        </div>
        <div className='flex flex-col'>
        <label htmlFor="Email" className='text-white'>
            Email Address
        </label>
        <input
        {...register("email",{
            required:"Email address is required",
           pattern: {
            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
            message: "Enter a valid email address (e.g., name@example.com)"
        }
            })}
        type="text" 
        id='email' 
        name='email' 
        placeholder='Email Address'
        className="block w-full px-4 py-2 mt-2 text-gray-700 placeholder-gray-500 bg-white border rounded-lg dark:placeholder-gray-400 focus:border-blue-400 dark:focus:border-blue-300 focus:ring-opacity-40 focus:outline-none focus:ring focus:ring-blue-300" />
        {errors.email&&<div className='text-red-500'>{errors.email.message}</div>}
        </div>
         <div className='flex flex-col'>
        <label htmlFor="Phone" className='text-white'>
            Password
        </label>
        <input
    type="password"
        id='password' 
        placeholder='Password'
    className="block w-full px-4 py-2 mt-2 text-gray-700 placeholder-gray-500 bg-white border rounded-lg dark:placeholder-gray-400 focus:border-blue-400 dark:focus:border-blue-300 focus:ring-opacity-40 focus:outline-none focus:ring focus:ring-blue-300" 
    {...register("password", {
        required: "Password is required",
        minLength: {
            value: 6,
            message: "Password must be at least 6 characters"
        },
        maxLength: {
            value: 50,
            message: "Password must not exceed 50 characters"
        },
        validate: {
            hasUpperCase: (value) => /[A-Z]/.test(value) || "Password must contain at least one uppercase letter",
            hasLowerCase: (value) => /[a-z]/.test(value) || "Password must contain at least one lowercase letter",
            hasNumber: (value) => /[0-9]/.test(value) || "Password must contain at least one number",
            hasSpecialChar: (value) => /[!@#$%^&*(),.?":{}|<>]/.test(value) || "Password must contain at least one special character"
        }
    })}
/>
{errors.password && <span className="text-red-500">{errors.password.message}</span>}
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
        validate: (value) => value === watch("password") || "Passwords do not match"
    })}
/>
{errors.confirmPassword && <span className="text-red-500">{errors.confirmPassword.message}</span>}
        </div>
        <div className='flex flex-col'>
        <label htmlFor="Phone" className='text-white'>
            Phone
        </label>
        <input
         {...register("phone", {
        required: "Phone number is required",
        minLength: {
            value: 10,
            message: "Phone number must be at least 10 digits"
        },
        maxLength: {
            value: 15,
            message: "Phone number must not exceed 15 digits"
        },
        pattern: {
            value: /^[0-9+\-\s()]+$/,
            message: "Enter a valid phone number (only digits, +, -, spaces, and parentheses)"
        },
        validate: (value) => {
            const digitsOnly = value.replace(/\D/g, '');
            if (digitsOnly.length < 10) {
                return "Phone number must contain at least 10 digits";
            }
            if (digitsOnly.length > 15) {
                return "Phone number must contain at most 15 digits";
            }
            return true;
        }
    })} 
        type="tel" 
        id='phone' 
        name='phone' 
        placeholder='Phone'

        className="block w-full px-4 py-2 mt-2 text-gray-700 placeholder-gray-500 bg-white border rounded-lg dark:placeholder-gray-400 focus:border-blue-400 dark:focus:border-blue-300 focus:ring-opacity-40 focus:outline-none focus:ring focus:ring-blue-300" />
        {errors.phone && <div className="text-red-500">{errors.phone.message}</div>}
        </div>
        <div className='flex flex-col col-span-1 md:col-span-2'>
        <label htmlFor="Address" className='text-white'>
            Address
        </label>
        <input
        {...register('address' , {required:"Address is required"})} 
        type="text" 
        id='address' 
        name='address' 
        placeholder='Address'

        className="block w-full px-4 py-2 mt-2 text-gray-700 placeholder-gray-500 bg-white border rounded-lg dark:placeholder-gray-400 focus:border-blue-400 dark:focus:border-blue-300 focus:ring-opacity-40 focus:outline-none focus:ring focus:ring-blue-300" />
        {errors.address&&<div className='text-red-500'>{errors.address.message}</div>}
        </div>
        <div className="flex flex-row-reverse items-center justify-center gap-2 mt-4 col-span-1 md:col-span-2 md:justify-start">
      <button 
      type='submit' 
      disabled={isSubmitting} 
      className="px-3 py-1 text-sm font-bold text-gray-100 transition-colors duration-300 transform bg-gray-600 rounded cursor-pointer hover:bg-gray-500">
        {!isSubmitting?'Register':'Lodaing'}</button>
     </div>
        </form>
</div>
</div>
<Footer/>
    </div>
  )
}

export default Register