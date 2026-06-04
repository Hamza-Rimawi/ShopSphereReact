import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import "./index.css";
import Home from "./Pages/Home.tsx";
import ProductInfo from "./Pages/ProductInfo.tsx";
import Cart from "./Pages/Cart.tsx";
import CartProvider from "./context/CartContext.js";
import { Toaster } from "react-hot-toast";
import UserProvider from "./context/UserContext.tsx";
import Login from "./Pages/Login.tsx";
import UserProfile from "./Pages/UserProfile.tsx";
import Register from "./Pages/Register.tsx";
import ChangeUserPassword from "./Pages/ChangeUserPassword.tsx";
import Checkout from "./Pages/Checkout.tsx";
import Orders from "./Pages/Orders.tsx";
import Shipping from "./Pages/Shipping.tsx";
import Payment from "./Pages/Payment.tsx";
import UserManagement from "./Pages/UserManagement.tsx";
import ProductManagement from "./Pages/ProductManagement.tsx";
import ProductInfoManagement from "./Pages/ProductInfoManagement.tsx";
import OrderManagement from "./Pages/OrderManagement.tsx";
import ShippingManagement from "./Pages/ShippingManagement.tsx";
import Reviews from "./Pages/Reviews.tsx";
import ErrorPage from "./components/ErrorPage.tsx";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />,
    errorElement: <ErrorPage />,
  },
  {
    path: "/Login",
    element: <Login />,
    errorElement: <ErrorPage />,
  },
  {
    path: "/ProductInfo/:productId",
    element: <ProductInfo />,
    errorElement: <ErrorPage />,
  },
  {
    path: "/Cart",
    element: <Cart />,
    errorElement: <ErrorPage />,
  },
  {
    path: "/UserProfile",
    element: <UserProfile />,
    errorElement: <ErrorPage />,
  },
  {
    path: "/Register",
    element: <Register />,
    errorElement: <ErrorPage />,
  },
  {
    path: "/ChangeUserPassword",
    element: <ChangeUserPassword />,
    errorElement: <ErrorPage />,
  },
  {
    path: "/checkout",
    element: <Checkout />,
    errorElement: <ErrorPage />,
  },
  {
    path: "/Orders",
    element: <Orders />,
    errorElement: <ErrorPage />,
  },
  {
    path: "/Shipping",
    element: <Shipping />,
    errorElement: <ErrorPage />,
  },
  {
    path: "/Payment",
    element: <Payment />,
    errorElement: <ErrorPage />,
  },
  {
    path: "/UserManagement",
    element: <UserManagement />,
    errorElement: <ErrorPage />,
  },
  {
    path: "/ProductManagement",
    element: <ProductManagement />,
    errorElement: <ErrorPage />,
  },
  {
    path: "/ProductInfoManagement/:productId",
    element: <ProductInfoManagement />,
    errorElement: <ErrorPage />,
  },
  {
    path: "/OrderManagement",
    element: <OrderManagement />,
    errorElement: <ErrorPage />,
  },
  {
    path: "/ShippingManagement",
    element: <ShippingManagement />,
    errorElement: <ErrorPage />,
  },
  {
    path: "/MyReviews",
    element: <Reviews />,
    errorElement: <ErrorPage />,
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <UserProvider>
      <CartProvider>
        <RouterProvider router={router} />
        <Toaster position="bottom-right" />
      </CartProvider>
    </UserProvider>
  </StrictMode>,
);
