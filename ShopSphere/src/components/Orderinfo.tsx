import { useState, useEffect } from "react";
import type { Order } from "../types/Order";
import { orderApi } from "../services/Api";
import { useUserContext } from "../context/UserContext";
import { OrderStatus } from "../types/Order";
import OrderItemsinfo from "./OrderItemsinfo";
import { Link } from "react-router-dom";
import ConfirmDialog from "./ConfirmDialog";
import toast from "react-hot-toast";


const Orderinfo = () => {
  const { user } = useUserContext();
  const [Orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [Refresh,setRefresh]=useState(0);
  const [cancelConfirm, setCancelConfirm] = useState<{ isOpen: boolean; orderId: number | null }>({
    isOpen: false,
    orderId: null
});

const handleCancelClick = (orderId: number) => {
    setCancelConfirm({ isOpen: true, orderId });
};
const handleCancelConfirm = async () => {
    if (!cancelConfirm.orderId) return;
    if(!user) return; 
    
    try {
        const response = await orderApi.CancelOrderByCustomer(cancelConfirm.orderId, user.customerID);
        
        if (response.success>0) {
            toast.success(response.message || "Order cancelled successfully");
            setRefresh(Refresh+1); // Refresh the list
        } else {
            toast.error(response.message || "Failed to cancel order");
        }
    } catch (error:unknown) {
      console.error("Error updating shipping status:", error);
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || "An error occurred");
    } finally {
        setCancelConfirm({ isOpen: false, orderId: null });
    }
};
  useEffect(() => {
    const GetOrders = async () => {
      if (!user?.customerID) {
        setLoading(false);
        return;
      }
      try {
        const response = await orderApi.getCustomerOrders(user?.customerID);
        setOrders(response);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    GetOrders();
  }, [user?.customerID,Refresh]);
  if (loading) {
    return <div className="text-center py-8">Loading orders...</div>;
  }
  const getStatusBadge = (status: number) => {
    switch (status) {
      case 0: // Pending
        return "bg-gray-100 text-gray-700";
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
  return (
    <div>
      {Orders.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">📦</div>
          <h3 className="text-lg font-medium text-gray-900">
            No active orders
          </h3>
          <p className="text-gray-500 mt-1">
            You don't have any active orders at the moment.
          </p>
          <Link
            to="/"
            className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        Orders.map((order) => (
          <div>
            <div className="flex justify-between flex-col md:flex-row">
              <div className="flex gap-3 items-center">
                <h1 className="font-bold text-lg">Order #{order.orderId}</h1>
                <p
                  className={`font-medium text-sm rounded ${getStatusBadge(order.status)}`}
                >
                  {OrderStatus[order.status]}
                </p>
              </div>
              <div
              onClick={() => handleCancelClick(order.orderId)}
               className="flex gap-1 items-start flex-col md:flex-row md:items-center md:gap-3">
                {(order.status===OrderStatus.Pending||order.status===OrderStatus.Processing)&&<button
                className="px-2 py-1 font-medium tracking-wide text-white capitalize transition-colors duration-300 transform bg-red-600 rounded-lg hover:bg-red-500 focus:outline-none focus:ring focus:ring-red-300 focus:ring-opacity-80"
              >
                Cancel
              </button>}
                <p className="font-semibold text-sm ">
                  Order Amount: {order.totalAmount}
                </p>
                <p className="font-semibold text-sm">
                  Order Date: {new Date(order.orderDate).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="mt-6">
              <OrderItemsinfo orderId={order.orderId} orderStatus={order.status}/>
            </div>
          </div>
        ))
      )}
      <ConfirmDialog
    isOpen={cancelConfirm.isOpen}
    onClose={() => setCancelConfirm({ isOpen: false, orderId: null })}
    onConfirm={handleCancelConfirm}
    title="Cancel Order"
    message="Are you sure you want to cancel this order? This action cannot be undone."
    confirmText="Yes, Cancel Order"
    cancelText="No, Keep Order"
/>
    </div>
  );
};

export default Orderinfo;
