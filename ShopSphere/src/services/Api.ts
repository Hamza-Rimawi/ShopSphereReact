// src/services/api.js
import axios from 'axios'
import type {ProductPageRequest,AddProductData, UpdateProduct} from '../types/Product';
import type { ProductCategory } from '../types/ProductCategory';
import type {CheckOutRequest, OrderCountRequest, OrderPageRequest} from '../types/Order'
import type { LoginData } from '../types/Login';
import type { CustomerRegister, CustomerUpdate,ChangeUserPasswordData, GetallCustomerRequest, Customer } from '../types/Customer';
import type{AddWalletMoneyRequest} from '../types/Wallet';
import type { AddImage, UpdateImage } from '../types/ProductImages';
import type { ShippingCountRequest, ShippingPageRequest } from '../types/Shipping';
import type { AddReviewData, UpdateReviewData } from '../types/Review';

// Base URL - change to your API URL

const API_BASE_URL = 'https://shopsphere-api-a4zz.onrender.com/api' // Development
// const API_BASE_URL = 'https://yourdomain.com/api' // Production

// Cloudinary configuration
const CLOUDINARY_CLOUD_NAME = 'dmgg3nxe8'; // ← Replace with your Cloudinary cloud name
const CLOUDINARY_UPLOAD_PRESET = 'shopsphere_preset'; // ← Your upload preset

