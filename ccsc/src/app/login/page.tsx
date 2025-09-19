"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [formData, setFormData] = useState({ studentId: "", password: "", role: "student" });
  const [errors, setErrors] = useState<{ studentId?: string; password?: string; general?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSubmitting(true);

    // Simple validation
    if (!formData.studentId.trim()) {
      setErrors({ studentId: "Please enter your ID" });
      setSubmitting(false);
      return;
    }

    if (!formData.password.trim()) {
      setErrors({ password: "Please enter your password" });
      setSubmitting(false);
      return;
    }

    // For now, accept any password (default is "password")
    if (formData.password !== "password") {
      setErrors({ general: "Invalid password. Default password is 'password'" });
      setSubmitting(false);
      return;
    }

    // Simulate API call delay
    setTimeout(() => {
      setSubmitting(false);
      // Redirect based on role
      if (formData.role === "advisor") {
        router.push("/advisor");
      } else {
        router.push(`/student/${formData.studentId}`);
      }
    }, 1500);
  };

  return (
    <main className="min-h-[100svh] flex items-center justify-center p-4 bg-gradient-to-b from-yellow-50 via-pink-50 to-orange-50">
      <div className="relative w-full max-w-md">
        
       
    

        <div className="rounded-3xl shadow-lg bg-white/80 backdrop-blur border border-yellow-100 p-6 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <span className="text-6xl mb-2">🎓</span>
            <h1 className="text-2xl font-semibold text-slate-800">Welcome Back!</h1>
            <p className="text-slate-500 text-sm mt-1">Log into your academic portal.</p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {/* Role Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Login As</label>
              <div className="flex bg-slate-100 rounded-2xl p-1">
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, role: "student" }))}
                  className={[
                    "flex-1 py-2 px-4 rounded-xl text-sm font-medium transition-all duration-200",
                    formData.role === "student" 
                      ? "bg-white text-slate-800 shadow-sm" 
                      : "text-slate-600 hover:text-slate-800"
                  ].join(" ")}
                >
                  🎓 Student
                </button>
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, role: "advisor" }))}
                  className={[
                    "flex-1 py-2 px-4 rounded-xl text-sm font-medium transition-all duration-200",
                    formData.role === "advisor" 
                      ? "bg-white text-slate-800 shadow-sm" 
                      : "text-slate-600 hover:text-slate-800"
                  ].join(" ")}
                >
                  👨‍🏫 Advisor
                </button>
              </div>
            </div>

            {/* Student ID */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                {formData.role === "advisor" ? "Advisor ID" : "Student ID"}
              </label>
              <input 
                id="studentId" 
                name="studentId" 
                type="text" 
                placeholder={formData.role === "advisor" ? "e.g., A001" : "e.g., S001"}
                className={[
                  "w-full rounded-2xl border px-4 py-3 outline-none",
                  "transition-all duration-200",
                  "bg-white/70 focus:bg-white",
                  errors.studentId ? "border-rose-300 focus:border-rose-400" : "border-slate-200 focus:border-yellow-300",
                  "focus:ring-4 focus:ring-yellow-100"
                ].join(" ")}
                aria-describedby={errors.studentId ? "studentId-error" : undefined}
                value={formData.studentId}
                onChange={(e) => setFormData((p) => ({ ...p, studentId: e.target.value }))}
                disabled={submitting}
              />
              {errors.studentId && <small className="mt-1 text-rose-500 text-sm">{errors.studentId}</small>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input 
                id="password" 
                name="password" 
                type="password" 
                placeholder="Enter your password"
                className={[
                  "w-full rounded-2xl border px-4 py-3 outline-none",
                  "transition-all duration-200",
                  "bg-white/70 focus:bg-white",
                  errors.password ? "border-rose-300 focus:border-rose-400" : "border-slate-200 focus:border-yellow-300",
                  "focus:ring-4 focus:ring-yellow-100"
                ].join(" ")}
                aria-describedby={errors.password ? "password-error" : undefined}
                value={formData.password}
                onChange={(e) => setFormData((p) => ({ ...p, password: e.target.value }))}
                disabled={submitting}
              />
              {errors.password && <small className="mt-1 text-rose-500 text-sm">{errors.password}</small>}
            </div>

            {/* General/server error */}
            {errors.general && (
              <div className="text-center">
                <strong className="text-rose-600 text-sm">{errors.general}</strong>
              </div>
            )}

            {/* Submit Button */}
            <button 
              type="submit" 
              disabled={submitting} 
              className={[
                "w-full rounded-2xl py-3 font-semibold",
                "bg-gradient-to-r from-yellow-200 via-orange-200 to-pink-200",
                "text-slate-800 shadow-md",
                "hover:brightness-105 active:brightness-95",
                "transition-all duration-200",
                "disabled:opacity-60 disabled:cursor-not-allowed"
              ].join(" ")}
            >
              {submitting ? "Signing in..." : formData.role === "advisor" ? "👨‍🏫 Sign In as Advisor" : "🎓 Sign In as Student"}
            </button>
          </form>

          {/* Demo Info */}
          <div className="mt-6 p-4 bg-gradient-to-r from-yellow-100/50 to-pink-100/50 rounded-2xl border border-yellow-200/50">
            <h3 className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-1">
              <span>💡</span> Demo Information
            </h3>
            <div className="text-xs text-slate-600 space-y-1">
              <p><strong>Password:</strong> password</p>
              <p><strong>Student IDs:</strong> S001, S002, S003, etc.</p>
              <p><strong>Advisor IDs:</strong> A001, A002, A003, etc.</p>
              <p className="text-slate-500">
                {formData.role === "advisor" 
                  ? "Try A001 to access the advisor dashboard 👨‍🏫"
                  : "Try S001 or S002 to see different student data 📊"
                }
              </p>
            </div>
          </div>

          {/* Footer */}
          <p className="mt-6 text-center text-xs text-slate-400">
            by signing in you agree to our{" "}
            <a className="underline hover:text-slate-500" href="/terms">terms</a> &{" "}
            <a className="underline hover:text-slate-500" href="/privacy">privacy</a>.
          </p>
        </div>
      </div>
    </main>
  );
}
