import { useState, useEffect } from "react";
import type { ProductCategory } from "../types/ProductCategory";
import { categoryApi, ImagesApi, productApi } from "../services/Api";
import { useForm, type SubmitHandler } from "react-hook-form";
import type { AddProductData } from "../types/Product";
import { useUserContext } from "../context/UserContext";
import toast from "react-hot-toast";
import type { AddImage } from "../types/ProductImages";

type useformProps = {
  productName: string;
  description: string;
  price: number;
  quantityInStock: number;
  categoryID: number;
};

interface addporductprops {
  onSuccess:()=>void;
  onClose: () => void;
}

const AddProduct = ({ onClose ,onSuccess}: addporductprops) => {
  const { user } = useUserContext();
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  // ✅ New state for image management
  const [mainImage, setMainImage] = useState<File | null>(null);
  const [additionalImages, setAdditionalImages] = useState<File[]>([]);
  const [mainImagePreview, setMainImagePreview] = useState<string>("");
  const [additionalPreviews, setAdditionalPreviews] = useState<string[]>([]);
  const [uploading, setUploading] = useState<boolean>(false);
  const [addImage2, setAddImage2] = useState<boolean>(false);
  const [addImage3, setAddImage3] = useState<boolean>(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setIsLoading(true);
        const data = await categoryApi.getAll();
        setCategories(data);
      } catch (error) {
        console.error("Error fetching categories:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<useformProps>();

  // ✅ Handle main image selection
  const handleMainImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMainImage(file);
      const previewUrl = URL.createObjectURL(file);
      setMainImagePreview(previewUrl);
    }
  };

  // ✅ Handle additional image selection
  const handleAdditionalImageChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (file) {
      const newImages = [...additionalImages];
      newImages[index] = file;
      setAdditionalImages(newImages);
      
      const newPreviews = [...additionalPreviews];
      newPreviews[index] = URL.createObjectURL(file);
      setAdditionalPreviews(newPreviews);
    }
  };

  // ✅ Remove additional image
  const removeAdditionalImage = (index: number) => {
    const newImages = additionalImages.filter((_, i) => i !== index);
    const newPreviews = additionalPreviews.filter((_, i) => i !== index);
    setAdditionalImages(newImages);
    setAdditionalPreviews(newPreviews);
    
    // Update add buttons state based on remaining images
    if (newImages.length === 0) {
      setAddImage2(false);
      setAddImage3(false);
    } else if (newImages.length === 1) {
      setAddImage3(false);
    }
  };

  const onSubmit: SubmitHandler<useformProps> = async (data) => {
    if (!user) return;
    
    // ✅ Validate main image exists
    if (!mainImage) {
      toast.error("Main image is required");
      return;
    }

    setUploading(true);

    try {
      // ✅ 1. Upload main image to Cloudinary first
      const mainImageUrl = await ImagesApi.UploadImage(mainImage);
      
      // ✅ 2. Upload additional images to Cloudinary
      const additionalImageUrls: string[] = [];
      for (let i = 0; i < additionalImages.length; i++) {
        const url = await ImagesApi.UploadImage(additionalImages[i]);
        additionalImageUrls.push(url);
      }

      // ✅ 3. Create product with main image URL
      const NewProduct: AddProductData = {
        productName: data.productName,
        price: data.price,
        quantityInStock: data.quantityInStock,
        description: data.description,
        categoryID: data.categoryID,
        createdBy: user?.customerID,
        imageurl: mainImageUrl, // ✅ Store Cloudinary URL
      };
      
      const NewProductID = await productApi.AddProduct(NewProduct);
      
      // ✅ 4. Add additional images to database
      for (let i = 0; i < additionalImageUrls.length; i++) {
        const addImage: AddImage = {
          productId: NewProductID,
          imageOrder: i + 2, // Order 2, 3, 4...
          imageUrl: additionalImageUrls[i],
        };
        await ImagesApi.AddImage(addImage);
      }
      
      toast.success(`Product #${NewProductID} has been added`);
      
      // Clean up object URLs
      URL.revokeObjectURL(mainImagePreview);
      additionalPreviews.forEach(preview => URL.revokeObjectURL(preview));
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error adding product:", error);
      toast.error(`Failed to add Product`);
    } finally {
      setUploading(false);
    }
  };
 if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }
  return (
    <div>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-full max-h-[90%] overflow-y-auto w-full mx-2">
          <h2 className="text-xl font-bold text-gray-700 capitalize mb-3">Add Product</h2>
          
          <form className="grid grid-cols-1 gap-3 md:grid-cols-2" onSubmit={handleSubmit(onSubmit)}>
            {/* Product Name */}
            <div className="flex flex-col">
              <label htmlFor="productName" className="text-gray-700">Product Name</label>
              <input
                {...register("productName", {
                  required: "Product name is required",
                  minLength: { value: 3, message: "Product name must be at least 3 characters" },
                  maxLength: { value: 100, message: "Product name must not exceed 100 characters" },
                })}
                type="text"
                id="productName"
                placeholder="Product name"
                className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded-md focus:border-blue-400 focus:outline-none focus:ring focus:ring-blue-300"
              />
              {errors.productName && <div className="text-red-500 text-sm">{errors.productName.message}</div>}
            </div>

            {/* Price */}
            <div className="flex flex-col">
              <label htmlFor="price" className="text-gray-700">Price</label>
              <input
                {...register("price", {
                  required: "Price is required",
                  min: { value: 0.01, message: "Price must be at least 0.01" },
                })}
                type="number"
                step="0.01"
                id="price"
                placeholder="Price"
                className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded-md focus:border-blue-400 focus:outline-none focus:ring focus:ring-blue-300"
              />
              {errors.price && <div className="text-red-500 text-sm">{errors.price.message}</div>}
            </div>

            {/* Stock */}
            <div className="flex flex-col">
              <label htmlFor="quantityInStock" className="text-gray-700">Quantity In Stock</label>
              <input
                {...register("quantityInStock", {
                  required: "Stock quantity is required",
                  min: { value: 0, message: "Stock cannot be negative" },
                })}
                type="number"
                id="quantityInStock"
                placeholder="Quantity"
                className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded-md focus:border-blue-400 focus:outline-none focus:ring focus:ring-blue-300"
              />
              {errors.quantityInStock && <div className="text-red-500 text-sm">{errors.quantityInStock.message}</div>}
            </div>

            {/* Category */}
            <div className="flex flex-col">
              <label htmlFor="categoryID" className="text-gray-700">Category</label>
              <select
                {...register("categoryID", { required: "Category is required" })}
                className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded-md focus:border-blue-400 focus:outline-none focus:ring focus:ring-blue-300"
              >
                <option value="">Select Category</option>
                {categories.map((category) => (
                  <option key={category.categoryID} value={category.categoryID}>
                    {category.categoryName}
                  </option>
                ))}
              </select>
              {errors.categoryID && <div className="text-red-500 text-sm">{errors.categoryID.message}</div>}
            </div>

            {/* Description */}
            <div className="flex flex-col col-span-1 md:col-span-2">
              <label htmlFor="description" className="text-gray-700">Description</label>
              <textarea
                {...register("description", {
                  required: "Description is required",
                  minLength: { value: 10, message: "Description must be at least 10 characters" },
                  maxLength: { value: 500, message: "Description must not exceed 500 characters" },
                })}
                id="description"
                placeholder="Description"
                rows={3}
                className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded-md focus:border-blue-400 focus:outline-none focus:ring focus:ring-blue-300"
              />
              {errors.description && <div className="text-red-500 text-sm">{errors.description.message}</div>}
            </div>

            {/* ✅ Main Image */}
            <div className="flex flex-col col-span-1 md:col-span-2">
              <label className="text-gray-700">
                Main Image <span className="text-xs text-red-500">* (Required)</span>
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleMainImageChange}
                className="block w-full px-3 py-2 mt-2 text-sm text-gray-600 bg-white border border-gray-200 rounded-lg file:bg-gray-200 file:text-gray-700 file:text-sm file:px-4 file:py-1 file:border-none file:rounded-full"
              />
              {mainImagePreview && (
                <div className="mt-2">
                  <img src={mainImagePreview} alt="Main preview" className="w-24 h-24 object-cover rounded-lg border" />
                </div>
              )}
            </div>

            {/* ✅ Add Additional Image Button */}
            {!addImage2 && (
              <div className="flex flex-col col-span-1 md:col-span-2">
                <button
                  type="button"
                  onClick={() => setAddImage2(true)}
                  className="w-full py-2 font-medium tracking-wide text-white capitalize transition-colors duration-300 transform bg-blue-600 rounded-lg hover:bg-blue-500"
                >
                  + Add Additional Image
                </button>
              </div>
            )}

            {/* ✅ Additional Image #2 */}
            {addImage2 && (
              <div className="flex flex-col col-span-1 md:col-span-2">
                <div className="flex justify-between items-center">
                  <label className="text-gray-700">Image #2</label>
                  <button
                    type="button"
                    onClick={() => {
                      setAddImage2(false);
                      removeAdditionalImage(0);
                    }}
                    className="text-gray-500 hover:text-red-500"
                  >
                    ✕
                  </button>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleAdditionalImageChange(e, 0)}
                  className="block w-full px-3 py-2 mt-2 text-sm text-gray-600 bg-white border border-gray-200 rounded-lg file:bg-gray-200 file:text-gray-700 file:text-sm file:px-4 file:py-1 file:border-none file:rounded-full"
                />
                {additionalPreviews[0] && (
                  <div className="mt-2">
                    <img src={additionalPreviews[0]} alt="Preview" className="w-24 h-24 object-cover rounded-lg border" />
                  </div>
                )}
                
                {/* Add third image button */}
                {!addImage3 && (
                  <button
                    type="button"
                    onClick={() => setAddImage3(true)}
                    className="w-full py-2 mt-2 font-medium tracking-wide text-white capitalize transition-colors duration-300 transform bg-blue-600 rounded-lg hover:bg-blue-500"
                  >
                    + Add Third Image
                  </button>
                )}
              </div>
            )}

            {/* ✅ Additional Image #3 */}
            {addImage3 && (
              <div className="flex flex-col col-span-1 md:col-span-2">
                <div className="flex justify-between items-center">
                  <label className="text-gray-700">Image #3</label>
                  <button
                    type="button"
                    onClick={() => {
                      setAddImage3(false);
                      removeAdditionalImage(1);
                    }}
                    className="text-gray-500 hover:text-red-500"
                  >
                    ✕
                  </button>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleAdditionalImageChange(e, 1)}
                  className="block w-full px-3 py-2 mt-2 text-sm text-gray-600 bg-white border border-gray-200 rounded-lg file:bg-gray-200 file:text-gray-700 file:text-sm file:px-4 file:py-1 file:border-none file:rounded-full"
                />
                {additionalPreviews[1] && (
                  <div className="mt-2">
                    <img src={additionalPreviews[1]} alt="Preview" className="w-24 h-24 object-cover rounded-lg border" />
                  </div>
                )}
              </div>
            )}

            {/* Buttons */}
            <div className="flex flex-row-reverse items-center justify-center gap-2 mt-4 col-span-1 md:col-span-2 md:justify-start">
              <button
                type="submit"
                disabled={isSubmitting || uploading}
                className="px-3 py-1 text-sm font-bold text-gray-100 transition-colors duration-300 transform bg-gray-600 rounded cursor-pointer hover:bg-gray-500 disabled:opacity-50"
              >
                {uploading ? "Uploading..." : isSubmitting ? "Submitting..." : "Submit"}
              </button>
              <button
                type="button"
                onClick={() => onClose()}
                className="px-3 py-1 text-sm font-bold text-gray-100 transition-colors duration-300 transform bg-gray-600 rounded cursor-pointer hover:bg-gray-500"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddProduct;