import { useEffect, useState } from "react";
import type { OrderItems } from "../types/Order";
import { orderApi } from "../services/Api";
import { Link } from "react-router-dom";
import AddReview from "./AddReview";
import UpdateReview from "./UpdateReview";
import { useUserContext } from "../context/UserContext";
interface OrderItemsinfoprops {
  orderId: number;
  orderStatus: number;
}
const OrderItemsinfo = ({ orderId, orderStatus }: OrderItemsinfoprops) => {
  const { user } = useUserContext();
  const [orderItems, setorderItems] = useState<OrderItems[]>([]);
  const [addreview, setaddreview] = useState<boolean>(false);
  const [editreview, seteditreview] = useState<boolean>(false);
  const [selectedporduct, setselectedporduct] = useState<OrderItems | null>(null);
  const [Refresh,setRefresh]=useState<number>(0);
  useEffect(() => {
    const GetOrderItems = async () => {
      try {
        const response = await orderApi.GetOrderItemsByOrderID(orderId);
        setorderItems(response);
      } catch (error) {
        console.log(error);
      }
    };
    GetOrderItems();
  }, []);
  return (
    <div>
      {orderItems.map((items) => (
        <div className="flex flex-col gap-2 border-t-2 border-gray-400 py-6  justify-between md:flex-row">
          <div className="flex flex-row gap-5">
            <div className="max-w-48 shadow ">
              <img
                src={items.imageURL}
                alt={`Product ${items.productID} `}
                className="rounded-lg "
              />
            </div>
            <div>
              <h2>{items.productName}</h2>
              <h2>{items.quantity}</h2>
              <h2>${items.totalItemsPrice}</h2>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <Link
              to={`/ProductInfo/${items.productID}`}
              className=" text-center px-6 py-2 font-medium tracking-wide text-white capitalize transition-colors duration-300 transform bg-blue-600 rounded-lg hover:bg-blue-500 focus:outline-none focus:ring focus:ring-blue-300 focus:ring-opacity-80"
            >
              Buy Again
            </Link>
            {orderStatus === 3 ? (
              <button
                onClick={() => {
                  if (items.reviewId) {
                    seteditreview(!editreview);
                  } else {
                    setaddreview(!addreview);
                  }
                  setselectedporduct(items);
                }}
                className="px-6 py-2 font-medium tracking-wide text-white capitalize transition-colors duration-300 transform bg-blue-600 rounded-lg hover:bg-blue-500 focus:outline-none focus:ring focus:ring-blue-300 focus:ring-opacity-80"
              >
                {items.reviewId ? "Edit Review" : "Review"}
              </button>
            ) : (
              <></>
            )}
          </div>
        </div>
      ))}
      {addreview && !(selectedporduct === null) ? (
        <AddReview
          onClose={() => setaddreview(!addreview)}
          productId={selectedporduct?.productID}
          productName={selectedporduct?.productName}
          onSuccess={()=>{setRefresh(Refresh+1)}}
        />
      ) : (
        <></>
      )}
      {editreview &&
      !(selectedporduct === null) &&
      selectedporduct.reviewId &&
      user ? (
        <UpdateReview
          onClose={() => seteditreview(!editreview)}
          review={{
            customerId: user?.customerID,
            productId: selectedporduct.productID,
            customerName: user?.name,
            productName: selectedporduct.productName,
            rating: selectedporduct.reviewRating,
            reviewDate: selectedporduct.reviewDate,
            reviewId: selectedporduct.reviewId,
            reviewText: selectedporduct.reviewText,
          }}
          onSuccess={() => {}}
        />
      ) : (
        <></>
      )}
    </div>
  );
};

export default OrderItemsinfo;
