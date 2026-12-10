import { useMemo, useState } from "react";
import { FirebaseError } from "firebase/app";
import { useNavigate } from "react-router-dom";
import signup_image from "../../../assets/images/signup_image.webp";
import { Icon } from "../../../components/ui/Icon/Icon";
import Button from "../../../components/ui/Button";
import Dialog from "../../../components/ui/Dialog";
import AuthLayout from "../../../features/auth/components/AuthLayout";
import { ensureUserProfile } from "../../../features/auth/services/userServices";
import {
  configureAuthPersistence,
  signInWithGoogle,
  signUpWithEmail,
} from "../../../services/firebase/auth";
import { cn } from "../../../lib/cn";

function getSignupErrorMessage(error: unknown) {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case "auth/email-already-in-use":
        return "An account with this email already exists.";
      case "auth/invalid-email":
        return "Please enter a valid email address.";
      case "auth/weak-password":
        return "The password does not meet the required security policy.";
      case "auth/popup-closed-by-user":
        return "The Google sign-in window was closed before completion.";
      case "auth/popup-blocked":
        return "Your browser blocked the Google sign-in window. Please allow popups and try again.";
      default:
        return "Unable to create your account. Please try again.";
    }
  }

  return "Unable to create your account. Please try again.";
}

function getPasswordScore(password: string) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return Math.min(score, 5);
}

function getPasswordLabel(score: number) {
  switch (score) {
    case 0:
      return "Enter a password";
    case 1:
      return "Very weak";
    case 2:
      return "Needs improvement";
    case 3:
      return "Good";
    case 4:
      return "Strong";
    default:
      return "Excellent";
  }
}

