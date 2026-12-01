
import { useState } from "react";

import {
    LayoutDashboard,
    Users,
    UserRound,
    CarFront,
    Settings,
    FileText,
    Eye,
    ChevronDown,
    LogOut,
    Plane,
    ShieldCheck,
    PanelRightClose
} from "lucide-react";

export default function Sidebar({
    activeSection = "persons",
    onNavigate,
    onLogout
}) {
    const [showViewMenu, setShowViewMenu] = useState(true);

    const viewItems = [
        {
            id: "persons",
            title: "مدیریت پرسنل",
            subtitle: "مشاهده اطلاعات اشخاص",
            icon: UserRound
        },
        {
            id: "vehicles",
            title: "مدیریت خودروها",
            subtitle: "مشاهده خودروهای ثبت‌شده",
            icon: CarFront
        },
        {
            id: "equipments",
            title: "مدیریت تجهیزات",
            subtitle: "مشاهده تجهیزات ثبت‌شده",
            icon: Settings
        },
        {
            id: "documents",
            title: "مدیریت مدارک",
            subtitle: "مشاهده اسناد و مدارک",
            icon: FileText
        }
    ];

    const isActive = (id) => activeSection === id;

    return (
        <aside
            dir="rtl"
            className="
                fixed right-0 top-0 z-40
                w-72 h-screen
                flex flex-col
                bg-gradient-to-b
                from-slate-950 via-blue-950 to-slate-900
                text-white
                shadow-2xl
                border-l border-white/10
            "
        >
            {/* سربرگ */}
            <div className="px-5 pt-7 pb-6 border-b border-white/10">

                <div className="flex items-center gap-3">

                    <div className="
                        w-12 h-12 rounded-2xl
                        bg-gradient-to-br from-cyan-400 to-blue-600
                        flex items-center justify-center
                        shadow-lg shadow-cyan-500/20
                    ">
                        <Plane size={27} className="text-white" />
                    </div>

                    <div>
                        <h1 className="font-black text-lg">
                            مدیریت تردد
                        </h1>

                        <p className="text-xs text-blue-200 mt-1">
                            فرودگاه بین‌المللی کیش
                        </p>
                    </div>

                </div>

                <div className="
                    mt-5 flex items-center gap-2
                    rounded-xl bg-white/5
                    border border-white/10
                    px-3 py-2.5
                ">
                    <ShieldCheck size={17} className="text-cyan-400" />

                    <span className="text-xs text-blue-100">
                        سامانه کنترل دسترسی
                    </span>

                    <span className="
                        mr-auto w-2 h-2 rounded-full
                        bg-emerald-400
                    " />
                </div>

            </div>

            {/* منو */}
            <nav className="flex-1 overflow-y-auto px-4 py-6">

                <p className="
                    text-[11px] font-bold
                    text-blue-300/70
                    px-3 mb-3
                ">
                    منوی اصلی
                </p>

                {/* داشبورد */}
                <button
                    type="button"
                    onClick={() => onNavigate?.("dashboard")}
                    className={`
                        w-full flex items-center gap-3
                        px-4 py-3.5 mb-2
                        rounded-xl transition-all duration-200
                        ${
                            isActive("dashboard")
                                ? "bg-cyan-500 text-white shadow-lg shadow-cyan-900/30"
                                : "text-blue-100 hover:bg-white/10"
                        }
                    `}
                >
                    <LayoutDashboard size={21} />
                    <span className="font-semibold text-sm">
                        داشبورد
                    </span>
                </button>

                {/* عنوان مشاهده */}
                <button
                    type="button"
                    onClick={() => setShowViewMenu(!showViewMenu)}
                    className="
                        w-full flex items-center justify-between
                        px-4 py-3.5 mt-2
                        rounded-xl
                        text-blue-100
                        hover:bg-white/10
                        transition
                    "
                >
                    <span className="flex items-center gap-3">
                        <Eye size={21} />
                        <span className="font-semibold text-sm">
                            مشاهده اطلاعات
                        </span>
                    </span>

                    <ChevronDown
                        size={18}
                        className={`
                            transition-transform duration-300
                            ${showViewMenu ? "rotate-180" : ""}
                        `}
                    />
                </button>

                {/* زیرمنو */}
                <div
                    className={`
                        grid transition-all duration-300
                        ${
                            showViewMenu
                                ? "grid-rows-[1fr] opacity-100"
                                : "grid-rows-[0fr] opacity-0"
                        }
                    `}
                >
                    <div className="overflow-hidden">
                        <div className="
                            mr-5 mt-2 pr-3
                            border-r border-cyan-500/40
                            space-y-2
                        ">

                            {viewItems.map((item) => {
                                const Icon = item.icon;
                                const active = isActive(item.id);

                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => onNavigate?.(item.id)}
                                        className={`
                                            group w-full
                                            flex items-center gap-3
                                            p-3 rounded-xl
                                            text-right
                                            transition-all duration-200
                                            ${
                                                active
                                                    ? "bg-gradient-to-l from-cyan-500/25 to-blue-500/20 border border-cyan-400/30 text-white"
                                                    : "text-blue-200 hover:bg-white/10 hover:text-white border border-transparent"
                                            }
                                        `}
                                    >
                                        <div className={`
                                            w-9 h-9 rounded-lg
                                            flex items-center justify-center
                                            transition
                                            ${
                                                active
                                                    ? "bg-cyan-500 text-white"
                                                    : "bg-white/5 text-cyan-300 group-hover:bg-white/15"
                                            }
                                        `}>
                                            <Icon size={19} />
                                        </div>

                                        <div className="flex-1">
                                            <p className="text-sm font-bold">
                                                {item.title}
                                            </p>

                                            <p className={`
                                                text-[10px] mt-1
                                                ${active ? "text-cyan-200" : "text-blue-300/60"}
                                            `}>
                                                {item.subtitle}
                                            </p>
                                        </div>

                                        {active && (
                                            <span className="
                                                w-1.5 h-7 rounded-full
                                                bg-cyan-400
                                            " />
                                        )}
                                    </button>
                                );
                            })}

                        </div>
                    </div>
                </div>

            </nav>

            {/* پایین سایدبار */}
            <div className="p-4 border-t border-white/10">

                <div className="
                    rounded-xl p-3 mb-3
                    bg-white/5 border border-white/10
                ">
                    <div className="flex items-center gap-2">
                        <div className="
                            w-9 h-9 rounded-full
                            bg-blue-500/20
                            flex items-center justify-center
                        ">
                            <Users size={18} className="text-cyan-300" />
                        </div>

                        <div>
                            <p className="text-sm font-bold">
                                پنل اپراتوری
                            </p>
                            <p className="text-[10px] text-blue-300">
                                نسخه ۱.۰ سامانه
                            </p>
                        </div>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onLogout}
                    className="
                        w-full flex items-center gap-3
                        px-4 py-3 rounded-xl
                        text-red-300
                        hover:bg-red-500/15
                        hover:text-red-200
                        transition
                    "
                >
                    <LogOut size={20} />
                    <span className="text-sm font-bold">
                        خروج از سامانه
                    </span>
                </button>

            </div>
        </aside>
    );
}
