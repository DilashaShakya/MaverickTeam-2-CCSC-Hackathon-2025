"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [formData, setFormData] = useState({ studentId: "", password: "", role: "student" });
  const [errors, setErrors] = useState<{ studentId?: string; password?: string; general?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [theme, setTheme] = useState<"yellow" | "blue">("yellow");
  const [isLoaded, setIsLoaded] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setIsLoaded(true);
  }, []);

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

  const themeClasses = {
    yellow: {
      background: "bg-gradient-to-br from-yellow-50 via-white to-yellow-100",
      card: "bg-white/25 backdrop-blur-xl border border-yellow-400/40 shadow-2xl",
      primary: "yellow",
      accent: "yellow-400",
      button: "bg-gradient-to-r from-white via-yellow-300 to-yellow-600 text-black border-2 border-black shadow-lg",
      buttonHover: "hover:from-gray-50 hover:via-yellow-400 hover:to-yellow-700 hover:shadow-xl hover:scale-105",
      focus: "focus:border-yellow-400 focus:ring-4 focus:ring-yellow-200",
      roleActive: "bg-black text-yellow-400 shadow-lg",
      demo: "bg-gradient-to-r from-yellow-300/30 to-yellow-400/30 border-yellow-400/40 backdrop-blur-sm",
      glow: "shadow-yellow-200/50"
    },
    blue: {
      background: "bg-gradient-to-br from-blue-50 via-white to-blue-100",
      card: "bg-white/25 backdrop-blur-xl border border-blue-400/40 shadow-2xl",
      primary: "blue",
      accent: "blue-400",
      button: "bg-gradient-to-r from-white via-blue-300 to-blue-600 text-black border-2 border-black shadow-lg",
      buttonHover: "hover:from-gray-50 hover:via-blue-400 hover:to-blue-700 hover:shadow-xl hover:scale-105",
      focus: "focus:border-blue-400 focus:ring-4 focus:ring-blue-200",
      roleActive: "bg-black text-blue-400 shadow-lg",
      demo: "bg-gradient-to-r from-blue-300/30 to-blue-400/30 border-blue-400/40 backdrop-blur-sm",
      glow: "shadow-blue-200/50"
    }
  };

  const currentTheme = themeClasses[theme];

  return (
    <main className={`min-h-[100svh] flex items-center justify-center p-4 ${currentTheme.background} transition-all duration-1000`}>
      {/* Floating Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute top-20 left-20 w-32 h-32 rounded-full ${theme === 'yellow' ? 'bg-yellow-200/20' : 'bg-blue-200/20'} blur-xl animate-pulse`}></div>
        <div className={`absolute bottom-20 right-20 w-40 h-40 rounded-full ${theme === 'yellow' ? 'bg-yellow-300/15' : 'bg-blue-300/15'} blur-2xl animate-pulse delay-1000`}></div>
        <div className={`absolute top-1/2 left-10 w-24 h-24 rounded-full ${theme === 'yellow' ? 'bg-yellow-400/10' : 'bg-blue-400/10'} blur-lg animate-pulse delay-500`}></div>
      </div>
      
      <div className={`relative w-full max-w-md transform transition-all duration-700 ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
        
       
    

        {/* Enhanced Theme Toggle */}
        <div className="absolute top-4 right-4 z-10">
          <div className="flex bg-white/95 backdrop-blur-xl rounded-xl p-1 border border-gray-200/50 shadow-lg">
            <button
              onClick={() => setTheme("yellow")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-300 transform ${
                theme === "yellow" 
                  ? "bg-yellow-400 text-black shadow-lg scale-105" 
                  : "text-gray-600 hover:text-black hover:bg-yellow-100/50 hover:scale-105"
              }`}
            >
              🟡
            </button>
            <button
              onClick={() => setTheme("blue")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-300 transform ${
                theme === "blue" 
                  ? "bg-blue-400 text-black shadow-lg scale-105" 
                  : "text-gray-600 hover:text-black hover:bg-blue-100/50 hover:scale-105"
              }`}
            >
              🔵
            </button>
          </div>
        </div>

        <div className={`rounded-3xl ${currentTheme.card} border p-6 sm:p-8 transform transition-all duration-500 hover:scale-105 hover:shadow-3xl`}>
          <div className="flex flex-col items-center text-center mb-6">
            <div className="relative mb-3">
              <span className="text-6xl mb-2 block transform transition-all duration-500 hover:scale-110 hover:rotate-12">🎓</span>
              <div className={`absolute inset-0 rounded-full ${theme === 'yellow' ? 'bg-yellow-400/20' : 'bg-blue-400/20'} blur-xl scale-150`}></div>
            </div>
            <h1 className="text-2xl font-bold text-gray-800 mb-1 bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
              Welcome Back!
            </h1>
            <p className="text-gray-600 text-sm font-medium">Log into your academic portal</p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3">
            {/* Enhanced Role Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Login As</label>
              <div className="flex bg-gray-100/80 backdrop-blur-sm rounded-2xl p-1.5 border border-gray-200/50">
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, role: "student" }))}
                  className={[
                    "flex-1 py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-300 transform",
                    formData.role === "student" 
                      ? `${currentTheme.roleActive} shadow-lg scale-105` 
                      : "text-gray-600 hover:text-gray-800 hover:bg-white/50 hover:scale-105"
                  ].join(" ")}
                >
                  🎓 Student
                </button>
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, role: "advisor" }))}
                  className={[
                    "flex-1 py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-300 transform",
                    formData.role === "advisor" 
                      ? `${currentTheme.roleActive} shadow-lg scale-105` 
                      : "text-gray-600 hover:text-gray-800 hover:bg-white/50 hover:scale-105"
                  ].join(" ")}
                >
                  👨‍🏫 Advisor
                </button>
              </div>
            </div>

            {/* Enhanced Student ID Input */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                {formData.role === "advisor" ? "Advisor ID" : "Student ID"}
              </label>
              <div className="relative">
                <input 
                  id="studentId" 
                  name="studentId" 
                  type="text" 
                  placeholder={formData.role === "advisor" ? "e.g., A001" : "e.g., S001"}
                  className={[
                    "w-full rounded-2xl border-2 px-4 py-3 outline-none transition-all duration-300",
                    "bg-white/80 backdrop-blur-sm focus:bg-white",
                    "text-gray-800 placeholder-gray-500",
                    errors.studentId ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-100" : `border-gray-200 ${currentTheme.focus}`,
                    "hover:border-gray-300 focus:scale-105"
                  ].join(" ")}
                  aria-describedby={errors.studentId ? "studentId-error" : undefined}
                  value={formData.studentId}
                  onChange={(e) => setFormData((p) => ({ ...p, studentId: e.target.value }))}
                  disabled={submitting}
                />
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                  <span className="text-gray-400">👤</span>
                </div>
              </div>
              {errors.studentId && <small className="mt-2 text-red-500 text-sm font-medium flex items-center gap-1">
                <span>⚠️</span> {errors.studentId}
              </small>}
            </div>

            {/* Enhanced Password Input */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
              <div className="relative">
                <input 
                  id="password" 
                  name="password" 
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  className={[
                    "w-full rounded-2xl border-2 px-4 py-3 pr-12 outline-none transition-all duration-300",
                    "bg-white/80 backdrop-blur-sm focus:bg-white",
                    "text-gray-800 placeholder-gray-500",
                    errors.password ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-100" : `border-gray-200 ${currentTheme.focus}`,
                    "hover:border-gray-300 focus:scale-105"
                  ].join(" ")}
                  aria-describedby={errors.password ? "password-error" : undefined}
                  value={formData.password}
                  onChange={(e) => setFormData((p) => ({ ...p, password: e.target.value }))}
                  disabled={submitting}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
              {errors.password && <small className="mt-2 text-red-500 text-sm font-medium flex items-center gap-1">
                <span>⚠️</span> {errors.password}
              </small>}
            </div>

            {/* General/server error */}
            {errors.general && (
              <div className="text-center">
                <strong className="text-rose-600 text-sm">{errors.general}</strong>
              </div>
            )}

            {/* Enhanced Submit Button */}
            <button 
              type="submit" 
              disabled={submitting} 
              className={[
                "w-full rounded-2xl py-3 font-bold text-base",
                `${currentTheme.button} ${currentTheme.buttonHover}`,
                "shadow-lg",
                "active:brightness-95 active:scale-95",
                "transition-all duration-300",
                "disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none",
                "relative overflow-hidden"
              ].join(" ")}
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                {submitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                    Signing in...
                  </>
                ) : (
                  <>
                    {formData.role === "advisor" ? "👨‍🏫" : "🎓"}
                    Sign In as {formData.role === "advisor" ? "Advisor" : "Student"}
                  </>
                )}
              </span>
              {!submitting && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
              )}
            </button>
          </form>

          {/* Enhanced Demo Info */}
          <div className={`mt-6 p-4 ${currentTheme.demo} rounded-2xl border backdrop-blur-sm`}>
            <h3 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
              <span className="text-lg">💡</span> Demo Information
            </h3>
            <div className="text-xs text-gray-700 space-y-2">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-800">Password:</span>
                <code className="bg-gray-200/50 px-2 py-1 rounded text-xs font-mono">password</code>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-800">Student IDs:</span>
                <span className="text-gray-600">S001, S002, S003, etc.</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-800">Advisor IDs:</span>
                <span className="text-gray-600">A001, A002, A003, etc.</span>
              </div>
              <div className="mt-3 p-2 bg-white/50 rounded-lg border border-gray-200/50">
                <p className="text-gray-700 font-medium text-xs">
                  {formData.role === "advisor" 
                    ? "👨‍🏫 Try A001 to access the advisor dashboard"
                    : "📊 Try S001 or S002 to see different student data"
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Enhanced Footer */}
          <div className="mt-4 text-center">
            <p className="text-xs text-gray-500 font-medium">
              By signing in you agree to our{" "}
              <a className="underline hover:text-gray-700 transition-colors duration-200" href="/terms">terms</a> &{" "}
              <a className="underline hover:text-gray-700 transition-colors duration-200" href="/privacy">privacy</a>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
