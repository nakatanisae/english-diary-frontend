import { useState } from "react";
import { ApiError, savePhrases, type Phrase } from "../api";

// The API saves at most 3 phrases at a time
const MAX_SELECTION = 3;

type Props = {
  token: string;
  phrases: string[];
  onUnauthorized: () => void;
};

export function PhraseSaver({ token, phrases, onUnauthorized }: Props) {
  const [selected, setSelected] = useState<string[]>([]);
  const [saved, setSaved] = useState<Phrase[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Check or uncheck a phrase (up to MAX_SELECTION)
  function toggle(phrase: string) {
    if (selected.includes(phrase)) {
      setSelected(selected.filter((p) => p !== phrase));
    } else if (selected.length < MAX_SELECTION) {
      setSelected([...selected, phrase]);
    }
  }

  async function handleSave() {
    setError("");
    setLoading(true);

    try {
      const result = await savePhrases(token, selected);
      setSaved(result.phrases);
      setSelected([]);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setError("Failed to save phrases. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Nothing to show when the AI returned no phrases
  if (phrases.length === 0) {
    return null;
  }

  // After saving, show the saved phrases instead of the checkboxes
  if (saved.length > 0) {
    return (
      <div>
        <h3>Saved phrases</h3>
        <ul>
          {saved.map((phrase) => (
            <li key={phrase.id}>{phrase.content}</li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div>
      <h3>Suggested phrases</h3>
      <p>Choose up to {MAX_SELECTION} phrases to review later.</p>
      <ul>
        {phrases.map((phrase) => (
          <li key={phrase}>
            <label>
              <input
                type="checkbox"
                checked={selected.includes(phrase)}
                onChange={() => toggle(phrase)}
                disabled={!selected.includes(phrase) && selected.length >= MAX_SELECTION}
              />
              {phrase}
            </label>
          </li>
        ))}
      </ul>
      <button type="button" onClick={handleSave} disabled={loading || selected.length === 0}>
        {loading ? "Saving..." : "Save phrases"}
      </button>
      {error && <p>{error}</p>}
    </div>
  );
}
