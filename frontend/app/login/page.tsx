"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../supabase-client";
import { Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Logged in successfully! Redirecting...");

    setTimeout(() => {
      router.push("/dashboard/today");
    }, 1000);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-grey-600 via-black-600 to-gray-500 p-6">
      <div className="w-full max-w-md bg-white/10 backdrop-blur-lg rounded-2xl shadow-xl p-8 border border-white/20">
        <h1 className="text-3xl font-bold text-black text-center mb-6">
          Welcome Back
        </h1>
        <div className="flex flex-col gap-4">
          <input
            type="email"
            placeholder="Email"
            className="p-3 rounded-lg bg-white/20 text-black placeholder-black/70 outline-none border border-black/30 focus:border-black transition"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            className="p-3 rounded-lg bg-white/20 text-black placeholder-black/70 outline-none border border-black/30 focus:border-black transition"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full bg-white text-black-600 font-semibold py-3 rounded-lg shadow-lg flex items-center justify-center gap-2 hover:bg-gray-100 transition-all active:scale-95 disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} /> Logging in...
              </>
            ) : (
              "Login"
            )}
          </button>
        </div>

        {message && (
          <p className="text-center mt-4 text-white bg-black/30 py-2 px-4 rounded-lg">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
