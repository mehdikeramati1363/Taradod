import { useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";

function Login() {

    const navigate = useNavigate();

    const [username, setUsername] = useState("");

    const [password, setPassword] = useState("");

    const login = async () => {

        try {

            const res = await api.post("/login", {

                username,
                password

            });

            if (res.data.success) {

                localStorage.setItem("token", res.data.token);

                navigate("/home");

            }

            else {

                alert("نام کاربری یا رمز عبور اشتباه است.");

            }

        } catch (err) {

            console.log(err);

        }

    };

    return (

        <div className="flex items-center justify-center h-screen">

            <div className="w-96 bg-white shadow-lg rounded-lg p-6">

                <h2 className="text-2xl mb-5 font-bold">
                    ورود
                </h2>

                <input
                    className="border p-2 w-full mb-3"
                    placeholder="نام کاربری"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                />

                <input
                    className="border p-2 w-full mb-3"
                    type="password"
                    placeholder="رمز عبور"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <button
                    onClick={login}
                    className="bg-blue-600 text-white p-2 rounded w-full"
                >
                    ورود
                </button>

            </div>

        </div>

    );

}

export default Login;