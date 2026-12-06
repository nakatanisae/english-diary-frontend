import { useState, type SubmitEvent } from "react";
import { ApiError, createDiary, type Diary } from "../api";
import { LoadingStatus } from "./LoadingStatus";
import { PhraseSaver } from "./PhraseSaver";

type Props = {
  token: string;
  onUnauthorized: () => void;
};

export function DiaryForm({ token, onUnauthorized }: Props) {
  const [content, setContent] = useState("");
  const [diary, setDiary] = useState<Diary | null>(null);
  const [correctionFailed, setCorrectionFailed] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await createDiary(token, content);
      setDiary(result.diary);
      setCorrectionFailed(result.correction_failed);
      setContent("");
    } catch (err) {
      // The token is invalid or expired: go back to the login form
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setError("Failed to post your diary. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // The look follows the Rails "write a diary" and "diary detail" pages
  return (
    <div className="space-y-8">
      <section className="max-w-3xl mx-auto bg-white p-4 sm:p-6 rounded-lg shadow-md">
        <h1 className="text-2xl font-bold mb-2">Write a diary</h1>
        <p className="text-sm text-gray-500 mb-6">
          Write in English where you can, and in Japanese where you can't.
        </p>

        {error && (
          <div role="alert" className="mb-4 p-4 bg-red-50 text-red-800 border border-red-200 rounded-md">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label htmlFor="diary-content" className="block text-sm font-medium text-gray-700 mb-1">
              Your diary
            </label>
            <textarea
              id="diary-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={12}
              placeholder="Today I went to the park. 天気がよくて気持ちよかった。"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* Shown while the AI is correcting the diary */}
          {loading && <LoadingStatus message="The AI is correcting your diary. It may take a few seconds." />}

          <button
            type="submit"
            disabled={loading || content.trim() === ""}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded transition duration-200 cursor-pointer"
          >
            {loading ? "Correcting..." : "Post"}
          </button>
        </form>
      </section>

      {diary && (
        <section className="max-w-3xl mx-auto bg-white p-4 sm:p-6 rounded-lg shadow-md">
          {correctionFailed && (
            <div role="alert" className="mb-6 p-4 bg-amber-50 text-amber-800 border border-amber-200 rounded-md">
              Your diary was saved, but the AI correction failed. Please try again later.
            </div>
          )}

          <h2 className="text-lg font-bold mb-2">Your diary</h2>
          <p className="text-gray-800 whitespace-pre-wrap break-words">{diary.content}</p>

          {!correctionFailed && (
            <>
              <h2 className="text-lg font-bold mt-6 mb-2">Corrected</h2>
              <p className="text-gray-800 whitespace-pre-wrap break-words">{diary.corrected_text}</p>

              <h2 className="text-lg font-bold mt-6 mb-2">Feedback</h2>
              <p className="text-gray-800 whitespace-pre-wrap break-words">{diary.feedback}</p>

              <PhraseSaver
                key={diary.id}
                token={token}
                phrases={diary.suggested_phrases}
                onUnauthorized={onUnauthorized}
              />
            </>
          )}
        </section>
      )}
    </div>
  );
}
