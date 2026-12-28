import React, { useEffect, useState, useRef } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import AuthSphere, { AuthError, type Provider } from "@authsphere/sdk";
import { AuthSphereProvider, useAuth } from "@authsphere/sdk/react";
import {
  LogOut,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  ArrowRight,
  BookOpen,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { Button, Input, Card, AuthLayout, ThemeToggle } from "./components/UI";
import { buildQueryPath, isSafeHttpUrl } from "./lib/url";

const DEFAULT_BASE_URL = "https://authsphere-backend.madhavsemwal9.workers.dev";
const AUTHSPHERE_BASE_URL = (
  import.meta.env.VITE_AUTHSPHERE_BASE_URL || DEFAULT_BASE_URL
).replace(/\/+$/, "");
const PUBLIC_KEY = import.meta.env.VITE_AUTHSPHERE_PUBLIC_KEY || "";
const PROJECT_ID = import.meta.env.VITE_AUTHSPHERE_PROJECT_ID || "";
const IS_CONFIGURED = Boolean(PUBLIC_KEY && PROJECT_ID);

// --- Init ---
AuthSphere.initAuth({
  publicKey: PUBLIC_KEY,
  projectId: PROJECT_ID,
  redirectUri: window.location.origin + "/callback",
  baseUrl: AUTHSPHERE_BASE_URL,
});

// --- Provider Icons (inline SVG, no external hotlinks) ---
const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.64v3h3.86c2.26-2.08 3.56-5.15 3.56-8.88Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.86-3c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.28v3.1A12 12 0 0 0 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.28a12 12 0 0 0 0 10.78l3.99-3.1Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l3.99 3.1C6.22 6.86 8.87 4.75 12 4.75Z"
    />
  </svg>
);

const GitHubIcon = () => (
  <svg
    viewBox="0 0 24 24"
    className="w-4 h-4"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.15c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.72-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.41-2.68 5.38-5.24 5.67.41.35.77 1.05.77 2.12v3.14c0 .3.2.67.8.55A10.52 10.52 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
  </svg>
);

const DiscordIcon = () => (
  <svg
    viewBox="0 0 24 24"
    className="w-4 h-4"
    fill="#5865F2"
    aria-hidden="true"
  >
    <path d="M20.32 4.37a19.8 19.8 0 0 0-4.9-1.52.07.07 0 0 0-.08.04c-.21.38-.44.87-.61 1.25a18.27 18.27 0 0 0-5.48 0 12.6 12.6 0 0 0-.62-1.25.08.08 0 0 0-.08-.04 19.7 19.7 0 0 0-4.89 1.52.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.22-1.99a.08.08 0 0 0-.04-.11 13.1 13.1 0 0 1-1.87-.89.08.08 0 0 1-.01-.13l.37-.29a.07.07 0 0 1 .08-.01c3.93 1.8 8.18 1.8 12.06 0a.07.07 0 0 1 .08.01l.37.29a.08.08 0 0 1-.01.13c-.6.35-1.22.65-1.87.89a.08.08 0 0 0-.04.11c.36.7.77 1.36 1.22 1.99a.08.08 0 0 0 .08.03 19.8 19.8 0 0 0 6-3.03.08.08 0 0 0 .03-.06c.5-5.17-.84-9.67-3.55-13.66a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.96 2.42-2.16 2.42Zm7.97 0c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42Z" />
  </svg>
);

const LinkedInIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="#0A66C2" aria-hidden="true">
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z" />
  </svg>
);

const GitLabIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="#FC6D26" aria-hidden="true">
    <path d="m23.546 10.93-1.42-4.37L19.31.86a.74.74 0 0 0-1.41 0l-2.61 8.03H8.71L6.1.86a.74.74 0 0 0-1.41 0L1.874 6.56l-1.42 4.37a1.52 1.52 0 0 0 .55 1.7L12 20.61l10.996-7.98a1.52 1.52 0 0 0 .55-1.7Z" />
  </svg>
);

const TwitchIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="#9146FF" aria-hidden="true">
    <path d="M11.57 4.71h1.72v5.15h-1.72V4.71Zm4.72 0H18v5.15h-1.71V4.71ZM6 0 1.71 4.29v15.42h5.15V24l4.28-4.29h3.43L22.29 12V0H6Zm14.57 11.14-3.43 3.43h-3.43l-3 3v-3H6.86V1.71h13.71v9.43Z" />
  </svg>
);

const BitbucketIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="#0052CC" aria-hidden="true">
    <path d="M.78 1.65A.77.77 0 0 0 0 2.55l3.28 19.6a1.05 1.05 0 0 0 1.02.85h15.56a.77.77 0 0 0 .77-.64L23.99 2.55a.77.77 0 0 0-.77-.9H.78Zm13.7 13.38H9.57l-1.32-6.9h7.56l-1.33 6.9Z" />
  </svg>
);

const MicrosoftIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
    <path fill="#F25022" d="M1 1h10.5v10.5H1z" />
    <path fill="#7FBA00" d="M12.5 1H23v10.5H12.5z" />
    <path fill="#00A4EF" d="M1 12.5h10.5V23H1z" />
    <path fill="#FFB900" d="M12.5 12.5H23V23H12.5z" />
  </svg>
);

const OAUTH_PROVIDERS: {
  id: Exclude<Provider, "local">;
  label: string;
  Icon: React.FC;
}[] = [
  { id: "google", label: "Google", Icon: GoogleIcon },
  { id: "github", label: "GitHub", Icon: GitHubIcon },
  { id: "discord", label: "Discord", Icon: DiscordIcon },
  { id: "gitlab", label: "GitLab", Icon: GitLabIcon },
  { id: "linkedin", label: "LinkedIn", Icon: LinkedInIcon },
  { id: "microsoft", label: "Microsoft", Icon: MicrosoftIcon },
  { id: "twitch", label: "Twitch", Icon: TwitchIcon },
  { id: "bitbucket", label: "Bitbucket", Icon: BitbucketIcon },
];

// --- Pages ---
const Callback = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const processed = useRef(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (processed.current) return;
    processed.current = true;

    if (params.get("error") === "email_not_verified") {
      navigate(
        buildQueryPath("/verify-otp", {
          email: params.get("email"),
          sdk_request: params.get("sdk_request"),
        }),
        { replace: true },
      );
      return;
    }

    AuthSphere.handleAuthCallback()
      .then((result) => {
        if (!result) {
          navigate("/login", { replace: true });
          return;
        }
        navigate("/dashboard", { replace: true });
      })
      .catch((err) => {
        setError(
          err instanceof Error
            ? err.message
            : "Authentication callback failed.",
        );
      });
  }, [navigate, params]);

  if (error) {
    return (
      <AuthLayout title="Authentication Failed" subtitle={error}>
        <Card className="text-center space-y-4">
          <div className="p-3 text-xs font-medium text-red-600 bg-red-50 dark:bg-red-950/30 dark:text-red-400 rounded-lg flex items-center gap-2 justify-center">
            <AlertCircle size={14} />
            {error}
          </div>
          <Button onClick={() => navigate("/login")} className="w-full">
            Back to Sign In
          </Button>
        </Card>
      </AuthLayout>
    );
  }

  return <AuthLayout title="Authenticating..." />;
};

const ConfigWarning = () =>
  !IS_CONFIGURED ? (
    <div className="p-3 mb-4 text-xs font-medium text-amber-700 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-300 rounded-lg flex items-start gap-2">
      <AlertCircle size={14} className="shrink-0 mt-0.5" />
      <span>
        Missing <code>VITE_AUTHSPHERE_PUBLIC_KEY</code> or{" "}
        <code>VITE_AUTHSPHERE_PROJECT_ID</code> in <code>.env</code>.
      </span>
    </div>
  ) : null;