// Create axios instance
export const privateApi  = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})
export const publicApi = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});
// ✅ Request interceptor - Add token to every request
privateApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);
privateApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // If unauthorized and not already retrying
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        // Attempt to refresh the token
        const refreshToken = localStorage.getItem('refreshToken');
        const user = localStorage.getItem('ShopSphere_User');
        const username = user ? JSON.parse(user).username : null;
        
        if (!refreshToken || !username) {
          // No refresh token, redirect to login
          handleLogout();
          return Promise.reject(error);
        }
        
        const response = await axios.post(`${API_BASE_URL}/ShopSphere/Authentication/refresh`, {
          userName: username,
          refreshToken: refreshToken
        });
        
        // Store new tokens
        localStorage.setItem('accessToken', response.data.accessToken);
        localStorage.setItem('refreshToken', response.data.refreshToken);
        
        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${response.data.accessToken}`;
        return privateApi(originalRequest);
        
      } catch (refreshError) {
        // Refresh failed - logout user
        handleLogout();
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);
const handleLogout = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('ShopSphere_User');
  window.location.reload(); // Refresh the page to update UI
  window.location.href = '/';
};
// Create separate axios instance for Cloudinary (no auth, form-data)
const cloudinaryApi = axios.create({
  baseURL: `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}`,
  headers: {
    'Content-Type': 'multipart/form-data',
  },
})

// Products API
export const productApi = {
  // Get products with pagination, filtering, sorting
getProducts: async (params: ProductPageRequest) => {
    const response = await publicApi.get('ShopSphere/Product/GetPaged', { params })
    return response.data
  },
  AddProduct:async(newProduct:AddProductData)=> {
    const response = await privateApi.post('ShopSphere/Product/Add',newProduct)
    return response.data
  },
  // Get single product by ID
  getProductById: async (id:number) => {
    const response = await publicApi.get(`ShopSphere/Product/GetById/${id}`)
    return response.data
  },
  
  // Get products count (for pagination)
  getProductsCount: async (categoryId: number | null, searchTerm: string | null) => {
    const response = await publicApi.get('/ShopSphere/Product/GetCount', {
      params: { categoryId, searchTerm }
    })
    return response.data
  },
  updateProduct:async(updateProduct:UpdateProduct)=> {
    const response = await privateApi.put('ShopSphere/Product/Update',updateProduct)
    return response.data
  },
}

// Categories API
export const categoryApi = {
  getAll: async () => {
    const response = await publicApi.get<ProductCategory[]>('/ShopSphere/ProductCategory/GetAll')
    return response.data
  },
  add:async(CategoryName:string)=>{
  const response = await privateApi.post('ShopSphere/ProductCategory/Add',CategoryName)
    return response.data
  },
  update:async(Category:ProductCategory)=>{
  const response = await privateApi.put('ShopSphere/ProductCategory/Update',Category)
    return response.data
  },
  delete:async(id:number)=>{
const response = await privateApi.delete(`ShopSphere/ProductCategory/Delete/${id}`)
    return response.data
  },
}

// Orders API
export const orderApi = {
  checkout: async (checkOutRequest:CheckOutRequest) => {
    const response = await privateApi.post('ShopSphere/Order/Checkout', checkOutRequest)
    return response.data
  },
  
  getCustomerOrders: async (customerId:number) => {
    const response = await privateApi.get(`ShopSphere/Order/CustomerOrders/${customerId}`)
    return response.data
  },
  getCustomerHistoryOrders: async (customerId:number) => {
    const response = await privateApi.get(`ShopSphere/Order/CustomerHistoryOrders/${customerId}`)
    return response.data
  },
  GetOrderItemsByOrderID: async (orderId:number) => {
    const response = await privateApi.get(`ShopSphere/OrderItems/GetOrderItemsByOrderID/${orderId}`)
    return response.data
  },
  GetCount: async (params:OrderCountRequest) => {
    const response = await privateApi.get(`ShopSphere/Order/GetCount`,{params})
    return response.data
  }, 
  GetPaged: async (params:OrderPageRequest) => {
    const response = await privateApi.get(`ShopSphere/Order/GetPaged`,{params})
    return response.data
  },  
  UpdateOrderStatus: async (orderID:number,newStatus: number) => {
    const response = await privateApi.put(`ShopSphere/Order/UpdateOrderStatus`,{orderID,newStatus})
    return response.data
  },  
   CancelOrderByCustomer: async (orderID:number,customerID: number) => {
    const response = await privateApi.put(`ShopSphere/Order/CancelOrderByCustomer`,{orderID,customerID})
    return response.data
  }
}

export const shippingApi={
CustomerShipping:async (CustomerId:number)=>{
    const response = await privateApi.get(`ShopSphere/Shipping/GetAllShippingPerCustomer/${CustomerId}`)
    return response.data
  }, 
  GetCount: async (params:ShippingCountRequest) => {
    const response = await privateApi.get(`ShopSphere/Shipping/GetCount`,{params})
    return response.data
  }, 
  GetPaged: async (params:ShippingPageRequest) => {
    const response = await privateApi.get(`ShopSphere/Shipping/GetPaged`,{params})
    return response.data
  },  
  UpdateShippingStatus: async (orderID:number,newShippingStatus: number,adminID: number) => {
    const response = await privateApi.put(`ShopSphere/Shipping/UpdateShippingStatus`,{orderID,newShippingStatus,adminID})
    return response.data
  },  
} 
export const ImagesApi={
  PrimaryImage:async (productId:number)=>{
    const response = await publicApi.get(`ShopSphere/ProductImages/GetProductPrimaryImageAsync/${productId}`)
    return response.data
  },
  ProductImages:async (productId:number)=>{
    const response = await publicApi.get(`ShopSphere/ProductImages/${productId}`)
    return response.data
},
AddImage:async (addImage:AddImage)=>{
    const response = await privateApi.post(`ShopSphere/ProductImages`,addImage)
    return response.data
  },
updateImage:async (updateImage:UpdateImage)=>{
    const response = await privateApi.put(`ShopSphere/ProductImages`,updateImage)
    return response.data
  },
  deleteImage:async (imageId:number)=>{
    const response = await privateApi.delete(`ShopSphere/ProductImages/${imageId}`)
    return response.data
  },
   // ✅ NEW: Upload image to Cloudinary and return URL
  UploadImage: async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    
    try {
      const response = await cloudinaryApi.post('/image/upload', formData);
      return response.data.secure_url; // Returns the permanent URL
    } catch (error) {
      console.error('Cloudinary upload error:', error);
      return ('Failed to upload image');
    }
  },
  
  // ✅ Optional: Upload multiple images at once
  UploadMultipleImages: async (files: File[]): Promise<string[]> => {
    const uploadPromises = files.map(file => ImagesApi.UploadImage(file));
    return await Promise.all(uploadPromises);
  }
}

export const ReviewsApi={
  getProductReviews:async (productId:number)=>{
    const response = await publicApi.get(`ShopSphere/Review/ProductReviews/${productId}`)
    return response.data
  },
  getCustomerReviews:async (CustomerId:number)=>{
    const response = await privateApi.get(`ShopSphere/Review/CustomerReviews/${CustomerId}`)
    return response.data
  },
  UpdateReview:async (reviewId:number,update:UpdateReviewData)=>{
    const response = await privateApi.put(`ShopSphere/Review/${reviewId}`,update)
    return response.data
  },
  AddReview:async (add:AddReviewData)=>{
    const response = await privateApi.post(`ShopSphere/Review`,add)
    return response.data
  },
  DeleteReview:async (reviewId:number)=>{
    const response = await privateApi.delete(`ShopSphere/Review/${reviewId}`)
    return response.data
  },
} 
export  const customerApi={
  updateinfo:async(customerId:number,customerupdate:CustomerUpdate)=>{
    const response=await privateApi.put(`ShopSphere/Customer/update/${customerId}`,customerupdate)
    return response.data
  },
  getall: async(params:GetallCustomerRequest)=>{
    const response= await privateApi.get('ShopSphere/Customer/GetAll', {params})
    return response.data
  },
  getcount:async (SearchTerm: string | null, SearchColumn: string | null) => {
    const response = await privateApi.get('ShopSphere/Customer/GetCustomerCountAsync', {
      params: { SearchTerm, SearchColumn }
    })
    return response.data},
    getstatus:async (CustomerID:number) =>{
      const response=await privateApi.get(`ShopSphere/Customer/status/${CustomerID}`);
      return response.data
    },
    changerole:async(adminId:number,customerId:number,role:boolean)=>{
    const roleByte = role ? 1 : 0;
    const response=await privateApi.put(`ShopSphere/Customer/changerole/${adminId}/${customerId}`,roleByte)
    return response.data
  },
  delete:async(customerId:number)=>{
    const response=await privateApi.delete(`ShopSphere/Customer/delete/${customerId}`)
    return response.data
  }
}
export const walletApi={
  AddWalletMoney:async(addWalletMoneyRequest:AddWalletMoneyRequest)=>{
    const response = await privateApi.post('ShopSphere/WalletTransactions/AddWalletMoney', addWalletMoneyRequest)
    return response.data
  },
  walletTransaction:async(customerId:number)=>{
    const response = await privateApi.get(`ShopSphere/WalletTransactions/GetWalletTransactions/${customerId}`)
    return response.data
  }
}
export const paymentApi={
  orderPayment:async(customerId:number)=>{
    const response = await privateApi.get(`ShopSphere/Payment/GetCustomerPayments/${customerId}`)
    return response.data;
  }
}
// Auth API
export const authApi = {
  login: async (Login:LoginData) => {
    const response = await publicApi.post('ShopSphere/Authentication/login', Login)
        if (response.data.accessToken) {
      localStorage.setItem('accessToken', response.data.accessToken);
      localStorage.setItem('refreshToken', response.data.refreshToken);
      const user: Customer = response.data.user;
      localStorage.setItem('ShopSphere_User', JSON.stringify(user));
    }
    return response.data
  },
  logout: async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    const user = localStorage.getItem('ShopSphere_User');
    const username = user ? JSON.parse(user).username : null;
    
    if (refreshToken && username) {
      try {
        await publicApi.post('/ShopSphere/Authentication/logout', { userName: username, refreshToken });
      } catch (error) {
        console.error('Logout error:', error);
      }
    }
    
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('ShopSphere_User');
    window.location.reload(); // Refresh the page to update UI
    window.location.href = '/';
  },
  register: async (registerData:CustomerRegister) => {
    const response = await publicApi.post('ShopSphere/Customer/register', registerData)
    return response.data
  },
  ChangePassword:async(id:number,changeUserPassword:ChangeUserPasswordData)=>{
  const response = await privateApi.post(`ShopSphere/Customer/changepassword/${id}`, changeUserPassword)
    return response.data
  }
}

