import type { ReviewView } from "../types/Review";
interface ReviewCardprops {
  review: ReviewView;
}
const ReviewCard = ({ review }: ReviewCardprops) => {
  const filledStars = Math.trunc(review.rating);
  const emptyStars = 5 - filledStars;
  return (
    <div>
      <div className=" flex felx-row max-w-2xl my-2 px-8 py-4 bg-white rounded-lg shadow-md dark:bg-gray-800">
        <div className="flex flex-col mr-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="1.5"
            stroke="currentColor"
            className=" text-gray-700 bg-white object-cover w-10 h-10  rounded-full "
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M17.982 18.725A7.488 7.488 0 0 0 12 15.75a7.488 7.488 0 0 0-5.982 2.975m11.963 0a9 9 0 1 0-11.963 0m11.963 0A8.966 8.966 0 0 1 12 21a8.966 8.966 0 0 1-5.982-2.275M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
            />
          </svg>
          <span className="font-bold text-sm text-gray-700 cursor-pointer dark:text-gray-200">
            {review.customerName}
          </span>
          <div className="flex flex-row">
            {[...Array(filledStars)].map((_, i) => (
              <svg
                key={`filled-${i}`}
                className="w-5 h-5 text-yellow-400 fill-current dark:text-yellow-400"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M12 17.27L18.18 21L16.54 13.97L22 9.24L14.81 8.63L12 2L9.19 8.63L2 9.24L7.46 13.97L5.82 21L12 17.27Z" />
              </svg>
            ))}
            {/* Empty Stars */}
            {[...Array(emptyStars)].map((_, i) => (
              <svg
                key={`empty-${i}`}
                className="w-5 h-5 text-gray-300 fill-current dark:text-gray-600"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M12 17.27L18.18 21L16.54 13.97L22 9.24L14.81 8.63L12 2L9.19 8.63L2 9.24L7.46 13.97L5.82 21L12 17.27Z" />
              </svg>
            ))}
          </div>
        </div>
        <div>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            {review.reviewText}
          </p>
          <span className=" flex justify-end text-sm font-light text-gray-600 dark:text-gray-400">
            {new Date(review.reviewDate).toLocaleDateString()}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ReviewCard;
