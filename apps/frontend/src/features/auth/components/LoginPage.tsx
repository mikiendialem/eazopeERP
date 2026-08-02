import { useState, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import SystemStatusPanel from "./SystemStatusPanel";

export default function LoginPage() {
  const { login, isLoading, error } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch {
      // error is already surfaced via useAuth().error — nothing further to do here
    }
  }

  return (
    <div className="min-h-screen bg-background grid grid-cols-1 md:grid-cols-2">
      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <div className="mb-10">
            <p className="font-mono text-xs tracking-widest text-accent uppercase mb-2">
              plc-erp
            </p>
            <h1 className="font-sans text-2xl text-gray-100">Sign in to your account</h1>
            <p className="font-sans text-sm text-gray-500 mt-1">
              Enter the email and password issued by your administrator.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label htmlFor="email" className="block font-mono text-xs text-gray-400 mb-2">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@eazope-erp.local"
                className="w-full bg-surface border border-gray-700 rounded-md px-3 py-2.5 text-sm text-gray-100 placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition-colors"
              />
            </div>

            <div>
              <label htmlFor="password" className="block font-mono text-xs text-gray-400 mb-2">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-surface border border-gray-700 rounded-md px-3 py-2.5 text-sm text-gray-100 placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition-colors"
              />
            </div>

            {error && (
              <p role="alert" className="font-mono text-xs text-red-400 border-l-2 border-red-500 pl-3 py-1">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-accent text-gray-950 font-sans text-sm font-medium rounded-md py-2.5 hover:bg-cyan-300 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="mt-8 font-mono text-xs text-gray-600">
            Access is provisioned by Admin. Contact your manager if you don't have credentials.
          </p>
        </div>
      </div>

      <div className="hidden md:block">
        <SystemStatusPanel />
      </div>
    </div>
  );
}
