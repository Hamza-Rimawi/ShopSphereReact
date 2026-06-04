export type Shipping={
shippingID: number,
    orderID: number,
    carrierName: string,
    trackingNumber: string,
    shippingStatus: number,
    estimatedDeliveryDate: string,
    actualDeliveryDate?: string
}
export type ShippingView = {
   shippingID: number,
    orderID: number,
    customerID: number,
    customerName: string,
    customerPhone: string,
    carrierName: string,
    trackingNumber: string,
    shippingStatus: number,
    orderStatus: number,
    totalAmount: number,
    estimatedDeliveryDate: string,
    orderDate: string,
    daysSinceOrder: number,
    actualDeliveryDate: string
};
export type ShippingPageRequest = {
   PageNumber: number;
   pageSize: number;
   searchTerm: string | null;
   ShippingStatus: number | null;
   startDate:string | null;
   endDate:string | null;
   sortBy: string;
   sortOrder: string;
}
export type ShippingCountRequest ={
   searchTerm: string | null;
   ShippingStatus: number | null;
   startDate:string | null;
   endDate:string | null;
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