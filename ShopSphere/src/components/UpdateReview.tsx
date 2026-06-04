// src/components/UpdateReview.tsx
import  { useState, useEffect } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { ReviewsApi } from "../services/Api";
import toast from "react-hot-toast";
import { createPortal } from "react-dom";
import type { ReviewView } from "../types/Review";

interface UpdateReviewProps {
  review: ReviewView;
  onClose: () => void;
  onSuccess: () => void;
}

interface ReviewFormData {
  reviewText: string;
  rating: number;
}

const UpdateReview = ({ review, onClose, onSuccess }: UpdateReviewProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hoveredRating, setHoveredRating] = useState(0);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ReviewFormData>({
    defaultValues: {
      reviewText: review.reviewText,
      rating: review.rating,
    },
  });

  const selectedRating = watch("rating");

  useEffect(() => {
    setValue("reviewText", review.reviewText);
    setValue("rating", review.rating);
  }, [review, setValue]);

  const onSubmit: SubmitHandler<ReviewFormData> = async (data) => {
    if (data.rating === 0) {
      toast.error("Please select a rating");
      return;
    }

    setIsSubmitting(true);
    try {
      await ReviewsApi.UpdateReview(review.reviewId, {
        reviewText: data.reviewText,
        rating: data.rating,
      });
      toast.success("Review updated successfully");
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error updating review:", error);
      toast.error("Failed to update review");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRatingClick = (rating: number) => {
    setValue("rating", rating);
  };

  return createPortal(
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Edit Review</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Product Name */}
        <p className="text-sm text-gray-500 mb-4">
          Editing review for:{" "}
          <span className="font-medium text-gray-700">
            {review.productName}
          </span>
        </p>

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Rating Stars */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rating <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => handleRatingClick(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="focus:outline-none transition-transform hover:scale-110"
                >
                  <svg
                    className={`w-8 h-8 ${
                      (hoveredRating || selectedRating) >= star
                        ? "text-yellow-400 fill-current"
                        : "text-gray-300 fill-current"
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M12 17.27L18.18 21L16.54 13.97L22 9.24L14.81 8.63L12 2L9.19 8.63L2 9.24L7.46 13.97L5.82 21L12 17.27Z"
                      fill="currentColor"
                    />
                  </svg>
                </button>
              ))}
            </div>
            {errors.rating && (
              <p className="text-red-500 text-sm mt-1">
                {errors.rating.message}
              </p>
            )}
          </div>

          {/* Review Text */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Review <span className="text-red-500">*</span>
            </label>
            <textarea
              {...register("reviewText", {
                required: "Review text is required",
                minLength: {
                  value: 10,
                  message: "Review must be at least 10 characters",
                },
                maxLength: {
                  value: 500,
                  message: "Review must not exceed 500 characters",
                },
              })}
              rows={5}
              placeholder="Share your experience with this product..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
            />
            {errors.reviewText && (
              <p className="text-red-500 text-sm mt-1">
                {errors.reviewText.message}
              </p>
            )}
            <p className="text-xs text-gray-400 mt-1">
              {watch("reviewText")?.length || 0}/500 characters
            </p>
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 transition"
            >
              {isSubmitting ? "Saving..." : "Save Changes"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg font-semibold hover:bg-gray-300 transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};

export default UpdateReview;
