export type ReviewView={
    reviewId: number,
    productId: number,
    customerId: number,
    reviewText: string,
    rating: number,
    reviewDate: string,
    customerName: string,
    productName:string
}
export type AddReviewData={
  productId: number,
  customerId: number,
  reviewText: string,
  rating: number
}
export type UpdateReviewData={
  reviewText: string,
  rating: number
}