import { useEffect, useState } from "react";
import { ApiError, completeReview, fetchReviews, type Review } from "../api";

type Props = {
  token: string;
  onUnauthorized: () => void;
};

export function ReviewList({ token, onUnauthorized }: Props) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // The id of the review being sent (to disable the buttons meanwhile)
  const [answeringId, setAnsweringId] = useState<number | null>(null);

  // Load today's reviews when this component is shown
  useEffect(() => {
    let ignore = false;

    fetchReviews(token)
      .then((result) => {
        if (!ignore) setReviews(result.reviews);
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

  async function handleAnswer(id: number, correct: boolean) {
    setError("");
    setAnsweringId(id);

    try {
      await completeReview(token, id, correct);
      // Remove the answered phrase from the list
      setReviews((current) => current.filter((review) => review.id !== id));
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

  return (
    <section>
      <h2>Today's review</h2>
      {loading && <p>Loading...</p>}
      {!loading && reviews.length === 0 && !error && <p>No phrases to review today.</p>}

      <ul>
        {reviews.map((review) => (
          <li key={review.id}>
            <span>{review.phrase}</span>
            <button
              type="button"
              onClick={() => handleAnswer(review.id, true)}
              disabled={answeringId !== null}
            >
              Correct
            </button>
            <button
              type="button"
              onClick={() => handleAnswer(review.id, false)}
              disabled={answeringId !== null}
            >
              Incorrect
            </button>
          </li>
        ))}
      </ul>
      {error && <p>{error}</p>}
    </section>
  );
}
