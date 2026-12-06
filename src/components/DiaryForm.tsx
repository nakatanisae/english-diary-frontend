import { useState, type SubmitEvent } from "react";
import { ApiError, createDiary, type Diary } from "../api";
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

  return (
    <section>
      <h2>Write a diary</h2>
      <form onSubmit={handleSubmit}>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={6}
          placeholder="Write about your day (you can mix Japanese and English)"
        />
        <button type="submit" disabled={loading || content.trim() === ""}>
          {loading ? "Correcting..." : "Post"}
        </button>
      </form>
      {error && <p>{error}</p>}

      {diary && (
        <div>
          <h3>Your diary</h3>
          <p>{diary.content}</p>

          {correctionFailed ? (
            <p>Your diary was saved, but the AI correction failed. Please try again later.</p>
          ) : (
            <>
              <h3>Corrected</h3>
              <p>{diary.corrected_text}</p>
              <h3>Feedback</h3>
              <p>{diary.feedback}</p>
              <PhraseSaver
                key={diary.id}
                token={token}
                phrases={diary.suggested_phrases}
                onUnauthorized={onUnauthorized}
              />
            </>
          )}
        </div>
      )}
    </section>
  );
}
