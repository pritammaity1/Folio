import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { updateProfile } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { toast } from "react-toastify";

import Button from "../../../components/ui/Button";
import Card, { CardHeader } from "../../../components/ui/Card";
import { Icon } from "../../../components/ui/Icon/Icon";
import PageHeader from "../../../components/ui/PageHeader";
import Skeleton from "../../../components/ui/Skeleton";
import ThemeToggle from "../../../components/ui/ThemeToggle";
import { AnimatedPillTabs } from "../../../components/motion/EditorialMotion";
import { useAuth } from "../../../features/auth/hooks/useAuth";
import { useTheme } from "../../../hooks/useTheme";
import {
  sendPasswordReset,
  signOutUser,
} from "../../../services/firebase/auth";
import { db } from "../../../services/firebase/firestore";
import { updateUserName } from "../../../services/firebase/user";
import { getInitials } from "../../../utils/format";
import { cn } from "../../../lib/cn";

type UserRole = "admin" | "editor" | "author";
type SettingsTab = "profile" | "appearance" | "security";

function formatRole(role: UserRole | null) {
  switch (role) {
    case "admin":
      return "Administrator";
    case "editor":
      return "Editor";
    case "author":
      return "Author";
    default:
      return "User";
  }
}

export default function Settings() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { resolvedTheme, setMode } = useTheme();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const activeTab: SettingsTab =
    tabParam === "appearance" || tabParam === "security" ? tabParam : "profile";

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole | null>(null);

  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  function handleTabChange(nextTab: SettingsTab) {
    setSearchParams({ tab: nextTab }, { replace: true });
  }

  useEffect(() => {
    if (authLoading) return;
    let active = true;

    async function loadProfile() {
      if (!user) {
        if (active) setLoading(false);
        return;
      }

      setDisplayName(
        user.displayName?.trim() || user.email?.split("@")[0] || "",
      );
      setEmail(user.email ?? "");
      setProfileError(null);

      try {
        const profileSnapshot = await getDoc(doc(db, "users", user.uid));
        if (!active) return;

        if (profileSnapshot.exists()) {
          const data = profileSnapshot.data();
          if (
            data.role === "admin" ||
            data.role === "editor" ||
            data.role === "author"
          ) {
            setRole(data.role);
          }
          if (typeof data.name === "string" && data.name.trim()) {
            setDisplayName(data.name.trim());
          }
          if (typeof data.email === "string" && data.email.trim()) {
            setEmail(data.email.trim());
          }
        }
      } catch (loadError) {
        console.error("Failed to load user profile.", loadError);
        const message =
          loadError instanceof Error
            ? loadError.message
            : "Unable to load your profile.";
        if (active) setProfileError(message);
        toast.error(message);
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadProfile();
    return () => {
      active = false;
    };
  }, [user, authLoading, retryCount]);

  async function handleSaveProfile() {
    if (!user) {
      toast.error("You must be signed in to update your profile.");
      return;
    }

    const trimmedName = displayName.trim();
    if (!trimmedName) {
      toast.error("Display name cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      await Promise.all([
        updateProfile(user, { displayName: trimmedName }),
        updateUserName(user, trimmedName),
      ]);

      setDisplayName(trimmedName);
      toast.success("Profile updated successfully.");
    } catch (saveError) {
      console.error("Failed to update profile.", saveError);
      toast.error(
        saveError instanceof Error
          ? saveError.message
          : "Unable to update your profile.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordReset() {
    if (!user?.email) {
      toast.error("Your account does not have a usable email address.");
      return;
    }

    setSendingReset(true);
    try {
      await sendPasswordReset(user.email);
      toast.success(
        "A password-reset link has been sent to your email address.",
      );
    } catch (resetError) {
      console.error("Failed to send password reset email.", resetError);
      toast.error(
        resetError instanceof Error
          ? resetError.message
          : "Unable to send the password-reset email.",
      );
    } finally {
      setSendingReset(false);
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOutUser();
      navigate("/login", { replace: true });
    } catch (signOutError) {
      console.error("Failed to sign out.", signOutError);
      toast.error(
        signOutError instanceof Error
          ? signOutError.message
          : "Unable to sign out.",
      );
      setSigningOut(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-4 w-full max-w-80" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const initials = getInitials(displayName || email, "F");

  return (
    <div className="max-w-4xl space-y-8">
      <PageHeader
        eyebrow="Workspace"
        title="Settings"
        description="Manage your public author identity, theme preferences, and account security."
        meta={
          <AnimatedPillTabs
            layoutId="settings-tabs"
            value={activeTab}
            onChange={handleTabChange}
            options={[
              { value: "profile", label: "Profile" },
              { value: "appearance", label: "Appearance" },
              { value: "security", label: "Security & Session" },
            ]}
          />
        }
      />

      {profileError && (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--color-error)]/30 bg-[color-mix(in_srgb,var(--color-error)_6%,var(--color-surface))] p-4 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-2.5">
            <Icon
              name="triangle-alert"
              size={16}
              className="mt-0.5 shrink-0 text-[var(--color-error)]"
            />
            <p className="font-body text-[12px] text-[var(--color-on-surface)]">
              {profileError}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setRetryCount((n) => n + 1)}
          >
            <Icon name="rotate-ccw" size={13} />
            <span>Retry</span>
          </Button>
        </div>
      )}

      {activeTab === "profile" && (
        <div role="tabpanel" aria-label="Profile settings">
          <Card>
            <CardHeader>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
                Author Identity
              </p>
              <h2 className="mt-1 font-display text-[24px] tracking-[-0.02em] text-[var(--color-on-surface)]">
                Profile details
              </h2>
            </CardHeader>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                void handleSaveProfile();
              }}
              className="space-y-6 p-4 sm:p-6"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary)] font-display text-[24px] font-semibold text-[var(--color-on-primary)]">
                    {initials}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate font-body text-[16px] font-semibold text-[var(--color-on-surface)]">
                      {displayName || "Folio user"}
                    </p>
                    <p className="mt-0.5 truncate font-body text-[12px] text-[var(--color-on-surface-variant)]">
                      {email}
                    </p>
                  </div>
                </div>

                <span className="inline-flex w-fit shrink-0 rounded-full border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--color-primary)]">
                  {formatRole(role)}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <label className="block min-w-0">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--color-on-surface-variant)]">
                    Display name
                  </span>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(event) => setDisplayName(event.target.value)}
                    maxLength={80}
                    className="mt-2 h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-background)] px-3.5 font-body text-[13px] text-[var(--color-on-surface)] outline-none focus:border-[var(--color-primary)]"
                  />
                </label>

                <div className="min-w-0">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--color-on-surface-variant)]">
                    Email address
                  </span>
                  <div className="mt-2 flex h-10 min-w-0 items-center overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] px-3.5">
                    <span className="truncate font-body text-[13px] text-[var(--color-on-surface-variant)]">
                      {email}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-4 border-t border-[var(--color-outline-variant)] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-body text-[11px] text-[var(--color-on-surface-variant)]">
                  Your display name appears on your published stories in the
                  Journal.
                </p>

                <Button type="submit" variant="primary" loading={saving}>
                  <Icon name="save" size={14} />
                  <span>{saving ? "Saving..." : "Save changes"}</span>
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {activeTab === "appearance" && (
        <div role="tabpanel" aria-label="Appearance settings">
          <Card>
            <CardHeader>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
                Reading &amp; Studio Theme
              </p>
              <h2 className="mt-1 font-display text-[24px] tracking-[-0.02em] text-[var(--color-on-surface)]">
                Appearance
              </h2>
            </CardHeader>

            <div className="space-y-6 p-4 sm:p-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="font-body text-[14px] font-semibold text-[var(--color-on-surface)]">
                    Color theme
                  </p>
                  <p className="mt-1 font-body text-[12px] text-[var(--color-on-surface-variant)]">
                    Switch between Warm Archival Paper (Light), Warm Charcoal
                    (Dark), or follow your operating system.
                  </p>
                </div>

                <ThemeToggle
                  variant="segmented"
                  className="w-full justify-between sm:w-auto sm:shrink-0"
                />
              </div>

              <div className="grid gap-4 border-t border-[var(--color-outline-variant)] pt-5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setMode("light")}
                  aria-pressed={resolvedTheme === "light"}
                  className={cn(
                    "rounded-[var(--radius-md)] border bg-[#faf7f2] p-4 text-left text-[#181614] transition-all focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2",
                    resolvedTheme === "light"
                      ? "border-[#9a4111] ring-2 ring-[#9a4111]/25"
                      : "border-[var(--color-outline-variant)] hover:border-[#9a4111]/60",
                  )}
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#9a4111]">
                    Light · Warm Paper
                  </p>
                  <p className="mt-1 font-display text-[19px]">
                    Archival print legibility
                  </p>
                  <p className="mt-1 font-body text-[11px] text-[#57524b]">
                    Soft cream paper with burnt sienna editorial accents.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setMode("dark")}
                  aria-pressed={resolvedTheme === "dark"}
                  className={cn(
                    "rounded-[var(--radius-md)] border bg-[#121110] p-4 text-left text-[#efece6] transition-all focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2",
                    resolvedTheme === "dark"
                      ? "border-[#e8986b] ring-2 ring-[#e8986b]/25"
                      : "border-[#312d28] hover:border-[#e8986b]/60",
                  )}
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#e8986b]">
                    Dark · Warm Charcoal
                  </p>
                  <p className="mt-1 font-display text-[19px]">
                    Low-glare gallery contrast
                  </p>
                  <p className="mt-1 font-body text-[11px] text-[#b3aba0]">
                    Deep espresso charcoal and warm ivory text for night writing.
                  </p>
                </button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === "security" && (
        <div role="tabpanel" aria-label="Security settings">
          <Card>
          <CardHeader>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
              Security
            </p>
            <h2 className="mt-1 font-display text-[24px] tracking-[-0.02em] text-[var(--color-on-surface)]">
              Account &amp; session
            </h2>
          </CardHeader>

          <div className="divide-y divide-[var(--color-outline-variant)]">
            <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex min-w-0 flex-1 items-start gap-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-surface-container-low)] text-[var(--color-primary)]">
                  <Icon name="lock" size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-body text-[13px] font-semibold text-[var(--color-on-surface)]">
                    Password
                  </p>
                  <p className="mt-0.5 font-body text-[12px] text-[var(--color-on-surface-variant)]">
                    Send a secure password-reset link to your email address.
                  </p>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                loading={sendingReset}
                onClick={() => void handlePasswordReset()}
                className="shrink-0 self-start sm:self-center"
              >
                {sendingReset ? "Sending..." : "Reset password"}
              </Button>
            </div>

            <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex min-w-0 flex-1 items-start gap-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-surface-container-low)] text-[var(--color-error)]">
                  <Icon name="logout" size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-body text-[13px] font-semibold text-[var(--color-on-surface)]">
                    Sign out
                  </p>
                  <p className="mt-0.5 break-words [overflow-wrap:anywhere] font-body text-[12px] text-[var(--color-on-surface-variant)]">
                    End your current Folio session on this device ({email}).
                  </p>
                </div>
              </div>

              <Button
                variant="danger"
                size="sm"
                loading={signingOut}
                onClick={() => void handleSignOut()}
                className="shrink-0 self-start sm:self-center"
              >
                {signingOut ? "Signing out..." : "Sign out"}
              </Button>
            </div>
          </div>
        </Card>
        </div>
      )}
    </div>
  );
}
