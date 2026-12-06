# English Diary (React Frontend)

> 日本語版: [README.ja.md](./README.ja.md)

The frontend of an English writing app where you can go through **writing a diary in English → AI correction → saving phrases → reviewing them along the forgetting curve** in one place.
I first built "English Diary" ([nakatanisae/final_project](https://github.com/nakatanisae/final_project)) with Rails as my graduation project at a bootcamp while I was in Japan. For this assignment, I rebuilt its frontend with React. The Rails app is used as a JSON API.

## Demo

🔗 **App URL**: https://english-diary-frontend.vercel.app

> Note: The API (Rails) runs on a free plan. If it has not been used for a while, the first login may take 30 seconds to 1 minute.

### Test account

| Item | Value |
| --- | --- |
| Email | test@example.com |
| Password | test12345678 |

---

## What this app does

You write a diary that mixes Japanese and English, and AI corrects it. You save the expressions the AI suggests, and review them at gradually longer intervals.

| Feature | Description |
| --- | --- |
| Login | Log in with your email and password. You stay logged in after reloading the page |
| AI diary correction | The Gemini API rewrites your diary (Japanese and English mixed) into natural English and gives feedback in Japanese |
| Saving phrases | Choose up to 3 phrases from the ones the AI suggests, and save them |
| Today's review | Shows the phrases whose review date has come. When you record Correct / Incorrect, the next review date changes automatically |
| Writing with review phrases | Write sentences using today's review phrases. The AI corrects them and tells you whether you used the phrases naturally |

### Learning flow

```mermaid
flowchart LR
    A[Write a diary<br>Japanese and English OK] --> B[Correction by Gemini API<br>+ suggested phrases]
    B --> C[Save phrases<br>up to 3]
    C --> D[Shown on the review date]
    D -->|Correct| E[Longer interval]
    D -->|Incorrect| F[Shorter interval]
    E --> D
    F --> D
```

The review interval grows by stage: 1 day → 3 days → 7 days → 14 days → 30 days. A correct answer moves the phrase up one stage, and an incorrect answer moves it down one stage.

## Why I chose this project

### Why I built this app

To expand the range of my English expressions, I had Gemini correct my English diary, copied the phrases I learned into a notebook, and reviewed them. This method had two problems:

- Every time I corrected, recorded, and reviewed, I had to go back and forth between Gemini, my notebook, and my calendar
- I had to manage the review timing myself, so I could not keep it up

I thought that **if the whole learning flow was in one place and the app managed the reviews for me, I could keep studying even when I was busy**. That is why I built this app.

### Why I rebuilt it with React

When I first built the app with Rails, React was a technology I wanted to try because it is in high demand. However, using Rails as an API together with React would have made things like authentication harder, and I might not have finished before graduating from the bootcamp. So I planned to first check the value of the app with Rails (Hotwire), and then replace the frontend with React.

This time, as the first step of that plan, I rebuilt the frontend with React (TypeScript). I put the frontend in a separate repository so that I can keep using it when I replace the backend with Node.js in the future.

## Architecture

```mermaid
flowchart LR
    R[React<br>Vercel] -->|JSON API<br>Bearer token| A[Rails API<br>Render]
    A --> D[(PostgreSQL<br>Supabase)]
    A --> G[Gemini API]
```

| Category | Technology |
| --- | --- |
| Frontend | React 19 / TypeScript / Vite |
| Backend (API) | Ruby on Rails 8.1 ([final_project](https://github.com/nakatanisae/final_project)) |
| Database | PostgreSQL (Supabase) |
| External API | Gemini API |
| Hosting | Vercel (frontend) / Render (API) |

## Highlights

### 1. Token-based login

The Rails API issues a token with Rails' built-in `generates_token_for`, and React sends it in the `Authorization: Bearer <token>` header (the token expires in 2 weeks and becomes invalid when the password changes). The token and user data are saved in localStorage, so you stay logged in after reloading. When the API returns 401 (for example, when the token has expired), the app logs you out automatically and shows the login form.

### 2. All API calls in one place

All communication with the API is in `src/api.ts`. The common steps — adding the token, checking `res.ok`, and converting to JSON — are in one function called `authFetch`, so none of them can be forgotten. The response data has TypeScript types, so typos are caught in the editor.

### 3. When the AI correction fails

Even if the AI correction fails, the diary is saved. In that case, the API returns `correction_failed: true`, and the app shows that the diary was saved but the correction failed.

During development, the Gemini model was so busy that requests waited more than 30 seconds and then failed. I compared the response times of several models, switched to a lightweight model that responds in about 1 second, and added a time limit (30 seconds).

### 4. API tests

The APIs used by React (login, diary, phrases, and reviews) have RSpec request specs on the Rails side, which check the 401, 422, 404, and success cases. GitHub Actions runs RuboCop and RSpec on every pull request.

## Running locally

You need Node.js. Start [final_project](https://github.com/nakatanisae/final_project) at `http://localhost:3000` as the API first.

```bash
git clone https://github.com/nakatanisae/english-diary-frontend.git
cd english-diary-frontend
npm install
echo "VITE_API_URL=http://localhost:3000" > .env.local
npm run dev
```

Open http://localhost:5173. By default, the Rails API allows requests (CORS) only from port 5173, so use this port.

## Future plans

- **Improve the design**: I focused on features first, so there is almost no styling yet
- **Move the remaining features from the Rails version**: the review calendar, and lists of phrases and diaries
- **Replace the backend with Node.js**
- **Reconsider where the token is stored**: localStorage can be read by JavaScript, so the token could be stolen if there is an XSS vulnerability. I will consider using an HttpOnly cookie
