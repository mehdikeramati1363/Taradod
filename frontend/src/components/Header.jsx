import {
    UserCircle,
    LogOut,
    Bell,
    Plane,
    ShieldCheck,
    Clock3
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
export default function Header() {





       const navigate = useNavigate();

   const handleLogout = async () => {

    const result = await Swal.fire({

        title: "خروج از سامانه",

        text: "آیا مطمئن هستید که می‌خواهید از سامانه خارج شوید؟",

        icon: "warning",

        showCancelButton: true,

        confirmButtonText: "بله، خروج",

        cancelButtonText: "انصراف",

        confirmButtonColor: "#d33",

        cancelButtonColor: "#3085d6"

    });

    if (result.isConfirmed) {

        localStorage.clear();

        navigate("/");

    }

};

    return (

        <header
            dir="rtl"
            className="
            w-full
            rounded-3xl
            bg-gradient-to-l
            from-slate-900
            via-blue-900
            to-cyan-700
            shadow-2xl
            text-white
            overflow-hidden
            "
        >

            <div
                className="
                flex
                flex-col
                lg:flex-row
                justify-between
                items-center
                gap-6
                px-6
                py-5
                "
            >

                {/* لوگو */}

                <div
                    className="
                    flex
                    items-center
                    gap-4
                    "
                >

                    <div
                        className="
                        w-16
                        h-16
                        rounded-2xl
                        bg-white/15
                        backdrop-blur-md
                        flex
                        items-center
                        justify-center
                        "
                    >

                        <Plane size={34} />

                    </div>

                    <div>

                        <h1
                            className="
                            text-2xl
                            font-extrabold
                            tracking-wide
                            "
                        >

                            سامانه مدیریت تردد فرودگاه

                        </h1>

                        <p
                            className="
                            text-cyan-100
                            text-sm
                            mt-1
                            "
                        >

                            Airport Access Control System

                        </p>

                    </div>

                </div>

                {/* وسط */}

                <div
                    className="
                    flex
                    flex-wrap
                    justify-center
                    gap-4
                    "
                >

                    <div
                        className="
                        bg-white/10
                        backdrop-blur-md
                        rounded-xl
                        px-5
                        py-3
                        flex
                        items-center
                        gap-2
                        "
                    >

                        <ShieldCheck size={20} />

                        سیستم فعال

                    </div>

                    <div
                        className="
                        bg-white/10
                        backdrop-blur-md
                        rounded-xl
                        px-5
                        py-3
                        flex
                        items-center
                        gap-2
                        "
                    >

                        <Clock3 size={20} />

                        {new Date().toLocaleDateString("fa-IR")}

                    </div>

                </div>

                {/* کاربر */}

                <div
                    className="
                    flex
                    items-center
                    gap-4
                    "
                >

                    <button
                        className="
                        relative
                        p-3
                        rounded-full
                        bg-white/10
                        hover:bg-white/20
                        transition
                        "
                    >

                        <Bell size={24} />

                        <span
                            className="
                            absolute
                            top-2
                            right-2
                            w-2.5
                            h-2.5
                            bg-red-500
                            rounded-full
                            "
                        />

                    </button>

                    <div
                        className="
                        flex
                        items-center
                        gap-3
                        "
                    >

                        <UserCircle
                            size={48}
                            className="text-cyan-300"
                        />

                        <div>

                            <h3 className="font-bold">

                                مدیر سیستم

                            </h3>

                            <p
                                className="
                                text-xs
                                text-cyan-100
                                "
                            >

                                Airport Administrator

                            </p>

                        </div>

                    </div>

                    <button
             onClick={handleLogout}
                        className="
                        flex
                        items-center
                        gap-2
                        px-5
                        py-3
                        rounded-xl
                        bg-red-600
                        hover:bg-red-700
                        transition
                        "
                    >

                        <LogOut size={20} />

                        خروج

                    </button>

                </div>

            </div>

        </header>

    );

}