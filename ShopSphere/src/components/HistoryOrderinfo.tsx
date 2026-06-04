import  { useState, useEffect } from "react";
import type { Order } from "../types/Order";
import { orderApi } from "../services/Api";
import { useUserContext } from "../context/UserContext";
import { OrderStatus } from "../types/Order";
import OrderItemsinfo from "./OrderItemsinfo";
import { Link } from "react-router-dom";
const HistoryOrderinfo = () => {
  const { user } = useUserContext();
  const [Orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const GetOrders = async () => {
      if (!user?.customerID) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const response = await orderApi.getCustomerHistoryOrders(
          user?.customerID,
        );
        setOrders(response);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };
    GetOrders();
  }, [user?.customerID]);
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
          <div className="text-gray-400 text-6xl mb-4">📋</div>
          <h3 className="text-lg font-medium text-gray-900">
            No order history
          </h3>
          <p className="text-gray-500 mt-1">
            Your order history will appear here once you make your first
            purchase.
          </p>
          <Link
            to="/"
            className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Start Shopping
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
              <div className="flex gap-1 items-start flex-col md:flex-row md:items-center md:gap-3">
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
    </div>
  );
};

export default HistoryOrderinfo;
