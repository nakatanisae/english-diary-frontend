import { useCallback, useState } from "react";
import { LoginForm } from "./components/LoginForm";
import { DiaryForm } from "./components/DiaryForm";
import { ReviewList } from "./components/ReviewList";
import type { User } from "./api";

function App() {
  // Read the initial values from localStorage so the user stays logged in after a reload
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("token")
  );
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("user");
    return saved ? (JSON.parse(saved) as User) : null;
  });

  // Called by LoginForm when the login succeeds
  function handleLogin(newToken: string, newUser: User) {
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }

  // Token-based auth: logging out only needs to remove the token on the React side.
  // useCallback keeps the same function between renders,
  // so ReviewList's useEffect does not run again without reason
  const handleLogout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }, []);

  const loggedIn = token !== null && user !== null;

  // The layout (header, main, footer) follows the Rails version
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-800">
      <header className="bg-white border-b border-gray-200 fixed top-0 w-full z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <span className="text-xl font-bold text-gray-900 tracking-wide shrink-0">English Diary</span>

          {/* Show the user's name and a logout button when logged in */}
          {loggedIn && (
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline text-sm text-gray-600">Logged in as {user.name}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="text-sm bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium px-4 py-2 rounded-lg transition shadow-sm cursor-pointer"
              >
                Log out
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-grow max-w-7xl w-full mx-auto mt-16 md:mt-20 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {loggedIn ? (
          <div className="space-y-8">
            <DiaryForm token={token} onUnauthorized={handleLogout} />
            <ReviewList token={token} onUnauthorized={handleLogout} />
          </div>
        ) : (
          // Show the login form when the user is not logged in
          <LoginForm onLogin={handleLogin} />
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-500">
          &copy; 2026 English Diary. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

export default App;
