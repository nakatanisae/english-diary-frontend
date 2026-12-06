export type User = {
    id: number,
    name: string,
    email: string
};

const API_URL = import.meta.env.VITE_API_URL

export async function login(email:string, password:string): Promise<{ token: string; user: User }>{
    const response = await fetch(`${API_URL}/api/v1/login`,{
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({email, password})
    })

    const data = await response.json()

    if(!response.ok){
        throw new Error(data.error)
    }

    return data
}

export type Diary = {
  id: number;
  content: string;
  corrected_text: string | null;
  feedback: string | null;
  suggested_phrases: string[];
  created_at: string;
};

// An Error that also keeps the HTTP status code (used to detect 401)
export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// Shared fetch for APIs that need a login token
async function authFetch<T>(
  path: string,
  token: string,
  method: string,
  body?: unknown
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(data.error ?? data.errors?.join(" ") ?? "Request failed", response.status);
  }

  return data as T;
}

export function createDiary(token: string, content: string) {
  return authFetch<{ diary: Diary; correction_failed: boolean }>(
    "/api/v1/diaries",
    token,
    "POST",
    { diary: { content } }
  );
}

export type Phrase = {
  id: number;
  content: string;
};

export function savePhrases(token: string, phraseContents: string[]) {
  return authFetch<{ phrases: Phrase[] }>(
    "/api/v1/phrases",
    token,
    "POST",
    { phrase_contents: phraseContents }
  );
}

export type Review = {
  id: number;
  phrase: string;
  review_stage: number;
  next_review_date: string;
};

// reviews: phrases not answered yet today
// practice_phrases: today's review phrases to use in writing practice
export function fetchReviews(token: string) {
  return authFetch<{ reviews: Review[]; practice_phrases: string[] }>("/api/v1/reviews", token, "GET");
}

// Save a writing that uses today's review phrases, and get the AI correction
export function createReviewWriting(token: string, content: string) {
  return authFetch<{ diary: Diary; correction_failed: boolean }>(
    "/api/v1/review_writings",
    token,
    "POST",
    { review_writing: { content } }
  );
}

export function completeReview(token: string, id: number, correct: boolean) {
  return authFetch<{ review: Review }>(
    `/api/v1/reviews/${id}/complete`,
    token,
    "POST",
    { correct }
  );
}
