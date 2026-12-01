
import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, User, Lock, LogIn, UserPlus } from "lucide-react";
import api from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submittingRef = useRef(false);

  const submit = async (e) => {
    e.preventDefault();

    if (submittingRef.current) return;

    const cleanUsername = username.trim();
    setError("");

    if (!cleanUsername || !password) {
      setError("نام کاربری و رمز عبور را وارد کنید.");
      return;
    }

    if (mode === "register" && password.length < 8) {
      setError("رمز عبور باید حداقل ۸ کاراکتر باشد.");
      return;
    }

    submittingRef.current = true;
    setLoading(true);

    try {
      const endpoint =
        mode === "login" ? "/login" : "/register";

      const response = await api.post(endpoint, {
        username: cleanUsername,
        password,
      });

      const result = response.data;

      if (!result?.success) {
        setError(result?.message || "عملیات ناموفق بود.");
        return;
      }

      if (mode === "login") {
        if (!result.token) {
          setError("توکن ورود از سرور دریافت نشد.");
          return;
        }

        localStorage.setItem("token", result.token);

        if (result.user) {
          localStorage.setItem(
            "user",
            JSON.stringify(result.user)
          );
        }

        navigate("/home", { replace: true });
        return;
      }

      setMode("login");
      setPassword("");
      setError("ثبت‌نام موفق بود. اکنون وارد شوید.");

    } catch (err) {
      console.error("AUTH ERROR:", err);

      setError(
        err.response?.data?.message ||
        "ارتباط با سرور برقرار نشد."
      );
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen flex items-center justify-center p-5 relative overflow-hidden"
      style={{
        background: "linear-gradient(135deg, #08172d 0%, #102b4c 55%, #071326 100%)"
      }}
    >
      {/* تزئینات پس زمینه */}
      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-orange-500/10 blur-3xl" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-blue-400/10 blur-3xl" />

      <div className="relative w-full max-w-md">

        {/* سربرگ */}
        <div className="text-center mb-7">

          <div className="w-20 h-20 rounded-3xl bg-orange-500 flex items-center justify-center mx-auto mb-4 shadow-xl shadow-orange-500/20">
            <ShieldCheck size={43} className="text-white" />
          </div>

          <h1 className="text-2xl md:text-3xl font-black text-white mb-3">
            سامانه مدیریت تردد فرودگاه
          </h1>

          <p className="text-blue-200/70 text-sm">
            سیستم یکپارچه کنترل دسترسی و مدیریت اطلاعات
          </p>

        </div>

        {/* کارت ورود */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">

          {/* نوار نارنجی */}
          <div className="h-2 bg-gradient-to-l from-orange-400 via-orange-500 to-amber-400" />

          <div className="p-7 md:p-9">

            <div className="text-center mb-7">
              <h2 className="text-2xl font-black text-[#102744]">
                {mode === "login" ? "خوش آمدید" : "ایجاد حساب کاربری"}
              </h2>

              <p className="text-gray-500 text-sm mt-2">
                {mode === "login"
                  ? "برای ورود، اطلاعات حساب خود را وارد کنید"
                  : "اطلاعات موردنیاز را وارد کنید"}
              </p>
            </div>

            {/* انتخاب حالت */}
            <div className="flex p-1.5 bg-[#edf1f6] rounded-xl mb-7">

              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold transition-all ${
                  mode === "login"
                    ? "bg-[#102744] text-white shadow-md"
                    : "text-gray-600 hover:text-[#102744]"
                }`}
              >
                <LogIn size={17} />
                ورود
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold transition-all ${
                  mode === "register"
                    ? "bg-[#102744] text-white shadow-md"
                    : "text-gray-600 hover:text-[#102744]"
                }`}
              >
                <UserPlus size={17} />
                ثبت‌نام
              </button>

            </div>

            <form onSubmit={submit}>

              {/* نام کاربری */}
              <div className="mb-5">

                <label className="block text-[#102744] text-sm font-bold mb-2">
                  نام کاربری
                </label>

                <div className="relative">

                  <User
                    size={19}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-orange-500"
                  />

                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="نام کاربری خود را وارد کنید"
                    autoComplete="username"
                    disabled={loading}
                    className="w-full pr-12 pl-4 py-4 rounded-xl border border-gray-200 bg-gray-50 text-[#102744] outline-none transition-all focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/10 placeholder:text-gray-400"
                  />

                </div>
              </div>

              {/* رمز عبور */}
              <div className="mb-5">

                <label className="block text-[#102744] text-sm font-bold mb-2">
                  رمز عبور
                </label>

                <div className="relative">

                  <Lock
                    size={19}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-orange-500"
                  />

                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="رمز عبور خود را وارد کنید"
                    autoComplete={
                      mode === "login"
                        ? "current-password"
                        : "new-password"
                    }
                    disabled={loading}
                    className="w-full pr-12 pl-4 py-4 rounded-xl border border-gray-200 bg-gray-50 text-[#102744] outline-none transition-all focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/10 placeholder:text-gray-400"
                  />

                </div>
              </div>

              {/* پیام خطا */}
              {error && (
                <div className={`mb-5 p-3 rounded-xl text-sm ${
                  error.includes("موفق")
                    ? "bg-green-50 text-green-700 border border-green-200"
                    : "bg-red-50 text-red-600 border border-red-200"
                }`}>
                  {error}
                </div>
              )}

              {/* دکمه ورود */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 py-4 rounded-xl text-white font-black text-base bg-gradient-to-l from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    در حال بررسی...
                  </>
                ) : (
                  <>
                    {mode === "login" ? "ورود به سامانه" : "ایجاد حساب کاربری"}
                    <LogIn size={20} />
                  </>
                )}
              </button>

            </form>

            {/* پایین کارت */}
            <div className="mt-7 pt-5 border-t border-gray-100 text-center">
              <p className="text-xs text-gray-400">
                دسترسی مجاز ویژه کاربران سامانه
              </p>
            </div>

          </div>
        </div>

        {/* کپی رایت */}
        <div className="text-center mt-6 text-blue-200/50 text-xs">
          سامانه هوشمند مدیریت تردد و کنترل دسترسی
        </div>

      </div>
    </div>
  );
}

export default Login;
