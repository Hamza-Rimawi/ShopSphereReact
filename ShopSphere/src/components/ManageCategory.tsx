import  { useState } from "react";
import type { ProductCategory } from "../types/ProductCategory";
import toast from "react-hot-toast";
import { categoryApi } from "../services/Api";
interface ManageCategoryprops {
  onClose: () => void;
  categories: ProductCategory[];
}
const ManageCategory = ({ onClose, categories }: ManageCategoryprops) => {
  const [add, setadd] = useState<boolean>(false);
  const [addValue, setaddValue] = useState<string>("");
  const [edit, setedit] = useState<boolean>(false);
  const [Delete, setDelete] = useState<boolean>(false);
  const [selectedToDelete, setselectedToDelete] = useState<number>(0);
  const [selectedToEdit, setselectedToEdit] = useState<number>(0);
  const [editValue, seteditValue] = useState<string>("");
  const [loadingbtn, setloadingbtn] = useState<boolean>(false);

  const AddSave = async () => {
    if (!addValue) {
      toast.error("Category Name is required");
      return;
    }
    try {
      setloadingbtn(true);
      await categoryApi.add(addValue);
      toast.success(`Category has been Added`);
      onClose();
    } catch (error) {
      console.error("Error Adding Category:", error);
      toast.error(`Failed to Add Category`);
    } finally {
      setloadingbtn(false);
    }
  };
  const EditSave = async () => {
    if (selectedToEdit === 0) {
      toast.error("Select category to edit");
      return;
    }
    if (!editValue) {
      toast.error("Category Name is required");
      return;
    }
    try {
      setloadingbtn(true);
      const updatecategory = {
        categoryID: selectedToEdit,
        categoryName: editValue,
      };
      await categoryApi.update(updatecategory);
      toast.success(`Category has been updated`);
      onClose();
    } catch (error) {
      console.error("Error updating Category:", error);
      toast.error(`Failed to update Category`);
    } finally {
      setloadingbtn(false);
    }
  };

  const Deletebtn = async () => {
    if (selectedToDelete === 0) {
      toast.error("Select category to delete");
      return;
    }
    try {
      setloadingbtn(true);
      await categoryApi.delete(selectedToDelete);
      toast.success(`Category has been deleted`);
      onClose();
    } catch (error) {
      console.error("Error deleting Category:", error);
      toast.error(`Failed to delete Category`);
    } finally {
      setloadingbtn(false);
    }
  };

  return (
    <div>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 ">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-2  max-h-[90%] overflow-y-auto ">
          <h2 className="text-xl font-bold mb-4 ">Category Management</h2>
          <div className="gap-3 flex flex-col ">
            <button
              onClick={() => setadd(!add)}
              className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700"
            >
              Add
            </button>
            {add && (
              <div>
                <div className="flex flex-col">
                  <label htmlFor="CategoryName" className="text-gray-700">
                    Category Name
                  </label>
                  <input
                    type="text"
                    id="CategoryName"
                    onChange={(e) => {
                      setaddValue(e.target.value);
                    }}
                    placeholder="Category name"
                    className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded-md focus:border-blue-400 focus:outline-none focus:ring focus:ring-blue-300"
                  />
                  <button
                    type="button"
                    onClick={() => AddSave()}
                    disabled={loadingbtn}
                    className="m-2 px-3 py-1 text-sm font-bold text-gray-100 transition-colors duration-300 transform bg-gray-600 rounded cursor-pointer hover:bg-gray-500"
                  >
                    {loadingbtn ? "..." : "Save"}
                  </button>
                </div>
              </div>
            )}
            <button
              onClick={() => setedit(!edit)}
              className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700"
            >
              Edit
            </button>
            {edit && (
              <div>
                <label htmlFor="categoryID" className="text-gray-700">
                  Category
                </label>
                <select
                  onChange={(e) =>
                    setselectedToEdit(
                      e.target.value === "0" ? 0 : parseInt(e.target.value),
                    )
                  }
                  className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded-md focus:border-blue-400 focus:outline-none focus:ring focus:ring-blue-300"
                >
                  <option value="0">Select Category</option>
                  {categories.map((category) => (
                    <option
                      key={category.categoryID}
                      value={category.categoryID}
                    >
                      {category.categoryName}
                    </option>
                  ))}
                </select>
                <label htmlFor="CategoryName" className="text-gray-700">
                  Category Name
                </label>
                <input
                  type="text"
                  id="CategoryName"
                  onChange={(e) => {
                    seteditValue(e.target.value);
                  }}
                  placeholder="Category name"
                  className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded-md focus:border-blue-400 focus:outline-none focus:ring focus:ring-blue-300"
                />
                <button
                  type="button"
                  onClick={() => EditSave()}
                  disabled={loadingbtn}
                  className=" w-full m-2 px-3 py-1 text-sm font-bold text-gray-100 transition-colors duration-300 transform bg-gray-600 rounded cursor-pointer hover:bg-gray-500"
                >
                  {loadingbtn ? "..." : "Save"}
                </button>
              </div>
            )}

            <button
              onClick={() => setDelete(!Delete)}
              className="w-full bg-red-600 text-white py-2 rounded-lg font-semibold hover:bg-red-700"
            >
              Delete
            </button>
            {Delete && (
              <div>
                <label htmlFor="categoryID" className="text-gray-700">
                  Category
                </label>
                <select
                  onChange={(e) =>
                    setselectedToDelete(
                      e.target.value === "0" ? 0 : parseInt(e.target.value),
                    )
                  }
                  className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded-md focus:border-blue-400 focus:outline-none focus:ring focus:ring-blue-300"
                >
                  <option value="0">Select Category</option>
                  {categories.map((category) => (
                    <option
                      key={category.categoryID}
                      value={category.categoryID}
                    >
                      {category.categoryName}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => Deletebtn()}
                  disabled={loadingbtn}
                  className=" w-full m-2 px-3 py-1 text-sm font-bold text-gray-100 transition-colors duration-300 transform bg-gray-600 rounded cursor-pointer hover:bg-gray-500"
                >
                  {loadingbtn ? "..." : "Save"}
                </button>
              </div>
            )}
          </div>
          <button
            className="w-full text-gray-500 py-2 mt-2 hover:text-gray-700"
            onClick={onClose}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default ManageCategory;
