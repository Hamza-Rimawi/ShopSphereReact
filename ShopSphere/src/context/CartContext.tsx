// src/context/CartContext.tsx
import React, { createContext, useContext, useState, useEffect} from 'react';
import type { ReactNode } from 'react';
import type { CartItem, CartContextType } from '../types/Cart';
import type { Product } from '../types/Product';

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};

interface CartProviderProps {
  children: ReactNode;
}

  const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartCount, setCartCount] = useState<number>(0);
  const [cartTotal, setCartTotal] = useState<number>(0);
  const[waitloadeffect,setwaitloadeffect]=useState<boolean>(true);
  // Load cart from localStorage on startup
  // Add this temporarily to debug

  useEffect(() => {
    const loadCart =  () =>{
const savedCart =localStorage.getItem('shopsphere_cart');
    if (savedCart) {
      try {
        const parsed = JSON.parse(savedCart) as CartItem[];
        setCartItems(parsed);
        setwaitloadeffect(false);
      } catch (error) {
        console.error('Error loading cart:', error);
      }
    }
    }
    loadCart()
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    const Savecart =()=>{  
    localStorage.setItem('shopsphere_cart', JSON.stringify(cartItems));
    
    const count =  cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const total =  cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    setCartCount(count);
    setCartTotal(total);
  }
  if(!waitloadeffect){
Savecart()
  }
}, [cartItems]);

  const addToCart = (product: Product, quantity: number = 1,imgurl:string="" ): void => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.productId === product.productID);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.productID
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.productID,
          name: product.productName,
          price: product.price,
          imgurl:imgurl,
          quantity: quantity,
          stock: product.quantityInStock,
        },
      ];
    });
  };

  const removeFromCart = (productId: number): void => {
    setCartItems((prev) => prev.filter((item) => item.productId !== productId));
  };

  const updateQuantity = (productId: number, quantity: number): void => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.min(quantity, item.stock) }
          : item
      )
    );
  };

  const clearCart = (): void => {
    setCartItems([]);
     localStorage.removeItem('shopsphere_cart');
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartTotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
export default CartProvider;