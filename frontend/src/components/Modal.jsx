export default function Modal({ title, children, onClose }) {

    return (

        <div
            className="
            fixed
            inset-0
            bg-black/50
            flex
            items-center
            justify-center
            z-50
            p-4
            "
        >

            <div
                className="
                w-full
                max-w-6xl
                max-h-[90vh]
                bg-white
                rounded-3xl
                shadow-2xl
                overflow-hidden
                "
            >

                {/* Header */}

                <div
                    className="
                    flex
                    justify-between
                    items-center
                    px-6
                    py-4
                    border-b
                    bg-gradient-to-l
                    from-blue-900
                    to-cyan-600
                    text-white
                    "
                >

                    <h2 className="text-2xl font-bold">

                        {title}

                    </h2>

                    <button

                        onClick={onClose}

                        className="
                        w-10
                        h-10
                        rounded-full
                        bg-red-500
                        hover:bg-red-600
                        text-white
                        text-xl
                        "

                    >

                        ✕

                    </button>

                </div>

                {/* Body */}

                <div
                    className="
                    p-6
                    overflow-y-auto
                    max-h-[calc(90vh-80px)]
                    "
                >

                    {children}

                </div>

            </div>

        </div>

    );

}