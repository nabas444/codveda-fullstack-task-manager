import { useState } from "react";
import { api } from "../api/client";

export default function AuthPage({ onAuthenticated }) {
  const [mode, setMode] = useState("signin");
  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  function change(event) {
    setValues((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
    setError("");
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setValues({ name: "", email: "", password: "", confirmPassword: "" });
    setError("");
  }

  async function submit(event) {
    event.preventDefault();
    if (mode === "signup" && values.password !== values.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const user =
        mode === "signup"
          ? await api.register(values)
          : await api.login(values);
      onAuthenticated(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-mark">CT</div>
        <p className="auth-eyebrow">CODVEDA WORKSPACE</p>
        <h1>{mode === "signup" ? "Create your workspace" : "Welcome back"}</h1>
        <p className="auth-subtitle">
          {mode === "signup"
            ? "Organize projects with your team."
            : "Sign in to continue managing your work."}
        </p>
        <form className="task-form" onSubmit={submit}>
          {mode === "signup" && (
            <label className="field">
              <span>Name</span>
              <input
                name="name"
                value={values.name}
                onChange={change}
                autoComplete="name"
                autoFocus
                required
              />
            </label>
          )}
          <label className="field">
            <span>Email</span>
            <input
              name="email"
              type="email"
              value={values.email}
              onChange={change}
              autoComplete="email"
              autoFocus={mode === "signin"}
              required
            />
          </label>
          <label className="field">
            <span>Password</span>
            <div className="password-field">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                value={values.password}
                onChange={change}
                autoComplete={
                  mode === "signup" ? "new-password" : "current-password"
                }
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "◉" : "◌"}
              </button>
            </div>
          </label>
          {mode === "signup" && (
            <label className="field">
              <span>Confirm Password</span>
              <div className="password-field">
                <input
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={values.confirmPassword}
                  onChange={change}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirmPassword((value) => !value)}
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirmed password"
                      : "Show confirmed password"
                  }
                  title={
                    showConfirmPassword
                      ? "Hide confirmed password"
                      : "Show confirmed password"
                  }
                >
                  {showConfirmPassword ? "◉" : "◌"}
                </button>
              </div>
            </label>
          )}
          {error && <p className="form-error">{error}</p>}
          <button
            className="btn btn--primary auth-submit"
            type="submit"
            disabled={submitting}
          >
            {submitting
              ? "Please wait..."
              : mode === "signup"
                ? "Create account"
                : "Sign in"}
          </button>
        </form>
        <p className="auth-switch">
          {mode === "signup"
            ? "Already have an account?"
            : "Don't have an account?"}{" "}
          <button
            type="button"
            onClick={() => switchMode(mode === "signup" ? "signin" : "signup")}
          >
            {mode === "signup" ? "Sign in" : "Create an account"}
          </button>
        </p>
      </section>
    </main>
  );
}
