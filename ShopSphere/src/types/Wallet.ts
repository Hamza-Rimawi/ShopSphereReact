export type AddWalletMoneyRequest={
   customerID: number,
  amount: number,
  paymentMethod: string
}

export type WalletTransaction={
    transactionID: number,
    currentbalance: number,
    amount: number,
    transactionType: string,
    paymentMethod: string,
    referenceID:number,
    description: string,
    status:number,
    transactionDate: string
}
export enum WalletTransactionStatus{
  Pending ,  
  Completed , 
  Failed , 
  Cancelled , 
  Refunded 
}