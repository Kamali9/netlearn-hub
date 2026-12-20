
import { useState } from "react";
import { Search, Bell, UserCircle, LogOut, X } from "lucide-react";
import { useAdmin } from "../../context/useAdmin";

const Header = ({
  title = "NetLearn Hub",
  description = "Welcome to your networking learning space",
  showSearch = true,
}) => {
  const { isAdmin, login, logout } = useAdmin();

  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [tokenInput, setTokenInput] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (event) => {
    event.preventDefault();
    setIsBusy(true);
    setError("");

    try {
      await login(tokenInput);
      setTokenInput("");
      setIsLoginOpen(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Admin authentication failed."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleLogout = () => {
    logout();
    setTokenInput("");
  };

  return (
    <>
      <header className="flex h-20 items-center justify-between border-b border-border bg-card-bg px-8">
        <div>
          <h1 className="text-xl font-semibold text-heading">{title}</h1>
          {description && (
            <p className="mt-1 text-sm text-body">{description}</p>
          )}
        </div>

        <div className="flex items-center gap-5">
          {showSearch && (
            <div className="flex items-center gap-2 rounded-lg border border-border px-3 py-2">
              <Search size={18} className="text-muted" />
              <input
                type="text"
                placeholder="Search topics..."
                className="w-48 bg-transparent text-sm text-heading outline-none placeholder:text-muted"
              />
            </div>
          )}

          <button
            type="button"
            className="text-body hover:text-primary"
            aria-label="Notifications"
          >
            <Bell size={20} />
          </button>

          {isAdmin ? (
            <button
              type="button"
              onClick={handleLogout}
              title="Logout admin"
              className="flex cursor-pointer items-center gap-2 text-primary hover:text-primary-dark"
            >
              <UserCircle size={26} />
              <span className="text-sm font-medium">Admin</span>
              <LogOut size={17} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setError("");
                setIsLoginOpen(true);
              }}
              title="Admin login"
              aria-label="Admin login"
              className="cursor-pointer text-primary hover:text-primary-dark"
            >
              <UserCircle size={28} />
            </button>
          )}
        </div>
      </header>

      {isLoginOpen && (
        <div
          className="fixed inset-0 z-[10001] flex items-center justify-center bg-slate-900/60 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsLoginOpen(false);
            }
          }}
        >
          <form
            onSubmit={handleLogin}
            role="dialog"
            aria-modal="true"
            aria-labelledby="header-admin-login-title"
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2
                  id="header-admin-login-title"
                  className="text-lg font-bold text-heading"
                >
                  Admin Login
                </h2>
                <p className="mt-1 text-sm text-body">
                  Enter your API admin token to manage learning content.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsLoginOpen(false)}
                aria-label="Close login"
                className="cursor-pointer rounded-lg p-1 text-muted hover:bg-app-bg"
              >
                <X size={20} />
              </button>
            </div>

            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-heading">
                API admin token
              </span>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={tokenInput}
                onChange={(event) => setTokenInput(event.target.value)}
                className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-heading outline-none focus:border-primary"
              />
            </label>

            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isBusy}
              className="w-full cursor-pointer rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {isBusy ? "Checking..." : "Login"}
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default Header;
