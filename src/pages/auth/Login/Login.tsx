import React, { useRef, useState } from "react";
import { FirebaseError } from "firebase/app";
import { useLocation, useNavigate } from "react-router-dom";
import Icon from "../../../components/ui/Icon/Icon";
import Button from "../../../components/ui/Button";
import AuthLayout from "../../../features/auth/components/AuthLayout";
import {
  configureAuthPersistence,
  sendPasswordReset,
  signInWithEmail,
  signInWithGoogle,
} from "../../../services/firebase/auth";
import login_image from "../../../assets/images/login_image.webp";

function getLoginErrorMessage(error: unknown) {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return "The email or password is incorrect.";
      case "auth/invalid-email":
        return "Please enter a valid email address.";
      case "auth/too-many-requests":
        return "Too many attempts. Please wait a moment and try again.";
      case "auth/popup-closed-by-user":
        return "The Google sign-in window was closed before completion.";
      case "auth/popup-blocked":
        return "Your browser blocked the Google sign-in window. Please allow popups and try again.";
      case "auth/user-disabled":
        return "This account has been disabled.";
      default:
        return "Unable to sign you in. Please try again.";
    }
  }

  return "Unable to sign you in. Please try again.";
}

function getRedirectTarget(state: unknown): string {
  const from = (
    state as { from?: { pathname?: string; search?: string; hash?: string } } | null
  )?.from;

  if (
    from &&
    typeof from.pathname === "string" &&
    from.pathname.startsWith("/") &&
    !from.pathname.startsWith("//")
  ) {
    return `${from.pathname}${from.search ?? ""}${from.hash ?? ""}`;
  }

  return "/dashboard";
}

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const redirectTarget = getRedirectTarget(location.state);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [emailInvalid, setEmailInvalid] = useState(false);
  const [success, setSuccess] = useState("");

  const [resetSending, setResetSending] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);

  const isBusy = submitting || googleSubmitting;

  async function handleEmailLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setEmailInvalid(false);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setEmailInvalid(true);
      setError("Please enter your email address.");
      emailInputRef.current?.focus();
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setSubmitting(true);

    try {
      await configureAuthPersistence(rememberMe);
      await signInWithEmail(trimmedEmail, password);
      navigate(redirectTarget, { replace: true });
    } catch (loginError) {
      setError(getLoginErrorMessage(loginError));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleLogin() {
    setError("");
    setSuccess("");
    setEmailInvalid(false);
    setGoogleSubmitting(true);

    try {
      await configureAuthPersistence(rememberMe);
      await signInWithGoogle();
      navigate(redirectTarget, { replace: true });
    } catch (loginError) {
      setError(getLoginErrorMessage(loginError));
    } finally {
      setGoogleSubmitting(false);
    }
  }

  async function handlePasswordReset() {
    setError("");
    setSuccess("");
    setEmailInvalid(false);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setEmailInvalid(true);
      setError("Enter your email address first, then try again.");
      emailInputRef.current?.focus();
      return;
    }

    setResetSending(true);
    try {
      await sendPasswordReset(trimmedEmail);
      setSuccess(
        "If an account exists for that email, a password-reset link has been sent.",
      );
    } catch (resetError) {
      setError(getLoginErrorMessage(resetError));
    } finally {
      setResetSending(false);
    }
  }

  return (
    <AuthLayout
      image={login_image}
      imageAlt="Warm editorial desk with books, manuscripts, plants, and writing tools"
      quotePrefix="Good publishing gives every idea a"
      quoteEmphasis="longer tomorrow."
      quoteAuthor="Clara Whitmore"
      quoteRole="Editor-in-Chief, The Northern Chronicle"
      pillars={["Curate ideas", "Craft narratives", "Build what lasts"]}
      topbarEyebrow="Member access"
      title="Welcome back"
      description="Sign in to return to your editorial workspace."
    >
      <Button
        variant="primary"
        size="lg"
        onClick={handleGoogleLogin}
        disabled={isBusy}
        className="w-full px-4 text-center whitespace-normal sm:px-5"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M21.35 12.2c0-.72-.06-1.42-.18-2.08H12v3.94h5.24a4.48 4.48 0 0 1-1.95 2.94v2.44h3.15c1.84-1.7 2.91-4.2 2.91-7.24Z"
          />
          <path
            fill="currentColor"
            fillOpacity="0.88"
            d="M12 21.5c2.63 0 4.84-.87 6.45-2.36l-3.15-2.44c-.87.58-1.98.93-3.3.93-2.53 0-4.67-1.71-5.44-4.01H3.3v2.51A9.74 9.74 0 0 0 12 21.5Z"
          />
          <path
            fill="currentColor"
            fillOpacity="0.76"
            d="M6.56 13.62A5.85 5.85 0 0 1 6.25 12c0-.56.1-1.1.31-1.62V7.87H3.3A9.5 9.5 0 0 0 2.5 12c0 1.53.37 2.97.8 4.13l3.26-2.51Z"
          />
          <path
            fill="currentColor"
            fillOpacity="0.92"
            d="M12 6.37c1.44 0 2.73.49 3.74 1.44l2.8-2.8C16.84 3.47 14.63 2.5 12 2.5a9.74 9.74 0 0 0-8.7 5.37l3.26 2.51c.77-2.3 2.91-4.01 5.44-4.01Z"
          />
        </svg>
        <span>
          {googleSubmitting
            ? "Signing in with Google..."
            : "Continue with Google Workspace"}
        </span>
      </Button>

      <div className="my-4 flex items-center gap-3">
        <span className="h-px flex-1 bg-[var(--color-outline-variant)]" />
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--color-on-surface-variant)]">
          or use email
        </span>
        <span className="h-px flex-1 bg-[var(--color-outline-variant)]" />
      </div>

      <form onSubmit={handleEmailLogin} noValidate className="space-y-3.5">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block font-body text-[11px] font-bold text-[var(--color-on-surface)]"
          >
            Email
          </label>
          <div className="relative">
            <Icon
              name="mail"
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-on-surface-variant)]"
            />
            <input
              ref={emailInputRef}
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (emailInvalid) setEmailInvalid(false);
              }}
              placeholder="editorial@folio.org"
              required
              aria-invalid={emailInvalid}
              className={`h-11 w-full rounded-[var(--radius-sm)] border bg-[var(--color-background)] pl-10 pr-3 font-body text-[13px] text-[var(--color-on-surface)] outline-none transition-[border-color,box-shadow] placeholder:text-[var(--color-on-surface-variant)]/70 focus:border-[var(--color-primary)] ${
                emailInvalid
                  ? "border-[var(--color-error)]"
                  : "border-[var(--color-outline-variant)]"
              }`}
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <label
              htmlFor="login-password"
              className="font-body text-[11px] font-bold text-[var(--color-on-surface)]"
            >
              Password
            </label>
            <button
              type="button"
              onClick={handlePasswordReset}
              disabled={resetSending}
              className="inline-flex min-h-[36px] items-center py-1 -my-1 font-body text-[11px] font-medium text-[var(--color-primary)] hover:underline disabled:opacity-60"
            >
              {resetSending ? "Sending..." : "Forgot password?"}
            </button>
          </div>

          <div className="relative">
            <Icon
              name="lock"
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-on-surface-variant)]"
            />
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              required
              className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-background)] pl-10 pr-11 font-body text-[13px] text-[var(--color-on-surface)] outline-none transition-[border-color,box-shadow] placeholder:text-[var(--color-on-surface-variant)]/70 focus:border-[var(--color-primary)]"
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-on-surface-variant)] hover:text-[var(--color-primary)]"
            >
              <Icon name={showPassword ? "eye-off" : "eye"} size={16} />
            </button>
          </div>
        </div>

        <label className="flex min-h-[36px] cursor-pointer items-center gap-2 py-1 font-body text-[11px] text-[var(--color-on-surface-variant)]">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(event) => setRememberMe(event.target.checked)}
            className="h-4 w-4 rounded accent-[var(--color-primary)]"
          />
          <span>Keep me signed in on this device</span>
        </label>

        {error && (
          <div
            role="alert"
            className="rounded-[var(--radius-sm)] border border-[color-mix(in_srgb,var(--color-error)_30%,transparent)] bg-[color-mix(in_srgb,var(--color-error)_8%,transparent)] px-3 py-2 font-body text-[11px] text-[var(--color-error)]"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="rounded-[var(--radius-sm)] border border-[color-mix(in_srgb,var(--color-success)_30%,transparent)] bg-[color-mix(in_srgb,var(--color-success)_8%,transparent)] px-3 py-2 font-body text-[11px] text-[var(--color-success)]"
          >
            {success}
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={submitting}
          disabled={isBusy}
          className="w-full"
        >
          <span>{submitting ? "Signing in..." : "Sign in"}</span>
          {!submitting && <Icon name="arrow-right" size={16} />}
        </Button>
      </form>

      <p className="mt-5 text-center font-body text-[12px] text-[var(--color-on-surface-variant)]">
        New to Folio?{" "}
        <button
          type="button"
          onClick={() => navigate("/signup")}
          className="inline-flex min-h-[36px] items-center py-1 font-semibold text-[var(--color-primary)] underline underline-offset-2 hover:text-[var(--color-primary-container)]"
        >
          Create an account
        </button>
      </p>
    </AuthLayout>
  );
}

export default Login;