function SignUp() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [policyModal, setPolicyModal] = useState<"terms" | "privacy" | null>(
    null,
  );
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const [emailTouched, setEmailTouched] = useState(false);
  const [confirmPasswordTouched, setConfirmPasswordTouched] = useState(false);

  const passwordScore = useMemo(() => getPasswordScore(password), [password]);
  const passwordLabel = getPasswordLabel(passwordScore);

  const emailIsValid =
    email.trim().length === 0 ||
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const showEmailError =
    emailTouched && email.trim().length > 0 && !emailIsValid;

  const showPasswordMismatch =
    confirmPasswordTouched &&
    confirmPassword.length > 0 &&
    password !== confirmPassword;

  const canSubmit =
    name.trim().length > 0 &&
    email.trim().length > 0 &&
    emailIsValid &&
    password.length >= 8 &&
    passwordScore >= 3 &&
    password === confirmPassword &&
    acceptedTerms;

  async function handleEmailSignup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setEmailTouched(true);
    setConfirmPasswordTouched(true);

    if (!canSubmit) {
      if (!name.trim()) {
        setError("Please enter your full name.");
      } else if (!email.trim() || !emailIsValid) {
        setError("Please enter a valid email address.");
      } else if (passwordScore < 3) {
        setError("Please create a stronger password (at least 8 characters with mixed case, numbers, or symbols).");
      } else if (password !== confirmPassword) {
        setError("Passwords do not match.");
      } else if (!acceptedTerms) {
        setError("Please agree to the Terms of Service and Privacy Policy.");
      }
      return;
    }

    setSubmitting(true);
    try {
      await configureAuthPersistence(true);
      const credential = await signUpWithEmail(email.trim(), password);
      await ensureUserProfile(credential.user, { name: name.trim() });
      navigate("/dashboard", { replace: true });
    } catch (signupError) {
      setError(getSignupErrorMessage(signupError));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSignup() {
    setError("");
    setGoogleSubmitting(true);

    try {
      await configureAuthPersistence(true);
      const credential = await signInWithGoogle();
      await ensureUserProfile(credential.user);
      navigate("/dashboard", { replace: true });
    } catch (googleError) {
      setError(getSignupErrorMessage(googleError));
    } finally {
      setGoogleSubmitting(false);
    }
  }

  return (
    <AuthLayout
      image={signup_image}
      imageAlt="Warm editorial desk with books, flowers, coffee, and writing materials"
      quotePrefix="A better tomorrow begins with"
      quoteEmphasis="someone who writes today."
      quoteAuthor="Marcus Ellison"
      quoteRole="Author & Educator"
      pillars={["Write freely", "Grow your ideas", "Share with the world"]}
      topbarEyebrow="Join Folio"
      title="Create your account"
      description="Build your editorial workspace and turn ideas into published work."
    >
      <Button
        variant="primary"
        size="lg"
        onClick={handleGoogleSignup}
        disabled={googleSubmitting || submitting}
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
            ? "Connecting to Google..."
            : "Continue with Google Workspace"}
        </span>
      </Button>

      <div className="my-4 flex items-center gap-3">
        <span className="h-px flex-1 bg-[var(--color-outline-variant)]" />
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--color-on-surface-variant)]">
          or continue with email
        </span>
        <span className="h-px flex-1 bg-[var(--color-outline-variant)]" />
      </div>

      <form onSubmit={handleEmailSignup} className="space-y-3" noValidate>
        <div>
          <label
            htmlFor="signup-name"
            className="mb-1 block font-body text-[11px] font-bold text-[var(--color-on-surface)]"
          >
            Full name
          </label>
          <div className="relative">
            <Icon
              name="user"
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-on-surface-variant)]"
            />
            <input
              id="signup-name"
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Alex Rivers"
              required
              aria-invalid={submitAttempted && !name.trim()}
              className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-background)] pl-10 pr-3 font-body text-[13px] text-[var(--color-on-surface)] outline-none placeholder:text-[var(--color-on-surface-variant)]/70 focus:border-[var(--color-primary)]"
            />
          </div>
          {submitAttempted && !name.trim() && (
            <p className="mt-1 font-body text-[10px] text-[var(--color-error)]">
              Enter your full name.
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="signup-email"
            className="mb-1 block font-body text-[11px] font-bold text-[var(--color-on-surface)]"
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
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              onBlur={() => setEmailTouched(true)}
              placeholder="you@yourdomain.com"
              required
              aria-invalid={showEmailError}
              className={cn(
                "h-10 w-full rounded-[var(--radius-sm)] border bg-[var(--color-background)] pl-10 pr-3 font-body text-[13px] text-[var(--color-on-surface)] outline-none placeholder:text-[var(--color-on-surface-variant)]/70 focus:border-[var(--color-primary)]",
                showEmailError
                  ? "border-[var(--color-error)]"
                  : "border-[var(--color-outline-variant)]",
              )}
            />
          </div>
          {showEmailError && (
            <p className="mt-1 font-body text-[10px] text-[var(--color-error)]">
              Enter a valid email address.
            </p>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="min-w-0">
            <label
              htmlFor="signup-password"
              className="mb-1 block font-body text-[11px] font-bold text-[var(--color-on-surface)]"
            >
              Password
            </label>
            <div className="relative">
              <Icon
                name="lock"
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-on-surface-variant)]"
              />
              <input
                id="signup-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Create password"
                minLength={8}
                required
                className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-background)] pl-9 pr-11 font-body text-[13px] text-[var(--color-on-surface)] outline-none placeholder:text-[var(--color-on-surface-variant)]/70 focus:border-[var(--color-primary)]"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-on-surface-variant)] hover:text-[var(--color-primary)]"
              >
                <Icon name={showPassword ? "eye-off" : "eye"} size={15} />
              </button>
            </div>
          </div>

          <div className="min-w-0">
            <label
              htmlFor="signup-confirm-password"
              className="mb-1 block font-body text-[11px] font-bold text-[var(--color-on-surface)]"
            >
              Confirm password
            </label>
            <div className="relative">
              <Icon
                name="lock"
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-on-surface-variant)]"
              />
              <input
                id="signup-confirm-password"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                onBlur={() => setConfirmPasswordTouched(true)}
                placeholder="Confirm"
                required
                aria-invalid={showPasswordMismatch}
                className={cn(
                  "h-10 w-full rounded-[var(--radius-sm)] border bg-[var(--color-background)] pl-9 pr-11 font-body text-[13px] text-[var(--color-on-surface)] outline-none placeholder:text-[var(--color-on-surface-variant)]/70 focus:border-[var(--color-primary)]",
                  showPasswordMismatch
                    ? "border-[var(--color-error)]"
                    : "border-[var(--color-outline-variant)]",
                )}
              />
              <button
                type="button"
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                onClick={() => setShowConfirmPassword((value) => !value)}
                className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-on-surface-variant)] hover:text-[var(--color-primary)]"
              >
                <Icon
                  name={showConfirmPassword ? "eye-off" : "eye"}
                  size={15}
                />
              </button>
            </div>
            {showPasswordMismatch && (
              <p className="mt-1 font-body text-[10px] text-[var(--color-error)]">
                Passwords do not match.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] px-3 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--color-on-surface-variant)]">
            <span>Password strength</span>
            <strong className="text-[var(--color-primary)]">
              {passwordLabel}
            </strong>
          </div>
          <div className="mt-2 grid grid-cols-5 gap-1.5">
            {[1, 2, 3, 4, 5].map((level) => (
              <span
                key={level}
                className={cn(
                  "h-1 rounded-full transition-colors",
                  level <= passwordScore
                    ? "bg-[var(--color-primary)]"
                    : "bg-[var(--color-outline-variant)]",
                )}
              />
            ))}
          </div>
          <p className="mt-1.5 font-body text-[10px] text-[var(--color-on-surface-variant)]">
            Use 8+ characters with upper, lower, number, and symbol.
          </p>
        </div>

        <div className="flex items-start gap-2 py-1 font-body text-[11px] leading-snug text-[var(--color-on-surface-variant)]">
          <input
            id="signup-terms"
            type="checkbox"
            checked={acceptedTerms}
            onChange={(event) => setAcceptedTerms(event.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded accent-[var(--color-primary)]"
          />
          <label htmlFor="signup-terms" className="cursor-pointer">
            I agree to the{" "}
            <button
              type="button"
              onClick={() => setPolicyModal("terms")}
              className="font-medium text-[var(--color-primary)] underline underline-offset-2 hover:text-[var(--color-primary-container)]"
            >
              Terms of Service
            </button>{" "}
            and{" "}
            <button
              type="button"
              onClick={() => setPolicyModal("privacy")}
              className="font-medium text-[var(--color-primary)] underline underline-offset-2 hover:text-[var(--color-primary-container)]"
            >
              Privacy Policy
            </button>
            .
          </label>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-[var(--radius-sm)] border border-[color-mix(in_srgb,var(--color-error)_30%,transparent)] bg-[color-mix(in_srgb,var(--color-error)_8%,transparent)] px-3 py-2 font-body text-[11px] text-[var(--color-error)]"
          >
            {error}
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={submitting}
          disabled={submitting || googleSubmitting}
          onClick={() => setSubmitAttempted(true)}
          className="w-full"
        >
          <span>{submitting ? "Creating account..." : "Create account"}</span>
          {!submitting && <Icon name="arrow-right" size={16} />}
        </Button>
      </form>

      <Dialog
        open={policyModal !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setPolicyModal(null);
        }}
        title={
          policyModal === "terms" ? "Terms of Service" : "Privacy Policy"
        }
        description={
          policyModal === "terms"
            ? "Publishing guidelines for Folio authors."
            : "How Folio handles your account and story data."
        }
        contentClassName="max-w-[480px]"
      >
        <div className="space-y-3 overflow-y-auto px-4 py-4 font-body text-[13px] leading-6 text-[var(--color-on-surface-variant)] sm:px-6">
          {policyModal === "terms" ? (
            <>
              <p>
                You retain full ownership of all essays, images, and drafts you
                author on Folio. Publishing a story makes its title, body, and
                attributed author name visible on the public Journal.
              </p>
              <p>
                Please publish only original or properly licensed writing and
                media assets.
              </p>
            </>
          ) : (
            <>
              <p>
                Folio stores your account profile, uploaded images, and stories
                solely to operate your publishing workspace and display
                published stories cleanly.
              </p>
              <p>
                Draft and review posts remain private to authorized workspace
                members, and deleting a story cleans up unused cover uploads.
              </p>
            </>
          )}
        </div>
      </Dialog>

      <p className="mt-4 text-center font-body text-[12px] text-[var(--color-on-surface-variant)]">
        Already have an account?{" "}
        <button
          type="button"
          onClick={() => navigate("/login")}
          className="inline-flex min-h-[36px] items-center py-1 font-semibold text-[var(--color-primary)] underline underline-offset-2 hover:text-[var(--color-primary-container)]"
        >
          Sign in
        </button>
      </p>
    </AuthLayout>
  );
}

export default SignUp;
