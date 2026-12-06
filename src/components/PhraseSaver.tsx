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
      <section className="mt-6 pt-6 border-t border-gray-200">
        <div role="status" className="p-4 rounded-md bg-green-50 text-green-800 border border-green-200">
          <p className="font-bold mb-2">Saved phrases</p>
          <ul className="list-disc pl-5 space-y-1">
            {saved.map((phrase) => (
              <li key={phrase.id} className="break-words">{phrase.content}</li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  // The look follows the phrase section of the Rails "diary detail" page
  return (
    <section className="mt-6 pt-6 border-t border-gray-200">
      <h2 className="text-lg font-bold mb-2">Phrases to learn (up to {MAX_SELECTION})</h2>
      <p className="text-sm text-gray-500 mb-4">Choose the phrases you want to save.</p>

      {error && (
        <div role="alert" className="mb-4 p-4 bg-red-50 text-red-800 border border-red-200 rounded-md">
          {error}
        </div>
      )}

      <ul className="space-y-3 mb-4">
        {phrases.map((phrase) => (
          <li key={phrase}>
            <label className="flex items-start gap-3 cursor-pointer has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50">
              <input
                type="checkbox"
                checked={selected.includes(phrase)}
                onChange={() => toggle(phrase)}
                disabled={!selected.includes(phrase) && selected.length >= MAX_SELECTION}
                className="mt-1 h-4 w-4 accent-indigo-600"
              />
              <span className="text-gray-800 break-words">{phrase}</span>
            </label>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={handleSave}
        disabled={loading || selected.length === 0}
        className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded transition duration-200 cursor-pointer"
      >
        {loading ? "Saving..." : "Save selected phrases"}
      </button>
    </section>
  );
}