const Login = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const sdkReq = params.get("sdk_request");
  const [data, setData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await AuthSphere.loginLocal(data);
      if (res?.redirect && isSafeHttpUrl(res.redirect)) {
        window.location.href = res.redirect;
        return;
      }
      if (res?.redirect) {
        setError("Blocked unsafe redirect URL from server.");
      }
    } catch (err) {
      if (err instanceof AuthError && err.code === "EMAIL_NOT_VERIFIED") {
        navigate(
          buildQueryPath("/verify-otp", {
            email: err.email || data.email,
            sdk_request: err.sdk_request || sdkReq,
          }),
        );
        return;
      }
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const startOAuth = (provider: Exclude<Provider, "local">) => {
    setError("");
    AuthSphere.redirectToLogin(provider).catch((err) => {
      setError(err instanceof Error ? err.message : "OAuth redirect failed");
    });
  };

  return (
    <AuthLayout title="Sign In" subtitle="Enter your credentials to continue">
      <Card>
        <ConfigWarning />
        <form onSubmit={submit} className="space-y-1">
          {error && (
            <div className="p-3 mb-4 text-xs font-medium text-red-600 bg-red-50 dark:bg-red-950/30 dark:text-red-400 rounded-lg flex items-center gap-2">
              <AlertCircle size={14} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <Input
            label="Email"
            type="email"
            placeholder="m@example.com"
            onChange={(e) => setData({ ...data, email: e.target.value })}
            required
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            onChange={(e) => setData({ ...data, password: e.target.value })}
            required
          />
          <Button type="submit" className="w-full mt-2" loading={loading}>
            Continue
          </Button>
        </form>

        <div className="relative my-6 text-center">
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t border-zinc-100 dark:border-zinc-800" />
          <span className="relative px-3 bg-white text-[10px] uppercase tracking-widest text-zinc-400 font-bold dark:bg-zinc-900">
            Or continue with
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2.5">
          {OAUTH_PROVIDERS.map(({ id, label, Icon }) => (
            <Button
              key={id}
              type="button"
              variant="outline"
              onClick={() => startOAuth(id)}
              className="w-full h-11"
              title={`Sign in with ${label}`}
              aria-label={`Sign in with ${label}`}
            >
              <Icon />
            </Button>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
          New here?{" "}
          <button
            type="button"
            onClick={() =>
              navigate(buildQueryPath("/signup", { sdk_request: sdkReq }))
            }
            className="text-zinc-900 dark:text-zinc-100 font-semibold hover:underline"
          >
            Create account
          </button>
        </p>
      </Card>
    </AuthLayout>
  );
};

const SignUp = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const sdkReq = params.get("sdk_request");
  const [data, setData] = useState({ email: "", password: "", username: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await AuthSphere.register({ ...data, sdk_request: sdkReq ?? undefined });
      navigate(
        buildQueryPath("/verify-otp", {
          email: data.email,
          sdk_request: sdkReq,
        }),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Register failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create Account" subtitle="Join AuthSphere Test today">
      <Card>
        <ConfigWarning />
        <form onSubmit={submit}>
          {error && (
            <div className="p-3 mb-4 text-xs font-medium text-red-600 bg-red-50 dark:bg-red-950/30 dark:text-red-400 rounded-lg flex items-center gap-2">
              <AlertCircle size={14} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <Input
            label="Username"
            onChange={(e) => setData({ ...data, username: e.target.value })}
            required
          />
          <Input
            label="Email"
            type="email"
            onChange={(e) => setData({ ...data, email: e.target.value })}
            required
          />
          <Input
            label="Password"
            type="password"
            onChange={(e) => setData({ ...data, password: e.target.value })}
            required
          />
          <Button type="submit" className="w-full mt-2" loading={loading}>
            Register
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Already have an account?{" "}
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="text-zinc-900 dark:text-zinc-100 font-semibold hover:underline"
          >
            Sign in
          </button>
        </p>
      </Card>
    </AuthLayout>
  );
};

const VerifyOTP = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const email = params.get("email");
  const sdkReq = params.get("sdk_request");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  if (!email) {
    return (
      <AuthLayout
        title="Missing Email"
        subtitle="Verification link is missing the email parameter."
      >
        <Card className="text-center">
          <Button onClick={() => navigate("/login")} className="w-full">
            Back to Sign In
          </Button>
        </Card>
      </AuthLayout>
    );
  }

  const handleInput = (idx: number, val: string) => {
    const digit = val.replace(/\D/g, "").slice(-1);
    const n = [...otp];
    n[idx] = digit;
    setOtp(n);
    if (digit && idx < 5) refs.current[idx + 1]?.focus();
  };

  const handlePaste = (
    idx: number,
    e: React.ClipboardEvent<HTMLInputElement>,
  ) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    e.preventDefault();
    const next = [...otp];
    let filled = 0;
    for (let i = 0; i < pasted.length && idx + i < 6; i++) {
      next[idx + i] = pasted[i];
      filled += 1;
    }
    setOtp(next);
    refs.current[Math.min(5, idx + filled)]?.focus();
  };

  const handleKeyDown = (
    idx: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      refs.current[idx - 1]?.focus();
    }
  };

  const handleResend = async () => {
    setError("");
    setNotice("");
    setResending(true);
    try {
      await AuthSphere.resendVerification(email, sdkReq ?? undefined);
      setNotice("A new verification code has been sent.");
      setCooldown(30);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to resend verification code",
      );
    } finally {
      setResending(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const res = await AuthSphere.verifyOTP({
        email,
        otp: otp.join(""),
        sdk_request: sdkReq ?? undefined,
      });

      // SDK already initiated a browser redirect when response.redirected was true
      if (!res) return;

      if (res.redirect) {
        if (!isSafeHttpUrl(res.redirect)) {
          setError("Blocked unsafe redirect URL from server.");
          return;
        }
        const url = new URL(res.redirect);
        if (url.origin === window.location.origin) {
          navigate(url.pathname + url.search);
          return;
        }
        window.location.href = res.redirect;
        return;
      }

      navigate("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Verify Email" subtitle={`Enter code sent to ${email}`}>
      <Card className="text-center">
        <div className="w-12 h-12 bg-zinc-50 dark:bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-6">
          <KeyRound size={20} className="text-zinc-400" />
        </div>
        <form onSubmit={submit} className="space-y-6">
          <div className="flex justify-center gap-2">
            {otp.map((d, i) => (
              <input
                key={i}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                inputMode="numeric"
                maxLength={1}
                aria-label={`OTP digit ${i + 1}`}
                value={d}
                onChange={(e) => handleInput(i, e.target.value)}
                onPaste={(e) => handlePaste(i, e)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                className="w-12 h-14 text-center text-xl font-bold border border-zinc-200 rounded-lg focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/5 outline-none transition-all dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-100 dark:focus:border-zinc-100"
              />
            ))}
          </div>
          {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
          {notice && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              {notice}
            </p>
          )}
          <Button
            type="submit"
            className="w-full"
            loading={loading}
            disabled={otp.includes("")}
          >
            Verify
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="w-full text-zinc-500"
            loading={resending}
            disabled={cooldown > 0}
            onClick={handleResend}
          >
            {cooldown > 0
              ? `Resend code in ${cooldown}s`
              : "Resend verification code"}
          </Button>
        </form>
      </Card>
    </AuthLayout>
  );
};

interface CheckResult {
  name: string;
  ok: boolean;
  detail: string;
}

const DashboardInner = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading, refreshSession, logout } =
    useAuth();
  const [checks, setChecks] = useState<CheckResult[]>([]);
  const [runningChecks, setRunningChecks] = useState(false);

  const runIntegrityChecks = async () => {
    setRunningChecks(true);
    const results: CheckResult[] = [];
    const token = AuthSphere.getToken();

    results.push({
      name: "Access token present",
      ok: Boolean(token),
      detail: token ? `Length ${token.length}` : "Missing",
    });

    results.push({
      name: "isAuthenticated()",
      ok: AuthSphere.isAuthenticated(),
      detail: AuthSphere.isAuthenticated() ? "Valid session" : "Expired/invalid",
    });

    results.push({
      name: "useAuth() React context",
      ok: Boolean(isAuthenticated && user?.email),
      detail: user?.email ? `Synced (${user.email})` : "Not loaded",
    });

    try {
      const valid = await AuthSphere.ensureAuthenticated();
      results.push({
        name: "ensureAuthenticated()",
        ok: valid,
        detail: valid ? "Session verified" : "Returned false",
      });
    } catch (err) {
      results.push({
        name: "ensureAuthenticated()",
        ok: false,
        detail: err instanceof Error ? err.message : "Failed",
      });
    }

    try {
      const res = await AuthSphere.fetchWithAuth(
        buildQueryPath(`${AUTHSPHERE_BASE_URL}/sdk/userinfo`, {
          public_key: PUBLIC_KEY,
        }),
      );
      const body = await res.json().catch(() => null);
      const matchesEmail = body?.data?.email && body.data.email === user?.email;
      results.push({
        name: "fetchWithAuth('/sdk/userinfo')",
        ok: Boolean(res.ok && matchesEmail),
        detail: `HTTP ${res.status}${matchesEmail ? ` · ${body.data.email}` : ""}`,
      });
    } catch (err) {
      results.push({
        name: "fetchWithAuth('/sdk/userinfo')",
        ok: false,
        detail: err instanceof Error ? err.message : "Request failed",
      });
    }

    try {
      await refreshSession();
      results.push({
        name: "useAuth().refreshSession()",
        ok: Boolean(AuthSphere.getToken()),
        detail: "Session state refreshed",
      });
    } catch (err) {
      results.push({
        name: "useAuth().refreshSession()",
        ok: false,
        detail: err instanceof Error ? err.message : "Failed",
      });
    }

    setChecks(results);
    setRunningChecks(false);
  };

  if (isLoading) {
    return <AuthLayout title="Verifying session..." />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  const initial = user.username?.charAt(0)?.toUpperCase() || "?";

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      <nav className="border-b border-zinc-100 dark:border-zinc-800">
        <div className="max-w-4xl mx-auto h-16 flex items-center justify-between px-6">
          <div className="flex items-center gap-2.5 font-bold text-lg">
            <img
              src="/logo.png"
              alt="AuthSphere"
              className="h-6 w-6 object-contain dark:invert"
            />
            AuthSphere Test
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            icon={LogOut}
          >
            Logout
          </Button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-16">
        <div className="flex flex-col items-center text-center text-zinc-900 dark:text-zinc-100">
          <div className="w-20 h-20 bg-zinc-900 rounded-full flex items-center justify-center text-white text-2xl font-bold mb-6 overflow-hidden border-4 border-zinc-100 dark:border-zinc-800">
            {user.picture ? (
              <img
                src={user.picture}
                alt={user.username}
                className="w-full h-full object-cover"
              />
            ) : (
              initial
            )}
          </div>
          <h2 className="text-3xl font-bold tracking-tight mb-2">
            Hey, {user.username?.split(" ")[0] || "there"}!
          </h2>
          <p className="text-zinc-500 text-sm mb-8">
            You're securely logged in via {user.provider}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-lg mt-4">
            <Card className="p-6 text-left flex items-start gap-4">
              <CheckCircle2 className="text-emerald-500 shrink-0" size={20} />
              <div>
                <h4 className="font-semibold text-sm">Verified Account</h4>
                <p className="text-xs text-zinc-400 mt-0.5 break-all">
                  {user.email}
                </p>
              </div>
            </Card>
            <a
              href="https://authsphere.pages.dev/docs"
              target="_blank"
              rel="noreferrer"
              className="block"
            >
              <Card className="p-6 text-left group cursor-pointer hover:border-zinc-900 dark:hover:border-zinc-500 transition-all h-full">
                <div className="flex justify-between items-start">
                  <BookOpen
                    className="text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-100"
                    size={20}
                  />
                  <ArrowRight
                    className="text-zinc-300 group-hover:text-zinc-900 dark:group-hover:text-zinc-100"
                    size={16}
                  />
                </div>
                <h4 className="font-semibold text-sm mt-3">Documentation</h4>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Learn how to integrate
                </p>
              </Card>
            </a>
          </div>

          {/* SDK Integrity Verification Panel */}
          <Card className="w-full max-w-lg mt-8 p-6 text-left space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-emerald-500" />
                <h4 className="font-semibold text-sm">SDK Integrity Checks</h4>
              </div>
              <Button
                variant="outline"
                size="sm"
                loading={runningChecks}
                onClick={runIntegrityChecks}
                icon={RefreshCw}
              >
                Run Checks
              </Button>
            </div>
            {checks.length === 0 ? (
              <p className="text-xs text-zinc-400">
                Run live checks for token presence, expiry,{" "}
                <code>useAuth()</code>, <code>ensureAuthenticated()</code>, and{" "}
                <code>fetchWithAuth('/sdk/userinfo')</code>.
              </p>
            ) : (
              <ul className="space-y-2 text-xs">
                {checks.map((c) => (
                  <li
                    key={c.name}
                    className="flex items-center justify-between gap-3 p-2 rounded border border-zinc-100 dark:border-zinc-800"
                  >
                    <span className="font-mono font-medium">{c.name}</span>
                    <span
                      className={
                        c.ok
                          ? "text-emerald-600 dark:text-emerald-400 font-semibold text-right"
                          : "text-red-600 dark:text-red-400 font-semibold text-right"
                      }
                    >
                      {c.ok ? "PASS" : "FAIL"} · {c.detail}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </main>
    </div>
  );
};

const Dashboard = () => (
  <AuthSphereProvider>
    <DashboardInner />
  </AuthSphereProvider>
);

export default function App() {
  return (
    <BrowserRouter>
      <ThemeToggle />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />
        <Route path="/callback" element={<Callback />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
