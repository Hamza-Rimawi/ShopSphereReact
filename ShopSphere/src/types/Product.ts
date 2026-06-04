export type Product ={
  productID: number,
  productName: string,
  description: string,
  price: number,
  quantityInStock: number,
  categoryID: number,
  createdBy: number
}
export type AddProductData ={
  productName: string,
  description: string,
  price: number,
  quantityInStock: number,
  categoryID: number,
  createdBy: number,
  imageurl:string
}
export type UpdateProduct ={
  productID: number,
  productName: string,
  description: string,
  price: number,
  quantityInStock: number,
  categoryID: number,
  createdBy: number
} 
export type ProductPageRequest = {
   PageNumber: number;
   RowsLength: number;
   CategoryId: number | null;
   SearchTerm: string | null;
   SortBy: string;
   SortOrder: string;
}