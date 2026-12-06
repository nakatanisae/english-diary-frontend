import { useEffect, useState } from "react";
import { ApiError, completeReview, fetchReviews, type Review } from "../api";
import { ReviewWriting } from "./ReviewWriting";

type Props = {
  token: string;
  onUnauthorized: () => void;
};

export function ReviewList({ token, onUnauthorized }: Props) {
  const [reviews, setReviews] = useState<Review[]>([]);
  // Today's review phrases for writing practice
  const [practicePhrases, setPracticePhrases] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // The id of the review being sent (to disable the buttons meanwhile)
  const [answeringId, setAnsweringId] = useState<number | null>(null);

  // Load today's reviews when this component is shown
  useEffect(() => {
    let ignore = false;

    fetchReviews(token)
      .then((result) => {
        if (ignore) return;
        setReviews(result.reviews);
        // Older API versions do not return practice_phrases
        setPracticePhrases(result.practice_phrases ?? []);
      })
      .catch((err) => {
        if (ignore) return;
        if (err instanceof ApiError && err.status === 401) {
          onUnauthorized();
          return;
        }
        setError("Failed to load today's reviews.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    // Ignore the result if this component is removed before the response arrives
    return () => {
      ignore = true;
    };
  }, [token, onUnauthorized]);

  async function handleAnswer(review: Review, correct: boolean) {
    setError("");
    setAnsweringId(review.id);

    try {
      await completeReview(token, review.id, correct);
      // Remove the answered phrase from the list
      setReviews((current) => current.filter((r) => r.id !== review.id));
      // The next review date moves forward, so the phrase is no longer one of today's practice phrases
      setPracticePhrases((current) => current.filter((phrase) => phrase !== review.phrase));
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setError("Failed to record your answer. Please try again.");
    } finally {
      setAnsweringId(null);
    }
  }

  // The look follows the Rails "today's review" page
  return (
    <section className="max-w-3xl mx-auto bg-white p-4 sm:p-6 rounded-lg shadow-md">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Today's review</h1>
        <p className="text-sm text-gray-500 mt-1">
          Check the phrases to review, and record whether you remembered them.
        </p>
      </div>

      {error && (
        <div role="alert" className="mb-4 p-4 bg-red-50 text-red-800 border border-red-200 rounded-md">
          {error}
        </div>
      )}

      {loading && <p className="text-gray-500">Loading...</p>}

      {!loading && reviews.length === 0 && !error && (
        <div className="text-center py-10 border border-dashed border-gray-300 rounded-lg">
          <p className="text-gray-600">No phrases to review today.</p>
        </div>
      )}

      {reviews.length > 0 && (
        <ul className="space-y-4">
          {reviews.map((review) => (
            <li key={review.id} className="border border-gray-200 rounded-lg p-4">
              <p className="text-lg text-gray-900 font-medium mb-3 break-words">{review.phrase}</p>
              <p className="text-xs text-gray-500 mb-4">
                Review stage: {review.review_stage} / Next review: {review.next_review_date}
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => handleAnswer(review, true)}
                  disabled={answeringId !== null}
                  className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded transition duration-200 cursor-pointer"
                >
                  {answeringId === review.id ? "Saving..." : "Correct"}
                </button>
                <button
                  type="button"
                  onClick={() => handleAnswer(review, false)}
                  disabled={answeringId !== null}
                  className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded transition duration-200 cursor-pointer"
                >
                  {answeringId === review.id ? "Saving..." : "Incorrect"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Only shown when there are review phrases today (same as the Rails version) */}
      {practicePhrases.length > 0 && (
        <ReviewWriting token={token} phrases={practicePhrases} onUnauthorized={onUnauthorized} />
      )}
    </section>
  );
}
