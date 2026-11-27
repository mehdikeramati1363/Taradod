export default function SectionTitle({children}) {

    return (
        <h2
            className="
            text-xl
            font-bold
            text-slate-700
            border-r-4
            border-blue-600
            pr-3
            mb-5
            "
        >
            {children}
        </h2>
    );
}