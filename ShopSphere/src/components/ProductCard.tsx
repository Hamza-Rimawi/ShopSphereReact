import { useEffect, useState } from "react";
import type { ProductView } from "../types/ProductView";
import {ImagesApi} from "../services/Api";
import { Link } from "react-router-dom";

 
interface productprops{
    product:ProductView,
    isDashboard?:boolean
}

const ProductCard = ({ product,isDashboard=false }: productprops) => {
  // Calculate stars directly - no state, no useEffect!
  const filledStars = Math.trunc(product.averageRating || 0);
  const emptyStars = 5 - filledStars;
  const [imageUrl,setimageUrl]=useState<string>("");

  useEffect(() => {
    const fetchimage = async ()=>{
        try{
            const data = await ImagesApi.PrimaryImage(product.productId);
            setimageUrl(data)
        }catch(error){
            console.log('error fetching image',error)
        }
        
    };
    fetchimage()
},[])
  return (
    <Link to={isDashboard?`/ProductInfoManagement/${product.productId}`:`/ProductInfo/${product.productId}`}>
    <div className="flex flex-col overflow-hidden bg-white rounded-lg shadow-lg dark:bg-gray-800">
      {/* Image */}
      <div className="w-full h-48 sm:h-56 md:h-64 lg:h-72">
    
        <img 
          src={imageUrl===""?"https://images.unsplash.com/photo-1494726161322-5360d4d0eeae?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=crop&w=334&q=80":imageUrl} 
          alt={product.productName} 
          className="w-full h-full object-cover" 
        />
      </div>

      <div className="p-4 md:p-4">
        <h1 className="text-xl font-bold text-gray-800 dark:text-white">{product.productName}</h1>
        <p className="mt-2 h-11  text-sm text-gray-600 dark:text-gray-400  line-clamp-2 ">{product.description}</p>

        {/* Star Rating - Simple and clean */}
        <div className="flex mt-2 items-center">
          {product.averageRating > 0 ? (
            <>
              {/* Filled Stars */}
              {[...Array(filledStars)].map((_, i) => (
                <svg
                  key={`filled-${i}`}
                  className="w-5 h-5 text-yellow-400 fill-current dark:text-yellow-400"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M12 17.27L18.18 21L16.54 13.97L22 9.24L14.81 8.63L12 2L9.19 8.63L2 9.24L7.46 13.97L5.82 21L12 17.27Z" />
                </svg>
              ))}
              {/* Empty Stars */}
              {[...Array(emptyStars)].map((_, i) => (
                <svg
                  key={`empty-${i}`}
                  className="w-5 h-5 text-gray-300 fill-current dark:text-gray-600"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M12 17.27L18.18 21L16.54 13.97L22 9.24L14.81 8.63L12 2L9.19 8.63L2 9.24L7.46 13.97L5.82 21L12 17.27Z" />
                </svg>
              ))}
              <span className="ml-2 text-sm text-gray-600">
                ({filledStars.toFixed(1)})
              </span>
            </>
          ) : (
            <p className="text-sm text-gray-600 dark:text-gray-400">No ratings yet</p>
          )}
        </div>

        {/* Price and Button */}
        <div className="flex justify-between mt-3 items-center">
          <h1 className="text-lg font-bold text-gray-700 dark:text-gray-200 md:text-xl">
            ${product.price?.toFixed(2)}
          </h1>
          <button className="px-2 py-1 text-xs font-bold text-white uppercase transition-colors duration-300 transform bg-gray-800 rounded dark:bg-gray-700 hover:bg-gray-700 dark:hover:bg-gray-600">
            {isDashboard?'Edit':'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
    </Link>
  );
};
export default ProductCard