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

  // Show the login form when the user is not logged in
  if (!token || !user) {
    return <LoginForm onLogin={handleLogin} />;
  }

  // Show the user's name and a logout button when logged in
  return (
    <div>
      <p>Logged in as {user.name}</p>
      <button type="button" onClick={handleLogout}>
        Log out
      </button>
      <DiaryForm token={token} onUnauthorized={handleLogout} />
      <ReviewList token={token} onUnauthorized={handleLogout} />
    </div>
  );
}

export default App;
