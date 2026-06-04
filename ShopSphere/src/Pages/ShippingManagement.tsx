import { useEffect, useState, useRef } from "react";
import { useUserContext } from "../context/UserContext";
import { shippingApi } from "../services/Api";
import type {
  ShippingCountRequest,
  ShippingPageRequest,
  ShippingView,
} from "../types/Shipping";
import { OrderStatus } from "../types/Order";
import DashboardHeader from "../components/DashboardHeader";
import Footer from "../components/Footer";
import Pagination from "../components/Pagination";
import { Link } from "react-router-dom";
import { ShippingStatus } from "../types/Shipping";
import EditShippingStatus from "../components/EditShippingStatus";

const ShippingManagement = () => {
  const { user } = useUserContext();
  const [Pagenumber, setPagenumber] = useState<number>(1);
  const [ShippingsCount, setShippingsCount] = useState<number>(0);
  const [Orderby, setOrderby] = useState<boolean>(true);
  const [Search, setSearch] = useState<string>("");
  const [Status, setStatus] = useState<number | null>(null);
  const [startDate, setstartDate] = useState<string>("");
  const [endDate, setendDate] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("ShippingID");
  const [Shippings, setShippings] = useState<ShippingView[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [editShipping, seteditShipping] = useState<boolean>(false);
  const [selectedShippingToEdit, setselectedShippingToEdit] =
    useState<ShippingView>();
  const [Refresh, setRefresh] = useState<number>(0);
  const totalPages: number = Math.ceil(ShippingsCount / 10);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const Searchbtn = () => {
    if (searchRef.current) {
      searchRef.current.focus();
      setSearch(searchRef.current.value);
    }
  };
  useEffect(() => {
    const fetchShippings = async () => {
      try {
        setIsLoading(true);
        const CountRequest: ShippingCountRequest = {
          searchTerm: Search,
          ShippingStatus: Status,
          startDate: startDate,
          endDate: endDate,
        };
        const ShippingsCount = await shippingApi.GetCount(CountRequest);
        setShippingsCount(ShippingsCount);
        const params: ShippingPageRequest = {
          PageNumber: Pagenumber,
          pageSize: 10,
          searchTerm: Search,
          ShippingStatus: Status,
          startDate: startDate,
          endDate: endDate,
          sortBy: sortBy,
          sortOrder: Orderby ? "ASC" : "DESC",
        };
        const data = await shippingApi.GetPaged(params);
        setShippings(data);
      } catch (error) {
        console.error("Error fetching Shippings:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchShippings();
  }, [
    Pagenumber,
    Orderby,
    Status,
    startDate,
    endDate,
    Search,
    sortBy,
    Refresh,
  ]);

  const getOrderStatusBadge = (status: number) => {
    switch (status) {
      case 0: // Pending
        return "bg-gray-100 text-gray-400";
      case 1: // Processing
        return "bg-blue-100 text-blue-700";
      case 2: // Shipped
        return "bg-indigo-100 text-indigo-700";
      case 3: // Delivered
        return "bg-green-100 text-green-700";
      case 4: // Cancelled
        return "bg-red-100 text-red-700";
      case 5: // Refunded
        return "bg-amber-100 text-amber-700";
      default:
        return "bg-gray-100 text-gray-500";
    }
  };
  const handelStautsby = (e: string) => {
    if (e === "") {
      setStatus(null);
    } else {
      setStatus(parseInt(e));
    }
  };
  const getShippingStatusBadge = (status: number) => {
    switch (status) {
      case 0: // Processing
        return "bg-blue-100 text-blue-700";
      case 1: // OutForDelivery
        return "bg-indigo-100 text-indigo-700";
      case 2: // Delivered
        return "bg-green-100 text-green-700";
      case 3: // ReturnToSender
        return "bg-amber-100 text-amber-700";
      case 4: // OnHold
        return "bg-orange-100 text-orange-700";
      case 5: // Delayed
        return "bg-yellow-100 text-yellow-700";
      case 6: // Lost
        return "bg-red-100 text-red-700";
        case 7: // CancelledByCustomer
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-500";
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
              placeholder="Search Shippings..."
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
            <div className="flex flex-col">
              <label className="text-gray-700">Filter by Status</label>
              <select
                value={Status === null ? "" : Status}
                onChange={(e) => {
                  handelStautsby(e.target.value);
                }}
                className="relative z-10 block p-2 text-gray-700 bg-white border border-transparent rounded-md dark:text-white focus:border-blue-500 focus:ring-opacity-40 dark:focus:ring-opacity-40 focus:ring-blue-300 dark:focus:ring-blue-400 focus:ring dark:bg-gray-800 focus:outline-none"
              >
                <option
                  className="block px-4 py-3 text-sm text-gray-600 capitalize transition-colors duration-300 transform dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-white"
                  value=""
                >
                  Status
                </option>
                <option
                  className="block px-4 py-3 text-sm text-gray-600 capitalize transition-colors duration-300 transform dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-white"
                  value="0"
                >
                  Processing
                </option>
                <option
                  className="block px-4 py-3 text-sm text-gray-600 capitalize transition-colors duration-300 transform dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-white"
                  value="1"
                >
                  OutForDelivery
                </option>
                <option
                  className="block px-4 py-3 text-sm text-gray-600 capitalize transition-colors duration-300 transform dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-white"
                  value="2"
                >
                  Delivered
                </option>
                <option
                  className="block px-4 py-3 text-sm text-gray-600 capitalize transition-colors duration-300 transform dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-white"
                  value="3"
                >
                  ReturnToSender
                </option>
                <option
                  className="block px-4 py-3 text-sm text-gray-600 capitalize transition-colors duration-300 transform dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-white"
                  value="4"
                >
                  Cancelled
                </option>
                <option
                  className="block px-4 py-3 text-sm text-gray-600 capitalize transition-colors duration-300 transform dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-white"
                  value="5"
                >
                  OnHold
                </option>
                <option
                  className="block px-4 py-3 text-sm text-gray-600 capitalize transition-colors duration-300 transform dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-white"
                  value="6"
                >
                  Delayed
                </option>
                <option
                  className="block px-4 py-3 text-sm text-gray-600 capitalize transition-colors duration-300 transform dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:hover:text-white"
                  value="7"
                >
                  Lost
                </option>
              </select>
            </div>
            <div className="flex flex-col">
              <label className="text-gray-700">Start Date</label>
              <input
                type="Date"
                value={startDate}
                onChange={(e) => {
                  setstartDate(e.target.value);
                }}
                className="relative z-10 block p-2 text-gray-700 bg-white border border-transparent rounded-md dark:text-white focus:border-blue-500 focus:ring-opacity-40 dark:focus:ring-opacity-40 focus:ring-blue-300 dark:focus:ring-blue-400 focus:ring dark:bg-gray-800 focus:outline-none"
              />
            </div>
            <div className="flex flex-col">
              <label className="text-gray-700">End Date</label>
              <input
                type="Date"
                value={endDate}
                onChange={(e) => {
                  setendDate(e.target.value);
                }}
                className="relative z-10 block p-2 text-gray-700 bg-white border border-transparent rounded-md dark:text-white focus:border-blue-500 focus:ring-opacity-40 dark:focus:ring-opacity-40 focus:ring-blue-300 dark:focus:ring-blue-400 focus:ring dark:bg-gray-800 focus:outline-none"
              />
            </div>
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
                              setSortBy("ShippingID");
                              setOrderby(!Orderby);
                            }}
                            className="flex items-center gap-x-2"
                          >
                            <span>Shipping ID</span>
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
                            setSortBy("CustomerName");
                            setOrderby(!Orderby);
                          }}
                          className="flex items-center gap-x-2"
                        >
                          <span>Order ID</span>
                        </button>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3.5 text-sm font-normal text-left rtl:text-right text-gray-500 dark:text-gray-400"
                      >
                        <span>Customer ID</span>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3.5 text-sm font-normal text-left rtl:text-right text-gray-500 dark:text-gray-400"
                      >
                        <button
                          onClick={() => {
                            setSortBy("CustomerName");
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
                        <span>Phone</span>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3.5 text-sm font-normal text-left rtl:text-right text-gray-500 dark:text-gray-400"
                      >
                        <span>Carrier Name</span>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3.5 text-sm font-normal text-left rtl:text-right text-gray-500 dark:text-gray-400"
                      >
                        <button
                          onClick={() => {
                            setSortBy("ShippingDate");
                            setOrderby(!Orderby);
                          }}
                          className="flex items-center gap-x-2"
                        >
                          <span>Order Date</span>
                        </button>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3.5 text-sm font-normal text-left rtl:text-right text-gray-500 dark:text-gray-400"
                      >
                        <button
                          onClick={() => {
                            setSortBy("TotalAmount");
                            setOrderby(!Orderby);
                          }}
                          className="flex items-center gap-x-2"
                        >
                          <span>Total Amount</span>
                        </button>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3.5 text-sm font-normal text-left rtl:text-right text-gray-500 dark:text-gray-400"
                      >
                        <button
                          onClick={() => {
                            setSortBy("Status");
                            setOrderby(!Orderby);
                          }}
                          className="flex items-center gap-x-2"
                        >
                          <span>Status</span>
                        </button>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3.5 text-sm font-normal text-left rtl:text-right text-gray-500 dark:text-gray-400"
                      >
                        <span>Shipping Status</span>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3.5 text-sm font-normal text-left rtl:text-right text-gray-500 dark:text-gray-400"
                      >
                        <span>Tracking Number</span>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3.5 text-sm font-normal text-left rtl:text-right text-gray-500 dark:text-gray-400"
                      >
                        <span>estimated Delivery Date</span>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3.5 text-sm font-normal text-left rtl:text-right text-gray-500 dark:text-gray-400"
                      >
                        <span>actual Delivery Date</span>
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3.5 text-sm font-normal text-left rtl:text-right text-gray-500 dark:text-gray-400"
                      >
                        <span>days Since Order</span>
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
                    {Shippings.length === 0 ? (
                      <tr>
                        <td colSpan={15}>
                          <div className="text-center p-4 ">
                            <h3 className="mt-2 text-sm font-medium text-gray-200">
                              No shipping records found
                            </h3>
                            <p className="mt-1 text-sm text-gray-500">
                              There are no shipping records to display at this
                              time.
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      Shippings.map((shipping) => (
                        <tr>
                          <td className="px-4 py-4 text-sm font-medium text-gray-700 dark:text-gray-200 whitespace-nowrap">
                            <div className="inline-flex items-center gap-x-3">
                              <span>{shipping.shippingID}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-300 whitespace-nowrap">
                            {shipping.orderID}
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-300 whitespace-nowrap">
                            {shipping.customerID}
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-300 whitespace-nowrap">
                            {shipping.customerName}
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-300 whitespace-nowrap">
                            {shipping.customerPhone}
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-300 whitespace-nowrap">
                            {shipping.carrierName}
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-300 whitespace-nowrap">
                            {new Date(shipping.orderDate).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-300 whitespace-nowrap">
                            {shipping.totalAmount}
                          </td>
                          <td className="px-4 py-4 text-sm font-medium text-gray-700 whitespace-nowrap">
                            <div
                              className={`inline-flex items-center px-3 py-1 rounded-full gap-x-2 ${getOrderStatusBadge(shipping.orderStatus)}   dark:bg-gray-800`}
                            >
                              <h2 className="text-sm font-normal">
                                {OrderStatus[shipping.orderStatus]}
                              </h2>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-sm font-medium text-gray-700 whitespace-nowrap">
                            <div
                              className={`inline-flex items-center px-3 py-1 rounded-full gap-x-2 ${getShippingStatusBadge(shipping.shippingStatus)}   dark:bg-gray-800`}
                            >
                              <h2 className="text-sm font-normal">
                                {ShippingStatus[shipping.shippingStatus]}
                              </h2>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-300 whitespace-nowrap">
                            {shipping.trackingNumber}
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-300 whitespace-nowrap">
                            {new Date(
                              shipping.estimatedDeliveryDate,
                            ).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-300 whitespace-nowrap">
                            {shipping.actualDeliveryDate
                              ? new Date(
                                  shipping.actualDeliveryDate,
                                ).toLocaleDateString()
                              : "Pending"}
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-500 dark:text-gray-300 whitespace-nowrap">
                            {shipping.daysSinceOrder}
                          </td>
                          <td className=" flex gap-1 flex-col px-4 py-4 text-sm text-gray-500 dark:text-gray-300 whitespace-nowrap">
                            <button
                              onClick={() => {
                                setselectedShippingToEdit(shipping);
                                seteditShipping(!editShipping);
                              }}
                              className="p-1 font-sm tracking-wide text-white capitalize transition-colors duration-300 transform bg-blue-600 rounded-lg hover:bg-blue-500 focus:outline-none focus:ring focus:ring-blue-300 focus:ring-opacity-80"
                            >
                              Change Status
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
        {editShipping && (
          <EditShippingStatus
            onClose={() => seteditShipping(!editShipping)}
            shipping={selectedShippingToEdit}
            onSuccess={() => setRefresh(Refresh + 1)}
          />
        )}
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

export default ShippingManagement;
