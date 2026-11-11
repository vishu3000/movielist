import { useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { IconAlertCircle } from "@tabler/icons-react";
import AuthShell, { authInput, authLabel } from "@/components/ui/AuthShell";
import { btnPrimary } from "@/components/ui/StateMessage";

export default function Register() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long");
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      // Redirect to login page
      router.push(
        "/auth/login?message=Registration successful! Please sign in."
      );
    } catch (error) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create Account"
      subtitle="Create an account to save your list and watch history."
      footer={
        <p>
          Already have an account?{" "}
          <Link
            href="/auth/login"
            className="rounded font-semibold text-white underline decoration-accent decoration-2 underline-offset-4 hover:text-zinc-200"
          >
            Sign in
          </Link>
        </p>
      }
    >
      {error && (
        <div className="mb-6 flex items-start gap-2.5 rounded-lg border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-red-300" role="alert">
          <IconAlertCircle size={18} stroke={1.75} className="mt-px flex-shrink-0 text-red-400" aria-hidden="true" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="name" className={authLabel}>
            Full Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            value={formData.name}
            onChange={handleChange}
            className={authInput}
            placeholder="Enter your full name"
            required
          />
        </div>

        <div>
          <label htmlFor="email" className={authLabel}>
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={formData.email}
            onChange={handleChange}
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
            name="password"
            type="password"
            autoComplete="new-password"
            value={formData.password}
            onChange={handleChange}
            className={authInput}
            placeholder="Enter your password"
            required
          />
        </div>

        <div>
          <label htmlFor="confirmPassword" className={authLabel}>
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={formData.confirmPassword}
            onChange={handleChange}
            className={authInput}
            placeholder="Confirm your password"
            required
          />
        </div>

        <button type="submit" disabled={isLoading} className={`${btnPrimary} h-12 w-full text-[15px]`}>
          {isLoading ? "Creating Account..." : "Create Account"}
        </button>
      </form>
    </AuthShell>
  );
}
