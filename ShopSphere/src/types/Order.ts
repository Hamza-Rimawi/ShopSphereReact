export type CheckOutRequest = {
  customerID: number;
  paymentMethod: string;
  cartItems: {
    productID: number;
    quantity: number;
    price: number;
  }[];
};

export type Order = {
  orderId: number;
  customerId: number;
  orderDate: string;
  totalAmount: number;
  status: number;
};
export type OrderItems = {
  orderItemID: number;
  orderID: number;
  productID: number;
  productName: string;
  imageURL: string;
  quantity: number;
  price: number;
  totalItemsPrice: number;
  reviewId: number;
  reviewText: string;
  reviewRating: number;
  reviewDate: string;
};
export type OrderView = {
  orderId: number;
  customerId: number;
  customerName: string;
  phone: string;
  orderDate: string;
  totalAmount: number;
  status: number;
  shippingStatus: number;
  trackingNumber: string;
};
export type OrderPageRequest = {
  PageNumber: number;
  pageSize: number;
  searchTerm: string | null;
  statusFilter: number | null;
  startDate: string | null;
  endDate: string | null;
  sortBy: string;
  sortOrder: string;
};
export type OrderCountRequest = {
  searchTerm: string | null;
  statusFilter: number | null;
  startDate: string | null;
  endDate: string | null;
};

export enum OrderStatus {
  Pending,
  Processing,
  Shipped,
  Delivered,
  Cancelled,
  Refunded,
}
export enum ShippingStatus
    {
        Processing ,
        OutForDelivery,
        Delivered ,
        ReturnToSender ,
        OnHold ,
        Delayed ,
        Lost , 
        CancelledByCustomer,
    }
