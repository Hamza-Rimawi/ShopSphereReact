import  { useEffect, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useUserContext } from "../context/UserContext";
import type { ReviewView } from "../types/Review";
import { ReviewsApi } from "../services/Api";
import ReviewCard from "../components/ReviewCard";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import ConfirmDialog from "../components/ConfirmDialog";
import UpdateReview from "../components/UpdateReview";

const Reviews = () => {
  const { user } = useUserContext();
  const [customerReviews, setCustomerReviews] = useState<ReviewView[]>([]);
  const [selcetedreview, setselcetedreview] = useState<ReviewView>();
  const [refresh, setrefresh] = useState<number>(0);
  const [editingReview, setEditingReview] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    reviewId: number | null;
  }>({
    isOpen: false,
    reviewId: null,
  });

  useEffect(() => {
    const fetchProductReviews = async () => {
      try {
        setLoading(true);
        if (user) {
          const response = await ReviewsApi.getCustomerReviews(user.customerID);
          setCustomerReviews(response);
        }
      } catch (error) {
        console.log("error fetching Reviews", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProductReviews();
  }, [user, refresh]);

  const handleDeleteClick = (reviewId: number) => {
    setDeleteConfirm({ isOpen: true, reviewId });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm.reviewId) return;

    try {
      await ReviewsApi.DeleteReview(deleteConfirm.reviewId);
      setCustomerReviews((prev) =>
        prev.filter((r) => r.reviewId !== deleteConfirm.reviewId),
      );
      toast.success("Review deleted successfully");
    } catch (error) {
      console.error("Error deleting review:", error);
      toast.error("Failed to delete review");
    } finally {
      setDeleteConfirm({ isOpen: false, reviewId: null });
    }
  };

  if (loading) {
    return (
      <div>
        <Header />
        <div className="container mx-auto px-4 min-h-[70vh] flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-4 text-gray-500">Loading your reviews...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div>
        <Header />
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

  return (
    <div>
      <Header />
      <div className="container mx-auto px-4 py-8 min-h-[70vh]">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-800">My Reviews</h1>
          <p className="text-gray-500 mt-1">
            {customerReviews.length} review
            {customerReviews.length !== 1 ? "s" : ""} written
          </p>
        </div>

        {/* Reviews Grid */}
        {customerReviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2  gap-6">
            {customerReviews.map((review) => (
              <div
                key={review.reviewId}
                className="bg-white rounded-lg shadow-md overflow-hidden"
              >
                {/* Product Header with Edit/Delete */}
                <div className="bg-gray-50 px-4 py-3 border-b flex justify-between items-center">
                  <h3 className="font-semibold text-gray-800 truncate">
                    {review.productName}
                  </h3>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditingReview(!editingReview);
                        setselcetedreview(review);
                      }}
                      className="text-blue-600 hover:text-blue-800 transition p-1"
                      title="Edit Review"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                        />
                      </svg>
                    </button>

                    <button
                      onClick={() => handleDeleteClick(review.reviewId)}
                      className="text-red-600 hover:text-red-800 transition p-1"
                      title="Delete Review"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
                {/* Review Card */}
                <div className="p-4">
                  <ReviewCard review={review} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <svg
                className="w-12 h-12 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No reviews yet
            </h3>
            <p className="text-gray-500 max-w-md">
              You haven't written any product reviews yet. Share your experience
              with products you've purchased.
            </p>
            <button
              onClick={() => (window.location.href = "/products")}
              className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Browse Products
            </button>
          </div>
        )}
      </div>

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, reviewId: null })}
        onConfirm={handleDeleteConfirm}
        title="Delete Review"
        message="Are you sure you want to delete this review? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
      />
      {selcetedreview && editingReview && (
        <UpdateReview
          review={selcetedreview}
          onClose={() => setEditingReview(!editingReview)}
          onSuccess={() => setrefresh(refresh + 1)}
        />
      )}
      <Footer />
    </div>
  );
};

export default Reviews;
