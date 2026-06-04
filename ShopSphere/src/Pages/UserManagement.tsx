import { useEffect, useState, useRef } from "react";
import { useUserContext } from "../context/UserContext";
import { customerApi } from "../services/Api";
import type { Customer, GetallCustomerRequest } from "../types/Customer";
import DashboardHeader from "../components/DashboardHeader";
import Footer from "../components/Footer";
import Pagination from "../components/Pagination";
import toast from "react-hot-toast";
import ConfirmDialog from "../components/ConfirmDialog";
import { Link } from "react-router-dom";
type confirmDialogDelete = {
  isOpen: boolean;
  userId: number | null;
  userName: string;
};
type confirmDialogChange = {
  isOpen: boolean;
  userId: number | null;
  userName: string;
  role: boolean;
};
const UserManagement = () => {
  const { user } = useUserContext();
  const [Pagenumber, setPagenumber] = useState<number>(1);
  const [CustomersCount, setCustomersCount] = useState<number>(0);
  const [Orderby, setOrderby] = useState<boolean>(true);
  const [Search, setSearch] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("CustomerID");
  const [Customers, setCustomers] = useState<Customer[]>([]);
  const [selectedSearch, setSelectedSearch] = useState<string>("");
  const [confirmDialogDelete, setConfirmDialogDelete] =
    useState<confirmDialogDelete>({
      isOpen: false,
      userId: null,
      userName: "",
    });
  const [confirmDialogChange, setConfirmDialogChange] =
    useState<confirmDialogChange>({
      isOpen: false,
      userId: null,
      userName: "",
      role: false,
    });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const totalPages: number = Math.ceil(CustomersCount / 10);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const Searchbtn = () => {
    if (searchRef.current) {
      searchRef.current.focus();
      setSearch(searchRef.current.value);
    }
  };
  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setIsLoading(true);
        const CustomersCount = await customerApi.getcount(
          selectedSearch || null,
          Search || null,
        );
        setCustomersCount(CustomersCount);
        const params: GetallCustomerRequest = {
          pageNumber: Pagenumber,
          rowsLength: 10,
          searchColumn: selectedSearch || null,
          searchTerm: Search || null,
          sortBy: sortBy,
          sortOrder: Orderby ? "ASC" : "DESC",
        };
        const data = await customerApi.getall(params);
        setCustomers(data);
      } catch (error) {
        console.error("Error fetching Customers:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCustomers();
  }, [Pagenumber, Orderby, Search, sortBy, selectedSearch]);
  const handleDeleteClick = (user: Customer) => {
    if (user) {
      setConfirmDialogDelete({
        isOpen: true,
        userId: user.customerID,
        userName: user.name,
      });
    }
  };
  const handleChangeRoleClick = (user: Customer) => {
    setConfirmDialogChange({
      isOpen: true,
      userId: user.customerID,
      userName: user.name,
      role: user.role,
    });
  };
  const ChangeRole = async (customerid: number | null, role: boolean) => {
    if (user && customerid) {
      const getAdminStatus = await customerApi.getstatus(user.customerID);
      if (getAdminStatus.isActive && getAdminStatus.isAdmin) {
        try {
          console.log(customerid);
          await customerApi.changerole(user.customerID, customerid, !role);
          toast.success("The Role Changed");
          setConfirmDialogChange({
            isOpen: false,
            userId: null,
            userName: "",
            role: false,
          });
          setSearch(" ");
        } catch (error) {
          console.error("Change role Customers:", error);
          toast.error("Failed To Change the Role");
          setConfirmDialogChange({
            isOpen: false,
            userId: null,
            userName: "",
            role: false,
          });
        }
      }
    }
  };
  const Delete = async (customerid: number | null) => {
    if (user && customerid) {
      const getAdminStatus = await customerApi.getstatus(user?.customerID);
      if (getAdminStatus.isActive && getAdminStatus.isAdmin) {
        try {
          await customerApi.delete(customerid);
          toast.success("The user has been deleted ");
          setConfirmDialogDelete({
            isOpen: false,
            userId: null,
            userName: "",
          });
          setSearch(" ");
        } catch (error) {
          console.error("Delete Customers:", error);
          toast.error("failed to Delete the User");
          setConfirmDialogDelete({
            isOpen: false,
            userId: null,
            userName: "",
          });
        }
      }
    }
  };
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
      <div className="container mx-auto px-4 min-h-[70vh] h-fit">
        <div className="flex items-center justify-between mt-6 md:flex-row flex-col">
          <div className="flex mb-4">
            <input
              className="py-3 pl-5 pr-4 text-gray-700 bg-white border rounded-s-2xl dark:bg-gray-900 dark:text-gray-300 dark:border-gray-600 focus:border-blue-400 dark:focus:border-blue-300 focus:outline-none focus:ring focus:ring-blue-300 focus:ring-opacity-40"
              type="text"
              placeholder="Search Customers..."
              ref={searchRef}
            />
            <button
              onClick={Searchbtn}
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
              value={selectedSearch}
              onChange={(e) => setSelectedSearch(e.target.value)}
            >
              <option
                className="block px-4 py-3 text-sm text-gray-600 capitalize transition-colors duration-300 transform dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-white"
                value=""
              >
                Search By
              </option>
              <option
                className="block px-4 py-3 text-sm text-gray-600 capitalize transition-colors duration-300 transform dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-white"
                value="CustomerID"
              >
                Customer ID
              </option>
              <option
                className="block px-4 py-3 text-sm text-gray-600 capitalize transition-colors duration-300 transform dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-white"
                value="Username"
              >
                Username
              </option>
              <option
                className="block px-4 py-3 text-sm text-gray-600 capitalize transition-colors duration-300 transform dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-white"
                value="Name"
              >
                Name
              </option>
              <option
                className="block px-4 py-3 text-sm text-gray-600 capitalize transition-colors duration-300 transform dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-white"
                value="Email"
              >
                Email
              </option>
            </select>
          </div>
        </div>
        <div className="flex flex-col mb-5">
          <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
              <div className="overflow-hidden border border-gray-200 dark:border-gray-700 md:rounded-lg">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th
                        scope="col"
                        className="py-3.5 px-4 text-sm font-normal text-left rtl:text-right text-gray-500 dark:text-gray-400"
                      >
                        <div className="flex items-center gap-x-3">
                          <button
                            onClick={() => {
                              setSortBy("CustomerID");
                              setOrderby(!Orderby);
                            }}
                            className="flex items-center gap-x-2"
                          >
                            <span>Customer ID</span>
                            <svg
                              className="h-3"
                              viewBox="0 0 10 11"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M2.13347 0.0999756H2.98516L5.01902 4.79058H3.86226L3.45549 3.79907H1.63772L1.24366 4.79058H0.0996094L2.13347 0.0999756ZM2.54025 1.46012L1.96822 2.92196H3.11227L2.54025 1.46012Z"
                                fill="currentColor"
                                stroke="currentColor"
                                stroke-width="0.1"
                              />
                              <path
                                d="M0.722656 9.60832L3.09974 6.78633H0.811638V5.87109H4.35819V6.78633L2.01925 9.60832H4.43446V10.5617H0.722656V9.60832Z"
                                fill="currentColor"
                                stroke="currentColor"
                                stroke-width="0.1"
                              />
                              <path
                                d="M8.45558 7.25664V7.40664H8.60558H9.66065C9.72481 7.40664 9.74667 7.42274 9.75141 7.42691C9.75148 7.42808 9.75146 7.42993 9.75116 7.43262C9.75001 7.44265 9.74458 7.46304 9.72525 7.49314C9.72522 7.4932 9.72518 7.49326 9.72514 7.49332L7.86959 10.3529L7.86924 10.3534C7.83227 10.4109 7.79863 10.418 7.78568 10.418C7.77272 10.418 7.73908 10.4109 7.70211 10.3534L7.70177 10.3529L5.84621 7.49332C5.84617 7.49325 5.84612 7.49318 5.84608 7.49311C5.82677 7.46302 5.82135 7.44264 5.8202 7.43262C5.81989 7.42993 5.81987 7.42808 5.81994 7.42691C5.82469 7.42274 5.84655 7.40664 5.91071 7.40664H6.96578H7.11578V7.25664V0.633865C7.11578 0.42434 7.29014 0.249976 7.49967 0.249976H8.07169C8.28121 0.249976 8.45558 0.42434 8.45558 0.633865V7.25664Z"
                                fill="currentColor"
                                stroke="currentColor"
                                stroke-width="0.3"
                              />
                            </svg>
                          </button>
                        </div>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3.5 text-sm font-normal text-left rtl:text-right text-gray-500 dark:text-gray-400"
                      >
                        <button
                          onClick={() => {
                            setSortBy("Username");
                            setOrderby(!Orderby);
                          }}
                          className="flex items-center gap-x-2"
                        >
                          <span>Username</span>
                        </button>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3.5 text-sm font-normal text-left rtl:text-right text-gray-500 dark:text-gray-400"
                      >
                        <button
                          onClick={() => {
                            setSortBy("Email");
                            setOrderby(!Orderby);
                          }}
                          className="flex items-center gap-x-2"
                        >
                          <span>Email</span>
                        </button>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3.5 text-sm font-normal text-left rtl:text-right text-gray-500 dark:text-gray-400"
                      >
                        <button
                          onClick={() => {
                            setSortBy("Name");
                            setOrderby(!Orderby);
                          }}
                          className="flex items-center gap-x-2"
                        >
                          <span>Name</span>
                        </button>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3.5 text-sm font-normal text-left rtl:text-right text-gray-500 dark:text-gray-400"
                      >
                        <button
                          onClick={() => {
                            setSortBy("Phone");
                            setOrderby(!Orderby);
                          }}
                          className="flex items-center gap-x-2"
                        >
                          <span>Phone</span>
                        </button>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3.5 text-sm font-normal text-left rtl:text-right text-gray-500 dark:text-gray-400"
                      >
                        <button
                          onClick={() => {
                            setSortBy("Address");
                            setOrderby(!Orderby);
                          }}
                          className="flex items-center gap-x-2"
                        >
                          <span>Address</span>
                        </button>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3.5 text-sm font-normal text-left rtl:text-right text-gray-500 dark:text-gray-400"
                      >
                        <button
                          onClick={() => {
                            setSortBy("Balance");
                            setOrderby(!Orderby);
                          }}
                          className="flex items-center gap-x-2"
                        >
                          <span>Balance</span>
                        </button>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3.5 text-sm font-normal text-left rtl:text-right text-gray-500 dark:text-gray-400"
                      >
                        <button
                          onClick={() => {
                            setSortBy("Role");
                            setOrderby(!Orderby);
                          }}
                          className="flex items-center gap-x-2"
                        >
                          <span>Role</span>
                        </button>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3.5 text-sm font-normal text-left rtl:text-right text-gray-500 dark:text-gray-400"
                      >
                        <button
                          onClick={() => {
                            setSortBy("CreatedDate");
                            setOrderby(!Orderby);
                          }}
                          className="flex items-center gap-x-2"
                        >
                          <span>CreatedDate</span>
                        </button>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3.5 text-sm font-normal text-left rtl:text-right text-gray-500 dark:text-gray-400"
                      >
                        <button
                          onClick={() => {
                            setSortBy("IsActive");
                            setOrderby(!Orderby);
                          }}
                          className="flex items-center gap-x-2"
                        >
                          <span>Is Active</span>
                        </button>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3.5 text-sm font-normal text-left rtl:text-right text-gray-500 dark:text-gray-400"
                      >
                        <span>Action</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200 dark:divide-gray-700 dark:bg-gray-900">
                     {Customers.length === 0 ? (
                      <tr>
                        <td colSpan={11}>
                          <div className="text-center p-4 ">
                            <h3 className="mt-2 text-sm font-medium text-gray-200">
                              No Customer records found
                            </h3>
                            <p className="mt-1 text-sm text-gray-500">
                              There are no Customer records to display at this
                              time.
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (Customers.map((customer) => (
                      <tr>
                        <td className="px-4 py-4 text-sm font-medium text-gray-700 dark:text-gray-200 whitespace-nowrap">
                          <div className="inline-flex items-center gap-x-3">
                            <span>{customer.customerID}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-300 whitespace-nowrap">
                          {customer.username}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-300 whitespace-nowrap">
                          {customer.email}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-300 whitespace-nowrap">
                          {customer.name}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-300 whitespace-nowrap">
                          {customer.phone}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-300 whitespace-nowrap">
                          {customer.address}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-300 whitespace-nowrap">
                          {customer.balance}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-300 whitespace-nowrap">
                          {customer.role ? "Admin" : "User"}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-300 whitespace-nowrap">
                          {new Date(customer.createdDate).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-300 whitespace-nowrap">
                          {customer.isActive ? "Active" : "Non Active"}
                        </td>
                        <td className=" flex gap-1 flex-col px-4 py-4 text-sm text-gray-500 dark:text-gray-300 whitespace-nowrap">
                          <button
                            onClick={() => handleChangeRoleClick(customer)}
                            className="p-1 font-sm tracking-wide text-white capitalize transition-colors duration-300 transform bg-blue-600 rounded-lg hover:bg-blue-500 focus:outline-none focus:ring focus:ring-blue-300 focus:ring-opacity-80"
                          >
                            Change Role
                          </button>
                          <button
                            disabled={!customer.isActive}
                            onClick={() => handleDeleteClick(customer)}
                            className="p-1 font-medium tracking-wide text-white capitalize transition-colors duration-300 transform bg-blue-600 rounded-lg hover:bg-blue-500 focus:outline-none focus:ring focus:ring-blue-300 focus:ring-opacity-80 disabled:bg-gray-600"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    )))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
        <ConfirmDialog
          isOpen={confirmDialogChange.isOpen}
          onClose={() =>
            setConfirmDialogChange({
              isOpen: false,
              userId: null,
              userName: "",
              role: false,
            })
          }
          onConfirm={() =>
            ChangeRole(confirmDialogChange.userId, confirmDialogChange.role)
          }
          title="Change Role"
          message={`Are you sure you want to Change role "${confirmDialogChange.userName}"?`}
          confirmText="Change"
          cancelText="Cancel"
        />
        <ConfirmDialog
          isOpen={confirmDialogDelete.isOpen}
          onClose={() =>
            setConfirmDialogDelete({
              isOpen: false,
              userId: null,
              userName: "",
            })
          }
          onConfirm={() => Delete(confirmDialogDelete.userId)}
          title="Delete User"
          message={`Are you sure you want to delete "${confirmDialogDelete.userName}"? This action cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
        />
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

export default UserManagement;
