import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function Login() {

    const navigate = useNavigate();

    const [form, setForm] = useState({
        username: "",
        password: ""
    });

    const [error, setError] = useState("");

    const handleChange = (e) => {

        setForm({
            ...form,
            [e.target.name]: e.target.value
        });

    };

    const login = async (e) => {

        e.preventDefault();

        setError("");

        try {

         const res = await axios.post(
    "http://localhost:3000/api/auth/login",
    form
);

        localStorage.setItem("token", res.data.token);
localStorage.setItem("role", res.data.user.role);

if (res.data.user.role === "admin") {
  
    navigate("/home");
} else {
    navigate("/adminnnn");
}
        } catch (err) {

        
            setError("نام کاربری یا رمز عبور اشتباه است.");
        

        }

    };

   return (

<div
    className="min-h-screen flex items-center justify-center bg-cover bg-center"
    style={{
        backgroundImage:
            "linear-gradient(rgba(8,15,30,.75),rgba(15,25,40,.85)),url('https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=1920')"
    }}
>

    <form
        onSubmit={login}
        className="
        w-[420px]
        bg-white/10
        backdrop-blur-xl
        border
        border-white/20
        rounded-3xl
        shadow-2xl
        p-10
        "
    >

        <div className="text-center mb-8">

            <div
                className="
                w-24
                h-24
                rounded-full
                bg-blue-900
                flex
                items-center
                justify-center
                text-5xl
                mx-auto
                shadow-lg
                "
            >
                ✈️
            </div>

            <h1 className="text-white text-3xl font-bold mt-5">
                سامانه مدیریت تردد
            </h1>

            <p className="text-slate-300 mt-2">
                فرودگاه بین المللی کیش
            </p>

        </div>

        <input
            type="text"
            name="username"
            placeholder="نام کاربری"
            value={form.username}
            onChange={handleChange}
            className="
            w-full
            mb-4
            p-4
            rounded-xl
            bg-white/20
            text-white
            placeholder:text-slate-300
            outline-none
            border
            border-white/20
            "
        />

        <input
            type="password"
            name="password"
            placeholder="رمز عبور"
            value={form.password}
            onChange={handleChange}
            className="
            w-full
            mb-5
            p-4
            rounded-xl
            bg-white/20
            text-white
            placeholder:text-slate-300
            outline-none
            border
            border-white/20
            "
        />

        {error && (

            <div className="bg-red-600 text-white rounded-lg p-3 mb-4 text-center">

                {error}

            </div>

        )}

        <button
            type="submit"
            className="
            w-full
            py-4
            rounded-xl
            bg-gradient-to-r
            from-blue-700
            to-cyan-500
            text-white
            font-bold
            text-lg
            hover:scale-105
            duration-300
            shadow-xl
            "
        >
            ورود به سامانه
        </button>

        <div className="text-center mt-8 text-slate-300 text-sm">

            Airport Access Control System

            <br />

            Version 1.0

        </div>

    </form>

</div>

);

}

export default Login;