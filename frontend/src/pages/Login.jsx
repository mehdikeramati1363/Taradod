import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";

function Login() {
    const navigate = useNavigate();

    const [mode, setMode] = useState("login");
const submittingRef = useRef(false);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);

   const submit = async (e) => {
    e.preventDefault();

    // جلوگیری فوری از ارسال چندباره
    if (submittingRef.current) return;

    if (!username.trim() || !password) {
        alert("نام کاربری و رمز عبور را وارد کنید.");
        return;
    }

    if (mode === "register" && password.length < 8) {
        alert("رمز عبور باید حداقل ۸ کاراکتر باشد.");
        return;
    }

    submittingRef.current = true;
    setLoading(true);

    try {
        const endpoint =
            mode === "login" ? "/login" : "/register";

        const res = await api.post(endpoint, {
            username: username.trim(),
            password
        });

        console.log("LOGIN RESPONSE:", res.data);

        if (!res.data.success || !res.data.token) {
            alert(res.data.message || "عملیات ناموفق بود.");
            return;
        }

        localStorage.setItem("token", res.data.token);

        if (res.data.user) {
            localStorage.setItem(
                "user",
                JSON.stringify(res.data.user)
            );
        }

        navigate("/home", { replace: true });

    } catch (err) {
        console.error("AUTH ERROR:", err);

        alert(
            err.response?.data?.message ||
            "خطا در ارتباط با سرور."
        );

    } finally {
        submittingRef.current = false;
        setLoading(false);
    }
};

    return (
        <div
            dir="rtl"
            className="min-h-screen flex items-center justify-center bg-slate-100 px-4"
        >
            <div className="w-full max-w-md bg-white shadow-xl rounded-2xl p-7">

                <h1 className="text-2xl font-bold text-center text-slate-800 mb-2">
                    سامانه مدیریت تردد فرودگاه
                </h1>

                <p className="text-center text-gray-500 mb-6">
                    {mode === "login"
                        ? "ورود به حساب کاربری"
                        : "ایجاد حساب کاربری"}
                </p>

                {/* انتخاب ورود یا ثبت نام */}
                <div className="grid grid-cols-2 gap-2 mb-6">

                    <button
                        type="button"
                        onClick={() => setMode("login")}
                        className={`p-3 rounded-lg font-bold ${
                            mode === "login"
                                ? "bg-blue-600 text-white"
                                : "bg-gray-100 text-gray-600"
                        }`}
                    >
                        ورود
                    </button>

                    <button
                        type="button"
                        onClick={() => setMode("register")}
                        className={`p-3 rounded-lg font-bold ${
                            mode === "register"
                                ? "bg-blue-600 text-white"
                                : "bg-gray-100 text-gray-600"
                        }`}
                    >
                        ثبت‌نام
                    </button>

                </div>

                <form onSubmit={submit}>

                    <label className="block mb-2 font-medium">
                        نام کاربری
                    </label>

                    <input
                        type="text"
                        className="border border-gray-300 p-3 w-full rounded-lg mb-4 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="نام کاربری"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        autoComplete="username"
                    />

                    <label className="block mb-2 font-medium">
                        رمز عبور
                    </label>

                    <input
                        type="password"
                        className="border border-gray-300 p-3 w-full rounded-lg mb-5 outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="رمز عبور"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete={
                            mode === "login"
                                ? "current-password"
                                : "new-password"
                        }
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white p-3 rounded-lg w-full font-bold transition"
                    >
                        {loading
                            ? "لطفاً صبر کنید..."
                            : mode === "login"
                                ? "ورود به سامانه"
                                : "ایجاد حساب کاربری"}
                    </button>

                </form>

                <p className="text-center text-xs text-gray-400 mt-6">
                    فرودگاه بین‌المللی کیش
                </p>

            </div>
        </div>
    );
}

export default Login;
