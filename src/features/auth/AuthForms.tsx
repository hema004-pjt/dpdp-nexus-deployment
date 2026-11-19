"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, CheckCircle2, Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Checkbox, Input } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Feedback";
import { useToast } from "@/components/ui/Feedback";
import { routes } from "@/config/routes";
import { ProviderButtons } from "@/features/auth/ProviderButtons";
import { useAuth } from "@/contexts/AuthContext";

function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return { busy, setBusy, error, setError };
}

function parseFirebaseError(err: any): string {
  const code = err?.code || "";
  switch (code) {
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password. Please verify your credentials.";
    case "auth/email-already-in-use":
      return "An account with this email address already exists. Please sign in instead.";
    case "auth/weak-password":
      return "Password should be at least 6 characters long.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/too-many-requests":
      return "Too many failed attempts. Access temporarily blocked. Please reset your password or try again later.";
    case "auth/user-disabled":
      return "This account has been disabled by an administrator.";
    case "auth/network-request-failed":
      return "Network connection error. Please verify your internet connection and retry.";
    default:
      return err?.message || "Authentication failed. Please check your credentials.";
  }
}

export function SignInForm() {
  const router = useRouter();
  const { push } = useToast();
  const { signInWithEmail } = useAuth();
  const { busy, setBusy, error, setError } = useSubmit();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.includes("@")) {
      setError("Enter a valid work email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setError(null);
    setBusy(true);

    try {
      const user = await signInWithEmail(email, password);
      push({
        tone: "success",
        title: "Signed in successfully",
        detail: `Welcome back, ${user.name}! Opening DPDP Nexus workspace.`,
      });
      router.push(routes.commandCentre);
    } catch (err: any) {
      setError(parseFirebaseError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <ProviderButtons />
      <Input
        label="Work email"
        type="email"
        autoComplete="email"
        required
        value={email}
        placeholder="name@company.com"
        onChange={(event) => setEmail(event.target.value)}
        error={error ?? undefined}
      />
      <div className="relative">
        <Input
          label="Password"
          type={show ? "text" : "password"}
          autoComplete="current-password"
          required
          value={password}
          placeholder="Enter your password"
          onChange={(event) => setPassword(event.target.value)}
        />
        <button
          type="button"
          onClick={() => setShow((value) => !value)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-2 top-[26px] grid h-9 w-9 place-items-center rounded text-ink-tertiary hover:bg-subtle"
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      <div className="flex items-center justify-between gap-3">
        <Checkbox label="Keep me signed in" checked={remember} onChange={setRemember} />
        <Link
          href={routes.forgotPassword}
          className="text-xs font-medium text-ink-secondary hover:text-ink hover:underline"
        >
          Forgot password?
        </Link>
      </div>
      <Button type="submit" size="lg" fullWidth loading={busy}>
        Sign in
      </Button>
    </form>
  );
}

export function SignUpForm() {
  const router = useRouter();
  const { push } = useToast();
  const { signUpWithEmail } = useAuth();
  const { busy, setBusy, error, setError } = useSubmit();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accepted, setAccepted] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return setError("Please enter your full name.");
    if (!email.includes("@")) return setError("Enter a valid work email address.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    if (!accepted) return setError("Please accept the terms and privacy notice to continue.");

    setError(null);
    setBusy(true);

    try {
      const user = await signUpWithEmail(email, password, name.trim());
      push({
        tone: "success",
        title: "Account created",
        detail: `Welcome to DPDP Nexus, ${user.name}! Verification email sent.`,
      });
      router.push(routes.verify);
    } catch (err: any) {
      setError(parseFirebaseError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <ProviderButtons />
      <Input
        label="Full name"
        autoComplete="name"
        required
        value={name}
        placeholder="Meera Raghavan"
        onChange={(e) => setName(e.target.value)}
      />
      <Input
        label="Work email"
        type="email"
        autoComplete="email"
        required
        value={email}
        placeholder="meera@anvayaretail.in"
        onChange={(e) => setEmail(e.target.value)}
      />
      <Input
        label="Password"
        type="password"
        autoComplete="new-password"
        required
        value={password}
        placeholder="Minimum 6 characters"
        onChange={(e) => setPassword(e.target.value)}
        hint="Use at least 6 characters with mixed letters and numbers."
      />
      <Checkbox
        label="I agree to the DPDP Nexus Terms and Privacy Policy"
        description="Your personal data is processed strictly in accordance with India's DPDP Act 2023."
        checked={accepted}
        onChange={setAccepted}
      />
      {error ? <Notice tone="critical">{error}</Notice> : null}
      <Button type="submit" size="lg" fullWidth loading={busy}>
        Create account
      </Button>
    </form>
  );
}

export function ForgotPasswordForm() {
  const { sendPasswordReset } = useAuth();
  const { busy, setBusy, error, setError } = useSubmit();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.includes("@")) return setError("Enter the registered email address.");
    setError(null);
    setBusy(true);

    try {
      await sendPasswordReset(email.trim());
      setSent(true);
    } catch (err: any) {
      setError(parseFirebaseError(err));
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div className="space-y-4">
        <Notice tone="success" title="Reset email dispatched">
          A secure password reset link has been sent to <strong>{email}</strong>. Please check your inbox and spam folder.
        </Notice>
        <Link href={routes.signIn}>
          <Button variant="secondary" fullWidth>
            Back to sign in
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <Input
        label="Registered work email"
        type="email"
        autoComplete="email"
        required
        value={email}
        placeholder="name@company.com"
        onChange={(event) => setEmail(event.target.value)}
        error={error ?? undefined}
        hint="We will send a secure link to reset your DPDP Nexus credentials."
      />
      {error ? <Notice tone="critical">{error}</Notice> : null}
      <Button type="submit" size="lg" fullWidth loading={busy}>
        Send reset link
      </Button>
    </form>
  );
}

export function VerifyForm() {
  const router = useRouter();
  const { firebaseUser, sendVerificationEmail } = useAuth();
  const { push } = useToast();
  const { busy, setBusy, error, setError } = useSubmit();
  const [resendSuccess, setResendSuccess] = useState(false);

  const handleResend = async () => {
    setError(null);
    setBusy(true);
    try {
      await sendVerificationEmail();
      setResendSuccess(true);
      push({ tone: "success", title: "Email sent", detail: "A new verification email has been dispatched." });
    } catch (err: any) {
      setError(parseFirebaseError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleContinue = async () => {
    if (firebaseUser) {
      await firebaseUser.reload();
      if (firebaseUser.emailVerified) {
        push({ tone: "success", title: "Email verified", detail: "Welcome to DPDP Nexus!" });
      }
    }
    router.push(routes.commandCentre);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-line bg-subtle p-4 text-center">
        <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-accent-soft text-accent">
          <Mail className="h-6 w-6" />
        </div>
        <p className="text-sm font-semibold text-ink">
          Verification email sent to:
        </p>
        <p className="font-mono text-xs text-ink-secondary mt-1">
          {firebaseUser?.email || "your registered email"}
        </p>
        <p className="text-xs text-ink-tertiary mt-2">
          Click the link in the email to verify your email address. You can also proceed directly to the platform.
        </p>
      </div>

      {resendSuccess ? (
        <Notice tone="success" title="Verification resent">
          A fresh verification link has been sent to your email address.
        </Notice>
      ) : null}

      {error ? <Notice tone="critical">{error}</Notice> : null}

      <Button type="button" size="lg" fullWidth onClick={handleContinue}>
        Continue to Workspace
      </Button>

      <Button
        type="button"
        variant="secondary"
        size="md"
        fullWidth
        loading={busy}
        onClick={handleResend}
      >
        Resend verification email
      </Button>
    </div>
  );
}

export function ResetPasswordForm() {
  const router = useRouter();

  return (
    <div className="space-y-4">
      <Notice tone="info" title="Password Reset via Email Link">
        For optimal security under DPDP Act safeguards, password resets must be initiated through the verified email link sent to your inbox.
      </Notice>
      <Link href={routes.forgotPassword}>
        <Button variant="secondary" fullWidth>
          Request new reset link
        </Button>
      </Link>
      <Link href={routes.signIn}>
        <Button variant="ghost" fullWidth>
          Back to sign in
        </Button>
      </Link>
    </div>
  );
}
