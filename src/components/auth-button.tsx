import { useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type AuthProvider,
  type User,
} from "firebase/auth";
import { auth, githubProvider, googleProvider } from "../firebase";

const style =
  "rounded-lg border border-white/10 px-3 py-1 text-sm text-slate-200 hover:bg-white/10";

const AuthButton = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(
    () =>
      onAuthStateChanged(auth, (current) => {
        setUser(current);
        setLoading(false);
      }),
    [],
  );

  const login = async (provider: AuthProvider) => {
    setError("");
    try {
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      console.error(err);
      setError(
        err.code === "auth/account-exists-with-different-credential"
          ? "This email already uses another sign-in method."
          : "Sign in failed. Try again.",
      );
    }
  };

  if (loading) return null;

  return (
    <div className="absolute right-4 top-3 flex items-center gap-3">
      {error && <span className="text-sm text-red-400">{error}</span>}
      {user ? (
        <>
          <span className="text-sm text-slate-400">
            {user.displayName ?? user.email}
          </span>
          <button className={style} onClick={() => signOut(auth)}>
            Sign out
          </button>
        </>
      ) : (
        <>
          <button className={style} onClick={() => login(googleProvider)}>
            Google
          </button>
          <button className={style} onClick={() => login(githubProvider)}>
            GitHub
          </button>
        </>
      )}
    </div>
  );
};

export default AuthButton;
