export default function Input({
    title,
    name,
    value,
    onChange
}) {

    return (
        <div className="flex flex-col gap-2">

            <label className="
            text-sm
            font-bold
            text-slate-700
            ">
                {title}
            </label>


            <input
                name={name}
                value={value || ""}
                onChange={onChange}
                className="
                h-12
                rounded-xl
                border
                border-slate-300
                bg-slate-50
                px-4
                outline-none
                focus:ring-4
                focus:ring-blue-100
                "
            />

        </div>
    );
}