
import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
    User,
    Lock,
    Phone,
    CreditCard,
    UserPlus,
    LogIn,
    LogOut,
    Monitor,
    ShieldCheck,
    Plane,
    BadgeCheck
} from "lucide-react";

export default function Enrollment() {

    const navigate = useNavigate();

    const submittingRef = useRef(false);

    const [mode, setMode] = useState("login");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        firstname: "",
        lastname: "",
        national_code: "",
        mobile: "",
        username: "",
        password: "",
        confirm_password: "",
        need_person_profile: false
    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm(prev => ({
            ...prev,
            [name]: value
        }));

        setError("");
    };

    const changeMode = (newMode) => {
        if (loading) return;

        setMode(newMode);
        setError("");
    };

    // ثبت نام
    const register = async (e) => {

        e.preventDefault();

        if (submittingRef.current) return;

        if (
            !form.firstname.trim() ||
            !form.lastname.trim() ||
            !form.national_code.trim() ||
            !form.mobile.trim() ||
            !form.username.trim() ||
            !form.password ||
            !form.confirm_password
        ) {
            setError("لطفاً تمام فیلدها را تکمیل کنید.");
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
                "http://localhost:3000/api/auth/register",
                form
            );

            if (res.data.success) {

                if (form.need_person_profile) {

                    localStorage.setItem(
                        "personDraft",
                        JSON.stringify({
                            firstname: form.firstname,
                            lastname: form.lastname,
                            national_code: form.national_code,
                            mobile: form.mobile
                        })
                    );

                    navigate("/person-form");

                } else {

                    navigate("/home");

                }

            } else {

                setError(
                    res.data.message || "ثبت نام انجام نشد."
                );

            }

        } catch (err) {

            console.error("REGISTER ERROR:", err);

            setError(
                err.response?.data?.message ||
                "خطا در ثبت نام و ارتباط با سرور."
            );

        } finally {

            submittingRef.current = false;
            setLoading(false);

        }
    };

    // ورود
    const login = async (e) => {

        e.preventDefault();

        if (submittingRef.current) return;

        if (!form.username.trim() || !form.password) {
            setError("نام کاربری و رمز عبور را وارد کنید.");
            return;
        }

        submittingRef.current = true;
        setLoading(true);
        setError("");

        try {

           const res = await axios.post(
        "http://localhost:3000/api/auth/login",
        {
            username: form.username.trim(),
            password: form.password
        },
        {
            timeout: 10000
        }
            );

            if (res.data.success) {

                if (!res.data.token) {
                    setError("توکن ورود از سرور دریافت نشد.");
                    return;
                }

                localStorage.setItem(
                    "token",
                    res.data.token
                );

                if (res.data.user) {
                    localStorage.setItem(
                        "user",
                        JSON.stringify(res.data.user)
                    );
                }

                navigate("/home", { replace: true });

            } else {

                setError(
                    res.data.message ||
                    "نام کاربری یا رمز عبور اشتباه است."
                );

            }

        } catch (err) {

            console.error("LOGIN ERROR:", err);

            setError(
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
            className="
                min-h-screen
                flex
                items-center
                justify-center
                p-4
                relative
                overflow-hidden
                bg-gradient-to-br
                from-[#071326]
                via-[#102744]
                to-[#17395B]
            "
        >

            {/* پس زمینه تزئینی */}

            <div className="
                absolute
                -top-32
                -right-32
                w-96
                h-96
                rounded-full
                bg-orange-500/10
                blur-3xl
                pointer-events-none
            " />

            <div className="
                absolute
                -bottom-32
                -left-32
                w-96
                h-96
                rounded-full
                bg-blue-400/10
                blur-3xl
                pointer-events-none
            " />

            <div className="
                absolute
                inset-0
                bg-[radial-gradient(circle_at_top,rgba(249,115,22,.15),transparent_35%)]
                pointer-events-none
            " />

            {/* کارت اصلی */}

            <div className="
                relative
                w-full
                max-w-lg
                bg-white
                rounded-3xl
                shadow-2xl
                shadow-black/30
                overflow-hidden
            ">

                {/* نوار بالایی */}

                <div className="
                    h-2
                    bg-gradient-to-l
                    from-orange-400
                    via-orange-500
                    to-amber-400
                " />

                {/* هدر */}

                <div className="
                    bg-gradient-to-l
                    from-[#0B1930]
                    to-[#17395B]
                    text-white
                    text-center
                    py-8
                    px-5
                ">

                    <div className="
                        w-16
                        h-16
                        rounded-2xl
                        bg-orange-500
                        flex
                        items-center
                        justify-center
                        mx-auto
                        mb-4
                        shadow-lg
                        shadow-orange-500/30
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

                {/* تب های ورود و ثبت نام */}

                <div className="flex p-2 bg-[#EDF2F8]">

                    <button
                        type="button"
                        disabled={loading}
                        onClick={() => changeMode("login")}
                        className={`
                            flex-1
                            py-3
                            rounded-xl
                            font-bold
                            flex
                            items-center
                            justify-center
                            gap-2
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
                            flex-1
                            py-3
                            rounded-xl
                            font-bold
                            flex
                            items-center
                            justify-center
                            gap-2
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

                {/* محتوای فرم */}

                <div className="p-6 sm:p-8">

                    <div className="text-center mb-6">

                        <div className="
                            w-12
                            h-12
                            rounded-xl
                            bg-orange-50
                            flex
                            items-center
                            justify-center
                            mx-auto
                            mb-3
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
                                ? "اطلاعات ورود خود را وارد کنید"
                                : "اطلاعات موردنیاز را تکمیل کنید"}

                        </p>

                    </div>

                    <form
                        onSubmit={mode === "login" ? login : register}
                        className="space-y-4"
                    >

                        {/* اطلاعات شخصی ثبت نام */}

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

                                <InputField
                                    icon={CreditCard}
                                    name="national_code"
                                    placeholder="کد ملی"
                                    value={form.national_code}
                                    onChange={handleChange}
                                    disabled={loading}
                                />

                                <InputField
                                    icon={Phone}
                                    name="mobile"
                                    placeholder="شماره موبایل"
                                    value={form.mobile}
                                    onChange={handleChange}
                                    disabled={loading}
                                />

                                {/* انتخاب نوع حساب */}

                                <div className="pt-3 space-y-3">

                                    <h3 className="
                                        font-black
                                        text-[#102744]
                                        text-base
                                    ">

                                        نوع حساب کاربری

                                    </h3>

                                    {/* کاربر سامانه */}

                                    <button
                                        type="button"
                                        disabled={loading}
                                        onClick={() =>
                                            setForm(prev => ({
                                                ...prev,
                                                need_person_profile: false
                                            }))
                                        }
                                        className={`
                                            w-full
                                            text-right
                                            rounded-2xl
                                            border-2
                                            p-4
                                            transition-all
                                            ${
                                                !form.need_person_profile
                                                    ? "border-[#17395B] bg-[#EDF2F8] shadow-md"
                                                    : "border-gray-200 hover:border-[#17395B]/50"
                                            }
                                        `}
                                    >

                                        <div className="flex items-center gap-3">

                                            <div className="
                                                w-12
                                                h-12
                                                rounded-xl
                                                bg-[#102744]
                                                flex
                                                items-center
                                                justify-center
                                                shrink-0
                                            ">

                                                <Monitor
                                                    size={25}
                                                    className="text-orange-400"
                                                />

                                            </div>

                                            <div className="flex-1">

                                                <h4 className="font-bold text-[#102744]">

                                                    فقط کاربر سامانه

                                                </h4>

                                                <p className="text-xs text-gray-500 mt-1">

                                                    بدون نیاز به کارت تردد

                                                </p>

                                            </div>

                                            <div className={`
                                                w-5
                                                h-5
                                                rounded-full
                                                border-2
                                                flex
                                                items-center
                                                justify-center
                                                ${
                                                    !form.need_person_profile
                                                        ? "border-orange-500"
                                                        : "border-gray-300"
                                                }
                                            `}>

                                                {!form.need_person_profile && (
                                                    <div className="
                                                        w-2.5
                                                        h-2.5
                                                        rounded-full
                                                        bg-orange-500
                                                    " />
                                                )}

                                            </div>

                                        </div>

                                    </button>

                                    {/* نیاز به کارت تردد */}

                                    <button
                                        type="button"
                                        disabled={loading}
                                        onClick={() =>
                                            setForm(prev => ({
                                                ...prev,
                                                need_person_profile: true
                                            }))
                                        }
                                        className={`
                                            w-full
                                            text-right
                                            rounded-2xl
                                            border-2
                                            p-4
                                            transition-all
                                            ${
                                                form.need_person_profile
                                                    ? "border-orange-500 bg-orange-50 shadow-md"
                                                    : "border-gray-200 hover:border-orange-300"
                                            }
                                        `}
                                    >

                                        <div className="flex items-center gap-3">

                                            <div className="
                                                w-12
                                                h-12
                                                rounded-xl
                                                bg-orange-500
                                                flex
                                                items-center
                                                justify-center
                                                shrink-0
                                            ">

                                                <BadgeCheck
                                                    size={25}
                                                    className="text-white"
                                                />

                                            </div>

                                            <div className="flex-1">

                                                <h4 className="font-bold text-[#102744]">

                                                    نیاز به کارت تردد دارم

                                                </h4>

                                                <p className="text-xs text-gray-500 mt-1">

                                                    ایجاد پروفایل پرسنلی و تکمیل اطلاعات

                                                </p>

                                            </div>

                                            <div className={`
                                                w-5
                                                h-5
                                                rounded-full
                                                border-2
                                                flex
                                                items-center
                                                justify-center
                                                ${
                                                    form.need_person_profile
                                                        ? "border-orange-500"
                                                        : "border-gray-300"
                                                }
                                            `}>

                                                {form.need_person_profile && (
                                                    <div className="
                                                        w-2.5
                                                        h-2.5
                                                        rounded-full
                                                        bg-orange-500
                                                    " />
                                                )}

                                            </div>

                                        </div>

                                    </button>

                                </div>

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

                        {/* پیام خطا */}

                        {error && (

                            <div className="
                                bg-red-50
                                border
                                border-red-200
                                text-red-700
                                rounded-xl
                                p-3
                                text-sm
                            ">

                                {error}

                            </div>

                        )}

                        {/* دکمه ارسال */}

                        <button
                            type="submit"
                            disabled={loading}
                            className="
                                w-full
                                py-4
                                rounded-xl
                                font-black
                                text-white
                                flex
                                items-center
                                justify-center
                                gap-2
                                transition-all
                                bg-gradient-to-l
                                from-orange-500
                                to-orange-600
                                hover:from-orange-600
                                hover:to-orange-700
                                shadow-lg
                                shadow-orange-500/25
                                active:scale-[0.98]
                                disabled:opacity-60
                                disabled:cursor-not-allowed
                            "
                        >

                            {loading ? (

                                <>
                                    <span className="
                                        w-5
                                        h-5
                                        border-2
                                        border-white/40
                                        border-t-white
                                        rounded-full
                                        animate-spin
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

                    {/* پایین فرم */}

                    <div className="
                        mt-6
                        pt-5
                        border-t
                        border-gray-100
                        text-center
                    ">

                        <p className="text-xs text-gray-400">

                            سامانه هوشمند مدیریت تردد و کنترل دسترسی

                        </p>

                    </div>

                </div>

            </div>

        </div>

    );

}


// کامپوننت ورودی مشترک

function InputField({
    icon: Icon,
    name,
    placeholder,
    value,
    onChange,
    type = "text",
    disabled = false,
    autoComplete
}) {

    return (

        <div className="relative">

            <Icon
                size={19}
                className="
                    absolute
                    right-4
                    top-1/2
                    -translate-y-1/2
                    text-orange-500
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
                    w-full
                    border
                    border-gray-200
                    rounded-xl
                    py-3.5
                    pr-12
                    pl-4
                    bg-gray-50
                    text-[#102744]
                    outline-none
                    transition-all
                    placeholder:text-gray-400
                    focus:border-orange-500
                    focus:bg-white
                    focus:ring-4
                    focus:ring-orange-500/10
                    disabled:opacity-60
                "
            />

        </div>

    );

}
