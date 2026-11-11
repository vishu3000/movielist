import { useState, useEffect } from "react";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/router";
import Link from "next/link";
import { IconAlertCircle, IconCircleCheck } from "@tabler/icons-react";
import AuthShell, { authInput, authLabel } from "@/components/ui/AuthShell";
import { btnPrimary } from "@/components/ui/StateMessage";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { data: session } = useSession();

  useEffect(() => {
    // Check for success message from registration
    const { message: urlMessage } = router.query;
    if (urlMessage) {
      setMessage(urlMessage);
    }
  }, [router.query]);

  // Remove the providers state and useEffect - we'll handle this differently

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password");
      } else {
        router.push("/");
      }
    } catch (error) {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      title="Sign In"
      subtitle="Welcome back. Sign in to see your list."
      footer={
        <p>
          New to Veflix?{" "}
          <Link
            href="/auth/register"
            className="rounded font-semibold text-white underline decoration-accent decoration-2 underline-offset-4 hover:text-zinc-200"
          >
            Sign up now
          </Link>
        </p>
      }
    >
      {message && (
        <div className="mb-6 flex items-start gap-2.5 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-zinc-100" role="status">
          <IconCircleCheck size={18} stroke={1.75} className="mt-px flex-shrink-0 text-white" aria-hidden="true" />
          {message}
        </div>
      )}

      {error && (
        <div className="mb-6 flex items-start gap-2.5 rounded-lg border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-red-300" role="alert">
          <IconAlertCircle size={18} stroke={1.75} className="mt-px flex-shrink-0 text-red-400" aria-hidden="true" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="email" className={authLabel}>
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={authInput}
            placeholder="Enter your email"
            required
          />
        </div>

        <div>
          <label htmlFor="password" className={authLabel}>
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={authInput}
            placeholder="Enter your password"
            required
          />
        </div>

        <button type="submit" disabled={isLoading} className={`${btnPrimary} h-12 w-full text-[15px]`}>
          {isLoading ? "Signing In..." : "Sign In"}
        </button>
      </form>

      {/* Demo Credentials */}
      <div className="mt-6 rounded-lg border border-dashed border-white/15 px-4 py-3 text-sm text-zinc-400">
        <p className="font-semibold text-zinc-200">Demo Credentials</p>
        <p className="mt-1">Email: demo@example.com</p>
        <p>Password: password123</p>
      </div>
    </AuthShell>
  );
}
