"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Checkbox, Input } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Feedback";
import { useToast } from "@/components/ui/Feedback";
import { routes } from "@/config/routes";
import { ProviderButtons } from "@/features/auth/ProviderButtons";
import {
  requestPasswordReset,
  resetPassword,
  signIn,
  signUp,
  verifyCode,
} from "@/services/authService";

function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return { busy, setBusy, error, setError };
}

export function SignInForm() {
  const router = useRouter();
  const { push } = useToast();
  const { busy, setBusy, error, setError } = useSubmit();
  const [email, setEmail] = useState("meera.raghavan@anvayaretail.in");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.includes("@")) {
      setError("Enter a valid email address so we know which workspace to open.");
      return;
    }
    setError(null);
    setBusy(true);
    await signIn(email, password);
    setBusy(false);
    push({ tone: "success", title: "Demo session started", detail: "Opening the Command Centre." });
    router.push(routes.commandCentre);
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
        onChange={(event) => setEmail(event.target.value)}
        error={error ?? undefined}
      />
      <div className="relative">
        <Input
          label="Password"
          type={show ? "text" : "password"}
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          hint="No password is required in this demo build."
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
  const { busy, setBusy, error, setError } = useSubmit();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accepted, setAccepted] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return setError("Tell us what to call you.");
    if (!email.includes("@")) return setError("Enter a valid email address.");
    if (password.length < 8) return setError("Use at least 8 characters for the password.");
    if (!accepted) return setError("Please acknowledge the demonstration notice to continue.");
    setError(null);
    setBusy(true);
    await signUp(email, name);
    setBusy(false);
    router.push(routes.verify);
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <ProviderButtons />
      <Input label="Full name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} />
      <Input label="Work email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <Input
        label="Password"
        type="password"
        autoComplete="new-password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        hint="Minimum 8 characters. Nothing is transmitted or stored in this build."
      />
      <Checkbox
        label="I understand this is a demonstration build"
        description="No account is created, no credentials are stored, and all data shown is fictional."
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
  const { busy, setBusy, error, setError } = useSubmit();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.includes("@")) return setError("Enter the email address on the account.");
    setError(null);
    setBusy(true);
    await requestPasswordReset(email);
    setBusy(false);
    setSent(true);
  };

  if (sent) {
    return (
      <div className="space-y-4">
        <Notice tone="success" title="Reset requested">
          In a live deployment a reset link would now be sent to {email}. Nothing was sent in this
          demonstration build.
        </Notice>
        <Link href={routes.resetPassword}>
          <Button variant="secondary" fullWidth>
            Continue to the reset screen
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <Input
        label="Work email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={error ?? undefined}
      />
      <Button type="submit" size="lg" fullWidth loading={busy}>
        Send reset link
      </Button>
    </form>
  );
}

export function VerifyForm() {
  const router = useRouter();
  const { busy, setBusy, error, setError } = useSubmit();
  const [code, setCode] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    const result = await verifyCode(code);
    setBusy(false);
    if (!result.ok) {
      setError("Enter the six-digit code. Any six digits will do in this demonstration build.");
      return;
    }
    setError(null);
    router.push(routes.onboarding);
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <Input
        label="Six-digit code"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={7}
        placeholder="000000"
        value={code}
        onChange={(event) => setCode(event.target.value)}
        error={error ?? undefined}
        hint="No code was sent. Enter any six digits to continue."
        className="tabular text-center text-lg tracking-[0.4em]"
      />
      <Button type="submit" size="lg" fullWidth loading={busy}>
        Verify and continue
      </Button>
    </form>
  );
}

export function ResetPasswordForm() {
  const router = useRouter();
  const { push } = useToast();
  const { busy, setBusy, error, setError } = useSubmit();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password.length < 8) return setError("Use at least 8 characters.");
    if (password !== confirm) return setError("The two passwords do not match.");
    setError(null);
    setBusy(true);
    await resetPassword("demo-token", password);
    setBusy(false);
    push({ tone: "success", title: "Password reset simulated", detail: "Nothing was stored." });
    router.push(routes.signIn);
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <Input
        label="New password"
        type="password"
        autoComplete="new-password"
        required
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <Input
        label="Confirm new password"
        type="password"
        autoComplete="new-password"
        required
        value={confirm}
        onChange={(event) => setConfirm(event.target.value)}
        error={error ?? undefined}
      />
      <Button type="submit" size="lg" fullWidth loading={busy}>
        Reset password
      </Button>
    </form>
  );
}
