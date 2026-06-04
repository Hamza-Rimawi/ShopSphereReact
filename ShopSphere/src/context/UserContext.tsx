import React, {  createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { Customer, CustomerUpdate, UserCotextType } from '../types/Customer'

const UserContext = createContext<UserCotextType|undefined>(undefined)

export const useUserContext =(): UserCotextType =>{
    const user=useContext(UserContext);
    if(!user){
    throw new Error('useUser must be used within UserProvider');
  }
  return user;
    }
interface UserProviderProps{
    children:ReactNode
}
const UserProvider:React.FC<UserProviderProps> = ({children}) => {
    const [user,setUser] = useState<Customer|undefined>(undefined); 
      // ✅ Load user from localStorage ONCE when app starts
   useEffect(() => {
    const saveUser=()=>{
      const savedUser = localStorage.getItem("ShopSphere_User");
      if (savedUser) {
         try {
            const data = JSON.parse(savedUser);
            setUser(data);
         } catch (error) {
            console.error("Error loading user:", error);
         }
      }}
      saveUser();
   }, []);  // Empty array = runs once

   // ✅ Auto-save whenever user changes
   useEffect(() => {
      if (user) {
         localStorage.setItem("ShopSphere_User", JSON.stringify(user));
      } else {
         localStorage.removeItem("ShopSphere_User");
      }
   }, [user]);  // Runs when 'user' changes

   const login = (userData: Customer): void => {
      setUser(userData);
   };

   const logout = (): void => {
      setUser(undefined);
      window.location.reload();
   };

   const updateUser = (updatedData: CustomerUpdate): void => {
      if (user) {
         setUser({ ...user, ...updatedData });
      }
   };
   const updateUserBalance=(balance:number):void=>{
      if(user){
         setUser({...user,balance})
      }
   }

   return (
      // ✅ Fixed: Use UserContext.Provider, not UserProvider
      <UserContext.Provider value={{ user, login, logout, updateUser,updateUserBalance }}>
         {children}
      </UserContext.Provider>
   );
}

export default UserProvider