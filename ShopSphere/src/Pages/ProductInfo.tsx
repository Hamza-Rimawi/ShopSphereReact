import { useEffect, useState } from "react";
import type { Product } from "../types/Product";
import type { ProductImages } from "../types/ProductImages";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { ImagesApi, productApi, ReviewsApi } from "../services/Api";
import {  useParams } from "react-router-dom";
import type { ReviewView } from "../types/Review";
import ReviewCard from "../components/ReviewCard";
import { useCart } from "../context/CartContext";
import toast from "react-hot-toast";

const ProductInfo = () => {
  const param = useParams<{ productId: string }>();
  const [product, setproduct] = useState<Product>();
  const [productImages, setproductImages] = useState<ProductImages[]>([]);
  const [productReviews, setproductReviews] = useState<ReviewView[]>([]);
  const [selectedQuantity, setselectedQuantity] = useState<number>(1);
  const { addToCart } = useCart();
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        if (param.productId !== undefined) {
          const data = await productApi.getProductById(
            parseInt(param.productId),
          );
          setproduct(data);
        }
      } catch (error) {
        console.log("error fetching Product", error);
      }
    };
    const fetchProductImages = async () => {
      try {
        if (param.productId !== undefined) {
          const data = await ImagesApi.ProductImages(parseInt(param.productId));
          setproductImages(data);
        }
      } catch (error) {
        console.log("error fetching images", error);
      }
    };
    const fetchProductReviews = async () => {
      try {
        if (param.productId !== undefined) {
          const data = await ReviewsApi.getProductReviews(
            parseInt(param.productId),
          );
          setproductReviews(data);
        }
      } catch (error) {
        console.log("error fetching Reviews", error);
      }
    };
    fetchProduct();
    fetchProductImages();
    fetchProductReviews();
  }, []);
  const handleplusbtn = () => {
    if (product?.quantityInStock) {
      if (selectedQuantity < product?.quantityInStock)
        setselectedQuantity(selectedQuantity + 1);
    }
  };
  const handleminbtn = () => {
    if (product?.quantityInStock) {
      if (selectedQuantity > 1) setselectedQuantity(selectedQuantity - 1);
    }
  };
  const handleAddtoCart = (
    product: Product | undefined,
    Quantity: number,
    imgurl: string,
  ) => {
    if (product) {
      addToCart(product, Quantity, imgurl);
      toast.success(`${product.productName} added to cart!`);
    }
  };
  const getGridClasses = (index: number) => {
   
    if (productImages.length <= 2) {
      if (index === 0) return "col-span-1 row-span-1  ";
      // Next 2 images take 1 column each
      if (index === 1) return "col-span-1 row-span-1 hidden sm:block";
    }
    // First image takes 2 columns
    if (index === 0) return "col-span-2 row-span-2 ";
    // Next 2 images take 1 column each
    if (index === 1 || index === 2)
      return "col-span-1 row-span-1 hidden sm:block";
    // Rest take 1 column
    return "col-span-1 row-span-1 hidden sm:block";
  };
  return (
    <div>
      <Header />
      <div className="container mx-auto px-4">
        <div
          className={
            productImages.length <= 2
              ? " grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-2  mt-6 mb-6"
              : "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3  mt-6 mb-6"
          }
        >
          {productImages.map((image, index) => (
            <div key={image.imageId} className={getGridClasses(index)}>
              <img
                src={image.imageUrl}
                alt={`Product ${index + 1}`}
                className="w-full h-full object-cover  rounded-lg"
              />
            </div>
          ))}
        </div>
        <h1 className="text-xl font-bold">{product?.productName}</h1>
        <div className="flex flex-col justify-between md:flex-row-reverse">
          <div className="  text-center flex flex-col gap-3">
            <h1 className="text-lg font-bold  md:text-xl">
              ${product?.price?.toFixed(2)}
            </h1>
            {product?.quantityInStock === 0 ? (
              <p className="text-lg font-bold  md:text-xl">
                Quantity : Out Of stock
              </p>
            ) : (
              <p className="text-lg font-bold  md:text-xl">
                Quantity : {product?.quantityInStock}
              </p>
            )}
            <div className="flex gap-3 my-2 justify-center">
              <button className=" text-white " onClick={handleminbtn}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke-width="1.5"
                  stroke="currentColor"
                  className="size-10 transition-colors duration-300 transform bg-gray-800 rounded-lg  dark:bg-gray-700 hover:bg-gray-700 dark:hover:bg-gray-600"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M15 12H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                  />
                </svg>
              </button>
              <div className=" flex items-center size-10  px-16 py-4  bg-white rounded-lg shadow-md dark:bg-gray-800 justify-center">
                <span className="text-white">{selectedQuantity}</span>
              </div>
              <button className=" text-white " onClick={handleplusbtn}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke-width="1.5"
                  stroke="currentColor"
                  className="size-10 transition-colors duration-300 transform bg-gray-800 rounded-lg  dark:bg-gray-700 hover:bg-gray-700 dark:hover:bg-gray-600"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M12 9v6m3-3H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                  />
                </svg>
              </button>
            </div>
            {product && product?.quantityInStock > 0 && (
              <button
                onClick={() =>
                  handleAddtoCart(
                    product,
                    selectedQuantity,
                    productImages[0].imageUrl,
                  )
                }
                className=" block px-20 py-2 text-xs font-bold text-white uppercase transition-colors duration-300 transform bg-gray-800 rounded dark:bg-gray-700 hover:bg-gray-700 dark:hover:bg-gray-600"
              >
                Add to Cart
              </button>
            )}
              {product && !(product?.quantityInStock > 0) && (
              <button
                onClick={() =>
                  handleAddtoCart(
                    product,
                    selectedQuantity,
                    productImages[0].imageUrl,
                  )
                }
                disabled={true}
                className=" block px-20 py-2 text-xs font-bold text-white uppercase transition-colors duration-300 transform bg-gray-800 rounded dark:bg-gray-700 hover:bg-gray-700 dark:hover:bg-gray-600"
              >
                Out Of Stock
              </button>
            )}
          </div>
          <div className="flex flex-col">
            <div>
              {" "}
              <p className="mt-2 h-12  text-sm text-clip">
                {product?.description}
              </p>
            </div>
            <div>
              <h1 className="text-xl font-bold">Reviews</h1>
              {productReviews.length === 0 ? (
                <h2 className="text-sm m-3 font-normal mb-4">
                  The Product Not Reviewed Yet
                </h2>
              ) : (
                productReviews.map((Review) => (
                  <ReviewCard key={Review.reviewId} review={Review} />
                ))
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ProductInfo;
