import type { Product } from "./Product";
export type CartItem ={
  productId: number;
  name: string;
  price: number;
  imgurl?: string;
  quantity: number;
  stock: number;
}

export type CartContextType = {
  cartItems: CartItem[];
  cartCount: number;
  cartTotal: number;
  addToCart: (product: Product, quantity?: number,imgurl?:string) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
}