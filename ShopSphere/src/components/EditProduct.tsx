import { useState, useEffect } from "react";
import type { ProductCategory } from "../types/ProductCategory";
import { categoryApi, ImagesApi, productApi } from "../services/Api";
import { useForm, type SubmitHandler } from "react-hook-form";
import type { Product, UpdateProduct } from "../types/Product";
import { useUserContext } from "../context/UserContext";
import toast from "react-hot-toast";
import type { ProductImages} from "../types/ProductImages";

type useformProps = {
  productName: string;
  description: string;
  price: number;
  quantityInStock: number;
  categoryID: number;
};

interface EditProductProps {
  onSuccess:()=>void;
  onClose: () => void;
  Product: Product;
  ProductImages: ProductImages[];
}

// Image item type for management
interface ImageItem {
  id: number;           // Database ID (0 for new images)
  order: number;        // Display order (1, 2, 3...)
  url: string;          // Current URL or preview URL
  file: File | null;    // New file to upload (null if unchanged)
  isDeleted: boolean;   // Marked for deletion
  isNew: boolean;       // New image (not in database yet)
}

const EditProduct = ({ onClose,onSuccess, Product, ProductImages }: EditProductProps) => {
  const { user } = useUserContext();
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [images, setImages] = useState<ImageItem[]>([]);
  const [uploading, setUploading] = useState<boolean>(false);
  const [cataid, setCataid] = useState<number>(Product.categoryID);
  
const MAX_IMAGES = 3;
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
const Initialize = ()=>{
 // Initialize images from existing ProductImages
    const initialImages: ImageItem[] = ProductImages.map((img) => ({
      id: img.imageId,
      order: img.imageOrder,
      url: img.imageUrl,
      file: null,
      isDeleted: false,
      isNew: false,
    }));
    
    setImages(initialImages);
}
    fetchCategories();
    Initialize();
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<useformProps>({
    defaultValues: {
      productName: Product.productName,
      description: Product.description,
      price: Product.price,
      quantityInStock: Product.quantityInStock,
      categoryID: Product.categoryID,
    }
  });

  // Add new image slot
  const addNewImage = () => {
    const activeCount = images.filter(img => !img.isDeleted).length;
  
  if (activeCount >= MAX_IMAGES) {
    toast.error(`Maximum ${MAX_IMAGES} images allowed per product`);
    return;
}
    const newOrder = images.length + 1;
    setImages([
      ...images,
      {
        id: 0,
        order: newOrder,
        url: "",
        file: null,
        isDeleted: false,
        isNew: true,
      }
    ]);
  };

  // Handle file selection for an image
  const handleImageFileChange = (index: number, file: File) => {
    const previewUrl = URL.createObjectURL(file);
    const updatedImages = [...images];
    updatedImages[index] = {
      ...updatedImages[index],
      file: file,
      url: previewUrl,
    };
    setImages(updatedImages);
  };

  // Delete image (mark for deletion)
  const deleteImage = (index: number) => {
    const updatedImages = [...images];
    updatedImages[index].isDeleted = true;
    setImages(updatedImages);
  };

  // Restore deleted image
  const restoreImage = (index: number) => {
    const updatedImages = [...images];
    updatedImages[index].isDeleted = false;
    setImages(updatedImages);
  };

  // Reorder images (drag and drop or buttons)
  const moveImageUp = (index: number) => {
    if (index === 0) return;
    const updatedImages = [...images];
    [updatedImages[index - 1], updatedImages[index]] = [updatedImages[index], updatedImages[index - 1]];
    // Update orders
    updatedImages.forEach((img, idx) => { img.order = idx + 1; });
    setImages(updatedImages);
  };

  const moveImageDown = (index: number) => {
    if (index === images.length - 1) return;
    const updatedImages = [...images];
    [updatedImages[index], updatedImages[index + 1]] = [updatedImages[index + 1], updatedImages[index]];
    // Update orders
    updatedImages.forEach((img, idx) => { img.order = idx + 1; });
    setImages(updatedImages);
  };

  const onSubmit: SubmitHandler<useformProps> = async (data) => {
    if (!user) return;
    setUploading(true);
    // ✅ Check active image count
  const activeImages = images.filter(img => !img.isDeleted);
  
  if (activeImages.length === 0) {
    toast.error("At least one product image is required");
    return;
  }
  
  if (activeImages.length > MAX_IMAGES) {
    toast.error(`Maximum ${MAX_IMAGES} images allowed. Please remove some images.`);
    return;
  }

    try {
      // 1. Update product details
      const updateProduct: UpdateProduct = {
        productID: Product.productID,
        productName: data.productName,
        price: data.price,
        quantityInStock: data.quantityInStock,
        description: data.description,
        categoryID: data.categoryID,
        createdBy: Product.createdBy,
      };
      await productApi.updateProduct(updateProduct);

      // 2. Process images
      const activeImages = images.filter(img => !img.isDeleted);
      
      for (let i = 0; i < activeImages.length; i++) {
        const img = activeImages[i];
        const newOrder = i + 1;
        
        if (img.isNew) {
          // Upload new image
          if (img.file) {
            const uploadedUrl = await ImagesApi.UploadImage(img.file);
            await ImagesApi.AddImage({
              productId: Product.productID,
              imageOrder: newOrder,
              imageUrl: uploadedUrl,
            });
          }
        } else if (img.file) {
          // Update existing image with new file
          const uploadedUrl = await ImagesApi.UploadImage(img.file);
          await ImagesApi.updateImage({
            imageId: img.id,
            productId: Product.productID,
            imageOrder: newOrder,
            imageUrl: uploadedUrl,
          });
        } else if (img.order !== newOrder) {
          // Reorder existing image (no new file)
          await ImagesApi.updateImage({
            imageId: img.id,
            productId: Product.productID,
            imageOrder: newOrder,
            imageUrl: img.url,
          });
        }
      }

      // 3. Delete removed images from database
      const deletedImages = images.filter(img => img.isDeleted && !img.isNew);
      for (const img of deletedImages) {
        await ImagesApi.deleteImage(img.id);
      }

      toast.success(`Product has been updated`);
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error updating product:", error);
      toast.error(`Failed to update Product`);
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

  // Filter out deleted images for display (but keep them in state)
  const visibleImages = images.filter(img => !img.isDeleted);

  return (
    <div>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-full max-h-[90%] overflow-y-auto w-full mx-2">
          <h2 className="text-xl font-bold text-gray-700 capitalize mb-3">
            Edit Product
          </h2>

          <form className="grid grid-cols-1 gap-3 md:grid-cols-2" onSubmit={handleSubmit(onSubmit)}>
            {/* Product Name */}
            <div className="flex flex-col">
              <label htmlFor="productName" className="text-gray-700">Product Name</label>
              <input
                {...register("productName", { required: "Product name is required" })}
                type="text"
                id="productName"
                className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded-md"
              />
              {errors.productName && <div className="text-red-500 text-sm">{errors.productName.message}</div>}
            </div>

            {/* Price */}
            <div className="flex flex-col">
              <label htmlFor="price" className="text-gray-700">Price</label>
              <input
                {...register("price", { required: "Price is required" })}
                type="number"
                step="0.01"
                id="price"
                className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded-md"
              />
              {errors.price && <div className="text-red-500 text-sm">{errors.price.message}</div>}
            </div>

            {/* Stock */}
            <div className="flex flex-col">
              <label className="text-gray-700">Quantity In Stock</label>
              <input
                {...register("quantityInStock", { required: "Stock quantity is required" })}
                type="number"
                className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded-md"
              />
              {errors.quantityInStock && <div className="text-red-500 text-sm">{errors.quantityInStock.message}</div>}
            </div>

            {/* Category */}
            <div className="flex flex-col">
              <label htmlFor="categoryID" className="text-gray-700">Category</label>
              <select
                {...register("categoryID", { required: "Category is required" })}
                className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded-md"
                value={cataid}
                onChange={(e) => setCataid(parseInt(e.target.value))}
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
                {...register("description", { required: "Description is required" })}
                id="description"
                rows={3}
                className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded-md"
              />
              {errors.description && <div className="text-red-500 text-sm">{errors.description.message}</div>}
            </div>

            {/* ========== IMAGE MANAGEMENT SECTION ========== */}
            <div className="flex flex-col col-span-1 md:col-span-2">
              <label className="text-gray-700 font-semibold mb-2">Product Images</label>
              <p className="text-xs text-gray-500 mb-3">First image is the main product image. Drag or use arrows to reorder.</p>
              
              {visibleImages.map((img, idx) => (
                <div key={img.isNew ? `new-${idx}` : img.id} className="flex items-center gap-4 mb-3 p-3 border rounded-lg bg-gray-50">
                  {/* Image Preview */}
                  <div className="w-20 h-20 flex-shrink-0">
                    {img.url ? (
                      <img src={img.url} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover rounded-lg border" />
                    ) : (
                      <div className="w-full h-full bg-gray-200 rounded-lg flex items-center justify-center text-gray-400">
                        No image
                      </div>
                    )}
                  </div>
                  
                  {/* Image Info & Controls */}
                  <div className="flex-1">
                    <p className="text-sm font-medium">Image #{idx + 1} {idx === 0 && <span className="text-blue-500 text-xs">(Main)</span>}</p>
                    
                    {/* File Input */}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          handleImageFileChange(visibleImages.indexOf(img), e.target.files[0]);
                        }
                      }}
                      className="text-xs mt-1 block w-full text-gray-500 file:mr-2 file:py-1 file:px-3 file:text-sm file:bg-blue-50 file:text-blue-700 file:rounded-full"
                    />
                    
                    {img.file && <p className="text-xs text-green-600 mt-1">New image selected (will replace current)</p>}
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => moveImageUp(visibleImages.indexOf(img))}
                      disabled={idx === 0}
                      className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-30"
                      title="Move Up"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => moveImageDown(visibleImages.indexOf(img))}
                      disabled={idx === visibleImages.length - 1}
                      className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-30"
                      title="Move Down"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteImage(visibleImages.indexOf(img))}
                      className="p-1 text-red-500 hover:text-red-700"
                      title="Delete Image"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
              
              {/* Add New Image Button */}
              <button
                type="button"
                onClick={addNewImage}
                className="w-full py-2 mt-3 font-medium text-white capitalize transition-colors duration-300 transform bg-blue-600 rounded-lg hover:bg-blue-500"
              >
                + Add Another Image
              </button>
              
              {/* Deleted Images Section (show what will be removed) */}
              {images.some(img => img.isDeleted) && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm font-medium text-red-700 mb-2">Images marked for deletion:</p>
                  {images.filter(img => img.isDeleted).map((img, idx) => (
                    <div key={idx} className="flex justify-between items-center text-sm text-red-600 mb-1">
                      <span>Image #{img.order}</span>
                      <button
                        type="button"
                        onClick={() => restoreImage(images.indexOf(img))}
                        className="text-green-600 hover:text-green-700 text-xs"
                      >
                        Undo
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit Buttons */}
            <div className="flex flex-row-reverse items-center justify-center gap-2 mt-4 col-span-1 md:col-span-2 md:justify-start">
              <button
                type="submit"
                disabled={isSubmitting || uploading}
                className="px-3 py-1 text-sm font-bold text-gray-100 transition-colors duration-300 transform bg-gray-600 rounded cursor-pointer hover:bg-gray-500 disabled:opacity-50"
              >
                {uploading ? "Uploading..." : isSubmitting ? "Submitting..." : "Save Changes"}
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

export default EditProduct;