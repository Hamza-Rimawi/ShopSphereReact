import { useEffect, useState } from "react";
import type { Product } from "../types/Product";
import type { ProductImages } from "../types/ProductImages";
import Footer from "../components/Footer";
import { ImagesApi, productApi } from "../services/Api";
import { useParams } from "react-router-dom";
import EditProduct from "../components/EditProduct";
import DashboardHeader from "../components/DashboardHeader";

const ProductInfoManagement = () => {
  const param = useParams<{ productId: string }>();
  const [product, setproduct] = useState<Product>();
  const [productImages, setproductImages] = useState<ProductImages[]>([]);
  const [isEditProductOpen,setisEditProductOpen] = useState<boolean>(false);
  const [Refresh,setRefresh]=useState(0);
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
   
    fetchProduct();
    fetchProductImages();
  }, [Refresh]);
  const getGridClasses = (index:number) => {
    if(productImages.length<=2){
    if (index === 0) return "col-span-1 row-span-1  ";
  // Next 2 images take 1 column each
    if (index === 1) return "col-span-1 row-span-1 hidden sm:block";
    }
  // First image takes 2 columns
    if (index === 0) return "col-span-2 row-span-2 ";
  // Next 2 images take 1 column each
    if (index === 1 || index === 2) return "col-span-1 row-span-1 hidden sm:block";
  // Rest take 1 column
    return "col-span-1 row-span-1 hidden sm:block";
};
  return (
    <div>
      <DashboardHeader />
      <div className="container mx-auto px-4">
        <div className={productImages.length<=2?" grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-2  mt-6 mb-6":"grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3  mt-6 mb-6"}>
      {productImages.map((image, index) => (
        <div key={image.imageId} className={getGridClasses(index)}>
          <img
            src={image.imageUrl}
            alt={`Product ${index + 1}`}
            className="w-full h-full object-cover rounded-lg"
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
            <button
            onClick={()=>setisEditProductOpen(!isEditProductOpen)} 
            className=" block px-20 py-2 text-xs font-bold text-white uppercase transition-colors duration-300 transform bg-gray-800 rounded dark:bg-gray-700 hover:bg-gray-700 dark:hover:bg-gray-600">
              Edit
            </button>
          </div>
           {isEditProductOpen&&product&&<EditProduct onSuccess={()=>setRefresh(Refresh+1)}onClose={()=>setisEditProductOpen(!isEditProductOpen)} Product={product} ProductImages={productImages}/>}
          <div className="flex flex-col">
            <div>
              <p className="mt-2 h-12  text-sm text-clip">
                {product?.description}
              </p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ProductInfoManagement;
