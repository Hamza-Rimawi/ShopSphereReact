import { useEffect, useState, useRef } from "react";
import { productApi, categoryApi } from "../services/Api";
import Footer from "../components/Footer";
import type { ProductView } from "../types/ProductView";
import type { ProductCategory } from "../types/ProductCategory";
import ProductCard from "../components/ProductCard";
import Pagination from "../components/Pagination";
import DashboardHeader from "../components/DashboardHeader"; 
import { Link } from "react-router-dom";
import { useUserContext } from "../context/UserContext";
import AddProduct from "../components/AddProduct";
import ManageCategory from "../components/ManageCategory";

const ProductMangment = () => {
  const {user}=useUserContext();
  const [Pagenumber, setPagenumber] = useState<number>(1);
  const [ProductsCount, setProductsCount] = useState<number>(0);
  const [Orderby, setOrderby] = useState<string>("asc");
  const [Search, setSearch] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("ProductID");
  const [products, setProducts] = useState<ProductView[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [isup, setIsup] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [addProductOpen, setaddProductOpen] = useState<boolean>(false);
  const [manageCategoryOpen, setmanageCategoryOpen] = useState<boolean>(false);
  const [refreshKey, setRefreshKey] = useState<number>(0); // ✅ Add refresh trigger
  const totalPages: number = Math.ceil(ProductsCount / 10);
    const [Refresh,setRefresh]=useState(0);

  const searchRef = useRef<HTMLInputElement | null>(null);
  const refreshCategories = () => {
    setRefreshKey(prev => prev + 1); // Triggers re-fetch
  };

  const Serachbtn = () => {
    if (searchRef.current) {
      searchRef.current.focus();
      setSearch(searchRef.current.value);
    }
  };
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
  }, [refreshKey]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setIsLoading(true);
        const ProductsCount = await productApi.getProductsCount(
          selectedCategory || null,
          Search || null,
        );
        setProductsCount(ProductsCount);
        const params = {
          PageNumber: Pagenumber,
          RowsLength: 9,
          CategoryId: selectedCategory || null,
          SearchTerm: Search || null,
          SortBy: sortBy,
          SortOrder: Orderby,
        };
        const data = await productApi.getProducts(params);
        setProducts(data);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, [Pagenumber, Orderby, Search, sortBy, selectedCategory,Refresh]);

   if (!user) {
    return (
      <div>
        <DashboardHeader />
        <div className="container mx-auto px-4 py-16 text-center h-[70vh]">
          <h2 className="text-2xl font-bold mb-4">You Need to Sign in</h2>
          <Link
            to="/Login"
            className="bg-blue-600 text-white px-6 py-2 rounded-lg inline-block"
          >
            Sign in
          </Link>
        </div>
        <Footer />
      </div>
    );
  }
  if (!user?.role) {
    return (
      <div>
        <DashboardHeader />
        <div className="container mx-auto px-4 py-16 text-center h-[70vh]">
          <h2 className="text-2xl font-bold mb-4">
            Only admin can access this page
          </h2>
          <Link
            to="/"
            className="bg-blue-600 text-white px-6 py-2 rounded-lg inline-block"
          >
            Go Home
          </Link>
        </div>
        <Footer />
      </div>
    );
  }
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }
  return (
    <div>
      <DashboardHeader />
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mt-6 md:flex-row flex-col">
          <div className="flex mb-4">
            <input
              className="py-3 pl-5 pr-4 text-gray-700 bg-white border rounded-s-2xl dark:bg-gray-900 dark:text-gray-300 dark:border-gray-600 focus:border-blue-400 dark:focus:border-blue-300 focus:outline-none focus:ring focus:ring-blue-300 focus:ring-opacity-40"
              type="text"
              placeholder="Search products..."
              ref={searchRef}
            />
            <button
              onClick={Serachbtn}
              className="px-6 py-2 font-medium tracking-wide rounded-e-2xl
           text-white capitalize transition-colors duration-300
            transform bg-blue-600  hover:bg-blue-500 focus:outline-none 
            focus:ring focus:ring-blue-300 focus:ring-opacity-80"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke-width="1.5"
                stroke="currentColor"
                className="size-6"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
                />
              </svg>
            </button>
          </div>
          <div className="flex mb-4 gap-2">
            <select
              className="relative z-10 block p-2 text-gray-700 bg-white border border-transparent rounded-md dark:text-white focus:border-blue-500 focus:ring-opacity-40 dark:focus:ring-opacity-40 focus:ring-blue-300 dark:focus:ring-blue-400 focus:ring dark:bg-gray-800 focus:outline-none"
              value={
                selectedCategory === null ? "0" : selectedCategory.toString()
              }
              onChange={(e) =>
                setSelectedCategory(
                  e.target.value === "0" ? null : parseInt(e.target.value),
                )
              }
            >
              <option
                className="block px-4 py-3 text-sm text-gray-600 capitalize transition-colors duration-300 transform dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-white"
                value="0"
              >
                All Categories
              </option>
              {categories.map((category) => (
                <option
                  className="block px-4 py-3 text-sm text-gray-600 capitalize transition-colors duration-300 transform dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-white"
                  key={category.categoryID}
                  value={category.categoryID}
                >
                  {category.categoryName}
                </option>
              ))}
            </select>
            <select
              className="relative z-10 block p-2 text-gray-700 bg-white border border-transparent rounded-md dark:text-white focus:border-blue-500 focus:ring-opacity-40 dark:focus:ring-opacity-40 focus:ring-blue-300 dark:focus:ring-blue-400 focus:ring dark:bg-gray-800 focus:outline-none"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option
                className="block px-4 py-3 text-sm text-gray-600 capitalize transition-colors duration-300 transform dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-white"
                value=""
              >
                Sort By
              </option>
              <option
                className="block px-4 py-3 text-sm text-gray-600 capitalize transition-colors duration-300 transform dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-white"
                value="Price"
              >
                Price
              </option>
              <option
                className="block px-4 py-3 text-sm text-gray-600 capitalize transition-colors duration-300 transform dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-white"
                value="ProductName"
              >
                Name
              </option>
            </select>
            {isup ? (
              <button
                className="px-6 py-2 font-medium tracking-wide rounded-md text-white capitalize transition-colors duration-300 transform bg-blue-600  hover:bg-blue-500 focus:outline-none focus:ring focus:ring-blue-300 focus:ring-opacity-80"
                onClick={() => {
                  setOrderby("asc");
                  setIsup(false);
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke-width="1.5"
                  stroke="currentColor"
                  className="size-6"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18"
                  />
                </svg>
              </button>
            ) : (
              <button
                className="px-6 py-2 font-medium tracking-wide rounded-md text-white capitalize transition-colors duration-300 transform bg-blue-600  hover:bg-blue-500 focus:outline-none focus:ring focus:ring-blue-300 focus:ring-opacity-80"
                onClick={() => {
                  setOrderby("desc");
                  setIsup(true);
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke-width="1.5"
                  stroke="currentColor"
                  className="size-6"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M19.5 13.5 12 21m0 0-7.5-7.5M12 21V3"
                  />
                </svg>
              </button>
            )}
            <button
              onClick={() => setaddProductOpen(!addProductOpen)}
              className="p-1 font-sm tracking-wide text-white capitalize transition-colors duration-300 transform bg-blue-600 rounded-lg hover:bg-blue-500 focus:outline-none focus:ring focus:ring-blue-300 focus:ring-opacity-80"
            >
              Add Product 
            </button>
              <button
              onClick={() => setmanageCategoryOpen(!manageCategoryOpen)}
              className="p-1 font-sm tracking-wide text-white capitalize transition-colors duration-300 transform bg-blue-600 rounded-lg hover:bg-blue-500 focus:outline-none focus:ring focus:ring-blue-300 focus:ring-opacity-80"
            >
              Manage Category
            </button>
          </div>
          {addProductOpen&& <AddProduct onSuccess={()=>setRefresh(Refresh+1)} onClose={()=>setaddProductOpen(!addProductOpen)}/>}
          {manageCategoryOpen&&categories&& <ManageCategory onClose={()=>{setmanageCategoryOpen(!manageCategoryOpen); refreshCategories()}} categories={categories}/>}
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-6 mb-6">
          {products.length > 0 ? (
            products.map((product) => (
              <ProductCard key={product.productId} product={product} isDashboard={true} />
            ))
          ) : (
            <p>No products found.</p>
          )}
        </div>
        <Pagination
          currentPage={Pagenumber}
          totalPages={totalPages}
          onPageChange={(page) => setPagenumber(page)}
        />
      </div>
      <Footer />
    </div>
  );
};

export default ProductMangment;
