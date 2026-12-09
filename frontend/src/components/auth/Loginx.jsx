
import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
    User,
    Lock,
    UserPlus,
    LogIn,
    ShieldCheck,
    Plane,
    CheckCircle2,
    X,
} from "lucide-react";

const API_URL = "http://172.17.45.20:3000/api";

export default function Enrollment() {
    const navigate = useNavigate();
    const submittingRef = useRef(false);

    const [mode, setMode] = useState("login");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    const [form, setForm] = useState({
        firstname: "",
        lastname: "",
        username: "",
        password: "",
        confirm_password: "",
    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));

        setError("");
    };

    const changeMode = (newMode) => {
        if (loading) return;

        setMode(newMode);
        setError("");
    };

    const saveSession = (data) => {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
    };

    // =========================
    // ثبت نام
    // =========================
    const register = async (e) => {
        e.preventDefault();

        if (submittingRef.current) return;

        const firstname = form.firstname.trim();
        const lastname = form.lastname.trim();
        const username = form.username.trim();

        if (
            !firstname ||
            !lastname ||
            !username ||
            !form.password ||
            !form.confirm_password
        ) {
            setError("لطفاً تمام فیلدها را تکمیل کنید.");
            return;
        }

        if (username.length < 3) {
            setError("نام کاربری باید حداقل ۳ کاراکتر باشد.");
            return;
        }

        if (form.password.length < 8) {
            setError("رمز عبور باید حداقل ۸ کاراکتر باشد.");
            return;
        }

        if (form.password !== form.confirm_password) {
            setError("رمز عبور و تکرار آن یکسان نیستند.");
            return;
        }

        submittingRef.current = true;
        setLoading(true);
        setError("");

        try {
            const res = await axios.post(
                `${API_URL}/auth/register`,
                {
                    firstname,
                    lastname,
                    username,
                    password: form.password,
                    confirm_password: form.confirm_password,
                },
                { timeout: 15000 }
            );

            if (res.data?.success !== true) {
                setError(
                    res.data?.message || "ثبت نام انجام نشد."
                );
                return;
            }

            // ثبت نام موفق
            setForm((prev) => ({
                ...prev,
                firstname: "",
                lastname: "",
                username,
                password: "",
                confirm_password: "",
            }));

            // بازگشت به تب ورود
            setMode("login");
            setError("");

            // نمایش مودال موفقیت
            setShowSuccessModal(true);

        } catch (err) {
            console.error(
                "REGISTER ERROR:",
                err.response?.data || err
            );

            setError(
                err.response?.data?.message ||
                "خطا در ثبت نام و ارتباط با سرور."
            );

        } finally {
            submittingRef.current = false;
            setLoading(false);
        }
    };

    // =========================
    // ورود
    // =========================
    const login = async (e) => {
        e.preventDefault();

        if (submittingRef.current) return;

        const username = form.username.trim();

        if (!username || !form.password) {
            setError("نام کاربری و رمز عبور را وارد کنید.");
            return;
        }

        submittingRef.current = true;
        setLoading(true);
        setError("");

        try {
            const res = await axios.post(
                `${API_URL}/auth/login`,
                {
                    username,
                    password: form.password,
                },
                { timeout: 15000 }
            );

            if (res.data?.success !== true) {
                setError(
                    res.data?.message || "ورود انجام نشد."
                );
                return;
            }

            if (!res.data.token || !res.data.user) {
                setError("توکن ورود از سرور دریافت نشد.");
                return;
            }

            saveSession(res.data);

            navigate("/home", { replace: true });

        } catch (err) {
            console.error(
                "LOGIN ERROR:",
                err.response?.data || err
            );

            setError(
                err.response?.data?.message ||
                "خطا در ورود به سامانه."
            );

        } finally {
            submittingRef.current = false;
            setLoading(false);
        }
    };

    // =========================
    // بستن مودال
    // =========================
    const closeSuccessModal = () => {
        setShowSuccessModal(false);
        setMode("login");
        setError("");
    };

    return (
        <div
            dir="rtl"
            className="
                min-h-screen flex items-center justify-center
                p-4 relative overflow-hidden
                bg-gradient-to-br from-[#071326]
                via-[#102744] to-[#17395B]
            "
        >
            {/* پس زمینه */}
            <div className="
                absolute -top-32 -right-32
                w-96 h-96 rounded-full
                bg-orange-500/10 blur-3xl
            " />

            <div className="
                absolute -bottom-32 -left-32
                w-96 h-96 rounded-full
                bg-blue-400/10 blur-3xl
            " />

            {/* کارت اصلی */}
            <div className="
                relative w-full max-w-lg
                bg-white rounded-3xl
                shadow-2xl overflow-hidden
            ">

                <div className="
                    h-2 bg-gradient-to-l
                    from-orange-400 via-orange-500 to-amber-400
                " />

                {/* هدر */}
                <div className="
                    bg-gradient-to-l from-[#0B1930] to-[#17395B]
                    text-white text-center py-8 px-5
                ">
                    <div className="
                        w-16 h-16 rounded-2xl bg-orange-500
                        flex items-center justify-center
                        mx-auto mb-4 shadow-lg
                    ">
                        <Plane size={34} />
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-black">
                        سامانه مدیریت تردد فرودگاه
                    </h1>

                    <p className="mt-3 text-blue-200 text-sm">
                        Kish International Airport
                    </p>
                </div>

                {/* تب ورود و ثبت نام */}
                <div className="flex p-2 bg-[#EDF2F8]">

                    <button
                        type="button"
                        disabled={loading}
                        onClick={() => changeMode("login")}
                        className={`
                            flex-1 py-3 rounded-xl font-bold
                            flex items-center justify-center gap-2
                            transition-all
                            ${
                                mode === "login"
                                    ? "bg-[#102744] text-white shadow-md"
                                    : "text-[#102744] hover:bg-white"
                            }
                        `}
                    >
                        <LogIn size={19} />
                        ورود
                    </button>

                    <button
                        type="button"
                        disabled={loading}
                        onClick={() => changeMode("register")}
                        className={`
                            flex-1 py-3 rounded-xl font-bold
                            flex items-center justify-center gap-2
                            transition-all
                            ${
                                mode === "register"
                                    ? "bg-orange-500 text-white shadow-md"
                                    : "text-[#102744] hover:bg-white"
                            }
                        `}
                    >
                        <UserPlus size={19} />
                        ثبت نام
                    </button>

                </div>

                {/* فرم */}
                <div className="p-6 sm:p-8">

                    <div className="text-center mb-6">

                        <div className="
                            w-12 h-12 rounded-xl bg-orange-50
                            flex items-center justify-center
                            mx-auto mb-3
                        ">
                            <ShieldCheck
                                size={27}
                                className="text-orange-500"
                            />
                        </div>

                        <h2 className="text-xl font-black text-[#102744]">
                            {mode === "login"
                                ? "ورود به حساب کاربری"
                                : "ایجاد حساب کاربری"}
                        </h2>

                        <p className="text-sm text-gray-500 mt-2">
                            {mode === "login"
                                ? "نام کاربری و رمز عبور را وارد کنید"
                                : "اطلاعات ثبت نام را تکمیل کنید"}
                        </p>

                    </div>

                    <form
                        onSubmit={mode === "login" ? login : register}
                        className="space-y-4"
                    >

                        {/* نام و نام خانوادگی */}
                        {mode === "register" && (
                            <>
                                <InputField
                                    icon={User}
                                    name="firstname"
                                    placeholder="نام"
                                    value={form.firstname}
                                    onChange={handleChange}
                                    disabled={loading}
                                />

                                <InputField
                                    icon={User}
                                    name="lastname"
                                    placeholder="نام خانوادگی"
                                    value={form.lastname}
                                    onChange={handleChange}
                                    disabled={loading}
                                />
                            </>
                        )}

                        {/* نام کاربری */}
                        <InputField
                            icon={User}
                            name="username"
                            placeholder="نام کاربری"
                            value={form.username}
                            onChange={handleChange}
                            disabled={loading}
                            autoComplete="username"
                        />

                        {/* رمز عبور */}
                        <InputField
                            icon={Lock}
                            name="password"
                            type="password"
                            placeholder="رمز عبور"
                            value={form.password}
                            onChange={handleChange}
                            disabled={loading}
                            autoComplete={
                                mode === "login"
                                    ? "current-password"
                                    : "new-password"
                            }
                        />

                        {/* تکرار رمز عبور */}
                        {mode === "register" && (
                            <InputField
                                icon={Lock}
                                name="confirm_password"
                                type="password"
                                placeholder="تکرار رمز عبور"
                                value={form.confirm_password}
                                onChange={handleChange}
                                disabled={loading}
                                autoComplete="new-password"
                            />
                        )}

                        {/* خطا */}
                        {error && (
                            <div
                                role="alert"
                                className="
                                    bg-red-50 border border-red-200
                                    text-red-700 rounded-xl p-3 text-sm
                                "
                            >
                                {error}
                            </div>
                        )}

                        {/* دکمه ارسال */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="
                                w-full py-4 rounded-xl font-black
                                text-white flex items-center justify-center gap-2
                                transition-all
                                bg-gradient-to-l from-orange-500 to-orange-600
                                hover:from-orange-600 hover:to-orange-700
                                shadow-lg shadow-orange-500/25
                                active:scale-[0.98]
                                disabled:opacity-60 disabled:cursor-not-allowed
                            "
                        >
                            {loading ? (
                                <>
                                    <span className="
                                        w-5 h-5 border-2
                                        border-white/40 border-t-white
                                        rounded-full animate-spin
                                    " />
                                    لطفاً صبر کنید...
                                </>
                            ) : mode === "login" ? (
                                <>
                                    <LogIn size={21} />
                                    ورود به سامانه
                                </>
                            ) : (
                                <>
                                    <UserPlus size={21} />
                                    ثبت نام
                                </>
                            )}
                        </button>

                    </form>

                    <div className="
                        mt-6 pt-5 border-t border-gray-100 text-center
                    ">
                        <p className="text-xs text-gray-400">
                            سامانه هوشمند مدیریت تردد و کنترل دسترسی
                        </p>
                    </div>

                </div>
            </div>

            {/* =========================
                مودال ثبت نام موفق
                دقیقاً وسط صفحه
            ========================= */}
            {showSuccessModal && (
                <div
                    className="
                        fixed inset-0 z-[99999]
                        flex items-center justify-center
                        w-screen h-screen
                        bg-[#071326]/75 backdrop-blur-md
                        p-4
                    "
                    onClick={closeSuccessModal}
                >

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="success-title"
                        className="
                            relative w-full max-w-md
                            max-h-[90vh] overflow-y-auto
                            rounded-[2rem] bg-white
                            p-8 sm:p-10 text-center
                            shadow-2xl
                            animate-[modalIn_0.3s_ease-out]
                        "
                        onClick={(e) => e.stopPropagation()}
                    >

                        {/* دکمه بستن */}
                        <button
                            type="button"
                            onClick={closeSuccessModal}
                            aria-label="بستن"
                            className="
                                absolute left-5 top-5
                                w-9 h-9 rounded-full
                                flex items-center justify-center
                                bg-gray-100 text-gray-500
                                hover:bg-gray-200 transition
                            "
                        >
                            <X size={19} />
                        </button>

                        {/* آیکون موفقیت */}
                        <div className="
                            mx-auto mb-6
                            w-24 h-24 rounded-full
                            bg-green-50
                            flex items-center justify-center
                            relative
                        ">
                            <div className="
                                absolute inset-2 rounded-full
                                border-2 border-green-100
                            " />

                            <CheckCircle2
                                size={58}
                                strokeWidth={1.8}
                                className="text-green-500 relative"
                            />
                        </div>

                        <div className="
                            inline-flex items-center gap-2
                            rounded-full bg-green-50
                            text-green-700 px-4 py-2
                            text-xs font-bold mb-4
                        ">
                            <ShieldCheck size={16} />
                            حساب کاربری ایجاد شد
                        </div>

                        <h2
                            id="success-title"
                            className="
                                text-2xl sm:text-3xl
                                font-black text-[#102744]
                                mb-4
                            "
                        >
                            ثبت نام با موفقیت انجام شد!
                        </h2>

                        <p className="
                            text-gray-500 text-sm
                            leading-8 mb-7
                        ">
                            کاربر گرامی، حساب کاربری شما با موفقیت ایجاد شد.
                            اکنون می‌توانید با نام کاربری خود وارد سامانه شوید.
                        </p>

                        {/* نمایش نام کاربری */}
                        <div className="
                            bg-gray-50 border border-gray-100
                            rounded-2xl p-4 mb-7
                        ">
                            <p className="text-xs text-gray-400 mb-2">
                                نام کاربری شما
                            </p>

                            <p className="
                                font-bold text-[#102744] text-lg
                            ">
                                {form.username}
                            </p>
                        </div>

                        {/* بازگشت به ورود */}
                        <button
                            type="button"
                            onClick={closeSuccessModal}
                            className="
                                w-full py-4 rounded-xl
                                bg-gradient-to-l
                                from-[#102744] to-[#1D4770]
                                hover:from-[#17395B] hover:to-[#245786]
                                text-white font-black
                                flex items-center justify-center gap-2
                                shadow-lg shadow-blue-900/20
                                transition-all active:scale-[0.98]
                            "
                        >
                            <LogIn size={21} />
                            ورود به حساب کاربری
                        </button>

                        <p className="
                            text-[11px] text-gray-400 mt-5
                        ">
                            سامانه مدیریت تردد فرودگاه
                        </p>

                    </div>
                </div>
            )}

            {/* انیمیشن */}
            <style>{`
                @keyframes modalIn {
                    from {
                        opacity: 0;
                        transform: translateY(20px) scale(0.95);
                    }

                    to {
                        opacity: 1;
                        transform: translateY(0) scale(1);
                    }
                }
            `}</style>

        </div>
    );
}

// =========================
// ورودی مشترک
// =========================
function InputField({
    icon: Icon,
    name,
    placeholder,
    value,
    onChange,
    type = "text",
    disabled = false,
    autoComplete,
}) {
    return (
        <div className="relative">

            <Icon
                size={19}
                className="
                    absolute right-4 top-1/2
                    -translate-y-1/2 text-orange-500
                    pointer-events-none
                "
            />

            <input
                type={type}
                name={name}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                disabled={disabled}
                autoComplete={autoComplete}
                className="
                    w-full border border-gray-200 rounded-xl
                    py-3.5 pr-12 pl-4 bg-gray-50
                    text-[#102744] outline-none transition-all
                    placeholder:text-gray-400
                    focus:border-orange-500 focus:bg-white
                    focus:ring-4 focus:ring-orange-500/10
                    disabled:opacity-60
                "
            />

        </div>
    );
}
