import DatePickerModule from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";

const DatePicker = DatePickerModule.default;

export default function PersianDatePicker({
    title,
    value,
    onChange
}) {

    return (

        <div className="flex flex-col gap-2 w-full">

            {title && (
                <label className="text-sm font-bold text-slate-700">
                    {title}
                </label>
            )}

            <DatePicker
                value={value}
                onChange={(date) => {
                    onChange(date);
                }}
                calendar={persian}
                locale={persian_fa}
                format="YYYY/MM/DD"
                portal
                inputClass="
                w-full
                h-12
                rounded-xl
                border
                border-slate-300
                px-4
                text-right
                focus:ring-2
                focus:ring-blue-500
                "
            />

        </div>

    );
}