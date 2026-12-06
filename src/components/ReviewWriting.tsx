import { useState, type SubmitEvent } from "react";
import { ApiError, createReviewWriting, type Diary } from "../api";
import { LoadingStatus } from "./LoadingStatus";

type Props = {
  token: string;
  phrases: string[];
  onUnauthorized: () => void;
};

// Writing practice with today's review phrases.
// The look follows the "write with the phrases" section of the Rails "today's review" page
export function ReviewWriting({ token, phrases, onUnauthorized }: Props) {
  const [content, setContent] = useState("");
  const [result, setResult] = useState<Diary | null>(null);
  const [correctionFailed, setCorrectionFailed] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await createReviewWriting(token, content);
      setResult(response.diary);
      setCorrectionFailed(response.correction_failed);
      setContent("");
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setError("Failed to send your writing. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <section className="mt-8 pt-8 border-t border-gray-200">
        <h2 className="text-lg font-bold text-gray-900 mb-2">Write with your review phrases</h2>
        <p className="text-sm text-gray-500 mb-4">
          Use today's review phrases in your own sentences. The AI will correct them and give feedback.
          Write this before you record your answers above.
        </p>

        <ul className="flex flex-wrap gap-2 mb-4">
          {phrases.map((phrase) => (
            <li key={phrase} className="text-sm bg-indigo-50 text-indigo-800 px-2.5 py-1 rounded-full">
              {phrase}
            </li>
          ))}
        </ul>

        {error && (
          <div role="alert" className="mb-4 p-4 bg-red-50 text-red-800 border border-red-200 rounded-md">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="review-writing" className="block text-sm font-medium text-gray-700 mb-1">
              Your writing
            </label>
            <textarea
              id="review-writing"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={6}
              placeholder="e.g. Yesterday I went to a shrine with my family."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {loading && <LoadingStatus message="The AI is correcting your writing. It may take a few seconds." />}

          <button
            type="submit"
            disabled={loading || content.trim() === ""}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded transition duration-200 cursor-pointer"
          >
            {loading ? "Correcting..." : "Ask AI to correct"}
          </button>
        </form>
      </section>

      {result && (
        <section className="mt-8 pt-8 border-t border-gray-200">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Correction result</h2>

          {correctionFailed && (
            <div role="alert" className="mb-6 p-4 bg-amber-50 text-amber-800 border border-amber-200 rounded-md">
              Your writing was saved, but the AI correction failed. Please try again later.
            </div>
          )}

          <h3 className="text-sm font-semibold text-gray-700 mb-2">Your writing</h3>
          <p className="text-gray-800 whitespace-pre-wrap break-words mb-6">{result.content}</p>

          {!correctionFailed && (
            <>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Corrected</h3>
              <p className="text-gray-800 whitespace-pre-wrap break-words mb-6">{result.corrected_text}</p>

              <h3 className="text-sm font-semibold text-gray-700 mb-2">Feedback</h3>
              <p className="text-gray-800 whitespace-pre-wrap break-words">{result.feedback}</p>
            </>
          )}
        </section>
      )}
    </>
  );
}
