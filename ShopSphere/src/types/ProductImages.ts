export type ProductImages = {
  imageId: number;
  imageUrl: string;
  productId: number;
  imageOrder: number;
};
export type AddImage = {
  imageUrl: string;
  productId: number;
  imageOrder: number;
};
export type UpdateImage = {
  imageId: number;
  imageUrl: string;
  productId: number;
  imageOrder: number;
};
