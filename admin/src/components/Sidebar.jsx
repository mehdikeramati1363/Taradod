export default function Sidebar() {


    return (

        <aside
        className="
        fixed
        right-0
        top-0
        h-screen
        w-fu
        bg-gradient-to-b
        from-slate-900
        to-blue-900
        text-white
        shadow-2xl
        "
        >


            {/* Logo */}

            <div
            className="
            p-6
            border-b
            border-white/20
            "
            >

                <h1 className="text-2xl font-bold">
                    ✈️ داشبورد مدیریتی 
                </h1>

                <p className="text-sm text-blue-200 mt-2">
                    مدیریت سامانه تردد
                </p>

            </div>



            {/* Menu */}

            <nav className="p-4 space-y-3">


                <a
                className="
                flex
                items-center
                gap-3
                p-3
                rounded-xl
                bg-white/10
                hover:bg-white/20
                transition
                "
                >

                    🏠
                    <span>
                        داشبورد
                    </span>

                </a>




                <a
                className="
                flex
                items-center
                gap-3
                p-3
                rounded-xl
                hover:bg-white/20
                transition
                "
                >

                    👥
                    <span>
                        پرسنل
                    </span>

                </a>




                <a
                className="
                flex
                items-center
                gap-3
                p-3
                rounded-xl
                hover:bg-white/20
                transition
                "
                >

                    🚗
                    <span>
                        خودروها
                    </span>

                </a>




                <a
                className="
                flex
                items-center
                gap-3
                p-3
                rounded-xl
                hover:bg-white/20
                transition
                "
                >

                    📄
                    <span>
                        مدارک
                    </span>

                </a>




                <a
                className="
                flex
                items-center
                gap-3
                p-3
                rounded-xl
                hover:bg-white/20
                transition
                "
                >

                    🎫
                    <span>
                        کارت تردد
                    </span>

                </a>




                <a
                className="
                flex
                items-center
                gap-3
                p-3
                rounded-xl
                hover:bg-white/20
                transition
                "
                >

                    📊
                    <span>
                        گزارشات
                    </span>

                </a>



            </nav>



            {/* Footer */}

            <div
            className="
            absolute
            bottom-0
            w-full
            p-4
            border-t
            border-white/20
            text-sm
            text-blue-200
            "
            >

        توسعه و راه اندازی بخش فن اوری اطلاعت فرودگاه کیش 

            </div>


        </aside>

    );

}