
import { useState } from "react";

import {
    UserRound,
    Users,
    Crown,
    X,
    Eye,
    Copy
} from "lucide-react";


// =====================================================
// تنظیمات سرور
// =====================================================

// در صورت تغییر آدرس Backend، این مقدار را تغییر بده.
const SERVER_URL = "http://localhost:3000";

const DEFAULT_PHOTO = "/default-user.png";


// =====================================================
// ساخت آدرس تصویر شخص
// =====================================================

function getPhotoUrl(person) {

    if (!person) {
        return DEFAULT_PHOTO;
    }

    const image = person.documents?.find((doc) => {

        const fileType = doc.file_type || doc.mimetype || "";

        return (
            fileType.startsWith("image/") &&
            doc.file_path
        );

    });

    // در صورت نبود تصویر
    if (!image) {

        if (person.photo) {

            if (person.photo.startsWith("http")) {
                return person.photo;
            }

            return `${SERVER_URL}/${person.photo.replace(/^\/+/, "")}`;

        }

        return DEFAULT_PHOTO;

    }

    // تصویر با آدرس کامل
    if (image.file_path.startsWith("http")) {
        return image.file_path;
    }

    // ساخت آدرس تصویر از مسیر ذخیره‌شده
    return `${SERVER_URL}/${image.file_path.replace(/^\/+/, "")}`;

}


// =====================================================
// نمایش مقدار خالی
// =====================================================

function displayValue(value) {

    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return "ثبت نشده";
    }

    return value;

}


// =====================================================
// کامپوننت اصلی
// =====================================================

export default function PersonTable({

    persons = [],

    onSelect

}) {

    const [detailPerson, setDetailPerson] = useState(null);


    // =================================================
    // بستن پنجره جزئیات
    // =================================================

    const closeDetails = () => {

        setDetailPerson(null);

    };


    // =================================================
    // اطلاعات پرونده شخص
    // =================================================

    const fields = [

        ["نام", detailPerson?.firstname],

        ["نام خانوادگی", detailPerson?.lastname],

        ["نام پدر", detailPerson?.fathername],

        ["کد ملی", detailPerson?.national_code],

        ["تابعیت", detailPerson?.nationality],

        ["مذهب", detailPerson?.religion],

        ["تحصیلات", detailPerson?.education],

        ["تاریخ تولد", detailPerson?.birth_date],

        ["کد پستی", detailPerson?.postal_code],

        ["محل کار", detailPerson?.workplace],

        ["محل سکونت", detailPerson?.residence],

        ["شناسه شخص", detailPerson?.id],

        ["شناسه درخواست", detailPerson?.request_id],

        ["شناسه گروه", detailPerson?.group_uuid],

        [
            "وضعیت گروهی",
            detailPerson?.is_leader
                ? "سرگروه"
                : "عضو گروه"
        ]

    ];


    // =================================================
    // انتخاب شخص
    // =================================================

    const selectPerson = (person) => {

        onSelect?.(person);

    };


    // =================================================
    // کپی شناسه گروه
    // =================================================

    const copyGroupUuid = async (uuid) => {

        if (!uuid) {
            return;
        }

        try {

            await navigator.clipboard.writeText(uuid);

        } catch (error) {

            console.error(
                "COPY GROUP UUID ERROR:",
                error
            );

        }

    };


    // =================================================
    // UI
    // =================================================

    return (

        <>

            {/* =================================================
                جدول اشخاص
            ================================================= */}

            <div className="
                w-full
                mt-6
                bg-white
                rounded-2xl
                shadow-lg
                overflow-hidden
            ">


                {/* عنوان جدول */}

                <div className="
                    bg-blue-700
                    text-white
                    p-5
                    flex
                    items-center
                    justify-between
                    gap-3
                ">

                    <div className="
                        flex
                        items-center
                        gap-3
                    ">

                        <Users size={25} />

                        <div>

                            <h2 className="text-xl font-bold">
                                لیست اشخاص
                            </h2>

                            <p className="
                                text-blue-100
                                text-xs
                                mt-1
                            ">
                                مدیریت اعضای گروه‌های پرسنلی
                            </p>

                        </div>

                    </div>


                    <span className="
                        bg-white/20
                        px-4
                        py-2
                        rounded-xl
                        text-sm
                        font-bold
                    ">

                        {persons.length} نفر

                    </span>

                </div>


                {/* جدول */}

                <div className="overflow-x-auto">

                    <table className="
                        w-full
                        text-right
                        border-collapse
                        min-w-[1200px]
                    ">


                        {/* سرستون */}

                        <thead>

                            <tr className="
                                bg-gray-100
                                border-b
                                text-gray-700
                            ">

                                {[
                                    "ردیف",
                                    "تصویر",
                                    "نام",
                                    "نام خانوادگی",
                                    "نام پدر",
                                    "کد ملی",
                                    "تابعیت",
                                    "محل کار",
                                    "شناسه گروه",
                                    "نقش گروه",
                                    "عملیات"
                                ].map((title) => (

                                    <th
                                        key={title}
                                        className="
                                            p-4
                                            whitespace-nowrap
                                            text-sm
                                            font-bold
                                        "
                                    >

                                        {title}

                                    </th>

                                ))}

                            </tr>

                        </thead>


                        {/* بدنه جدول */}

                        <tbody>

                            {persons.length === 0 ? (

                                <tr>

                                    <td
                                        colSpan={11}
                                        className="
                                            p-12
                                            text-center
                                            text-gray-400
                                        "
                                    >

                                        <Users
                                            size={42}
                                            className="
                                                mx-auto
                                                mb-4
                                                opacity-40
                                            "
                                        />

                                        <p className="font-bold">
                                            اطلاعاتی برای نمایش وجود ندارد
                                        </p>

                                    </td>

                                </tr>

                            ) : (

                                persons.map((person, index) => (

                                    <tr
                                        key={person.id || index}
                                        onClick={() => selectPerson(person)}
                                        onContextMenu={(event) => {

                                            event.preventDefault();

                                            setDetailPerson(person);

                                        }}
                                        className="
                                            border-b
                                            hover:bg-blue-50
                                            cursor-pointer
                                            transition
                                            duration-200
                                        "
                                    >


                                        {/* ردیف */}

                                        <td className="p-3">
                                            {index + 1}
                                        </td>


                                        {/* تصویر */}

                                        <td className="p-3">

                                            <img
                                                src={getPhotoUrl(person)}
                                                alt={`${person.firstname || ""} ${person.lastname || ""}`}
                                                loading="lazy"
                                                decoding="async"
                                                width="256"
                                                height="256"
                                                className="
                                                    w-16
                                                    h-16
                                                    rounded-xl
                                                    object-cover
                                                    object-center
                                                    border-2
                                                    border-gray-200
                                                    shadow-md
                                                    bg-gray-100
                                                    transition
                                                    duration-300
                                                    hover:scale-110
                                                "
                                                style={{
                                                    filter: `
                                                        contrast(1.08)
                                                        brightness(1.03)
                                                        saturate(1.06)
                                                    `
                                                }}
                                                onError={(event) => {

                                                    event.currentTarget.onerror = null;

                                                    event.currentTarget.src = DEFAULT_PHOTO;

                                                }}
                                            />

                                        </td>


                                        {/* نام */}

                                        <td className="
                                            p-3
                                            whitespace-nowrap
                                            font-medium
                                        ">

                                            {displayValue(person.firstname)}

                                        </td>


                                        {/* نام خانوادگی */}

                                        <td className="
                                            p-3
                                            whitespace-nowrap
                                            font-medium
                                        ">

                                            {displayValue(person.lastname)}

                                        </td>


                                        {/* نام پدر */}

                                        <td className="p-3">
                                            {displayValue(person.fathername)}
                                        </td>


                                        {/* کد ملی */}

                                        <td className="p-3">
                                            {displayValue(person.national_code)}
                                        </td>


                                        {/* تابعیت */}

                                        <td className="p-3">
                                            {displayValue(person.nationality)}
                                        </td>


                                        {/* محل کار */}

                                        <td className="p-3">
                                            {displayValue(person.workplace)}
                                        </td>


                                        {/* شناسه گروه */}

                                        <td className="p-3">

                                            {person.group_uuid ? (

                                                <div className="
                                                    flex
                                                    items-center
                                                    gap-2
                                                ">

                                                    <span className="
                                                        text-xs
                                                        font-mono
                                                        text-blue-800
                                                        bg-blue-50
                                                        px-2
                                                        py-1
                                                        rounded-lg
                                                        max-w-[160px]
                                                        truncate
                                                    ">

                                                        {person.group_uuid}

                                                    </span>

                                                    <button
                                                        type="button"
                                                        title="کپی شناسه گروه"
                                                        onClick={(event) => {

                                                            event.stopPropagation();

                                                            copyGroupUuid(person.group_uuid);

                                                        }}
                                                        className="
                                                            p-1.5
                                                            rounded-lg
                                                            hover:bg-blue-100
                                                            text-blue-700
                                                        "
                                                    >

                                                        <Copy size={15} />

                                                    </button>

                                                </div>

                                            ) : (

                                                <span className="
                                                    text-red-500
                                                    text-xs
                                                ">
                                                    بدون گروه
                                                </span>

                                            )}

                                        </td>


                                        {/* نقش گروه */}

                                        <td className="p-3">

                                            {person.is_leader ? (

                                                <span className="
                                                    inline-flex
                                                    items-center
                                                    gap-1.5
                                                    px-3
                                                    py-1.5
                                                    rounded-lg
                                                    bg-amber-100
                                                    text-amber-800
                                                    text-xs
                                                    font-bold
                                                    whitespace-nowrap
                                                ">

                                                    <Crown size={15} />

                                                    سرگروه

                                                </span>

                                            ) : (

                                                <span className="
                                                    inline-flex
                                                    items-center
                                                    gap-1.5
                                                    px-3
                                                    py-1.5
                                                    rounded-lg
                                                    bg-gray-100
                                                    text-gray-600
                                                    text-xs
                                                    font-medium
                                                    whitespace-nowrap
                                                ">

                                                    <UserRound size={15} />

                                                    عضو گروه

                                                </span>

                                            )}

                                        </td>


                                        {/* عملیات */}

                                        <td className="p-3">

                                            <button
                                                type="button"
                                                onClick={(event) => {

                                                    event.stopPropagation();

                                                    setDetailPerson(person);

                                                }}
                                                className="
                                                    flex
                                                    items-center
                                                    gap-2
                                                    px-3
                                                    py-2
                                                    rounded-lg
                                                    bg-blue-50
                                                    text-blue-700
                                                    hover:bg-blue-100
                                                    transition
                                                    text-sm
                                                    whitespace-nowrap
                                                "
                                            >

                                                <Eye size={16} />

                                                پرونده

                                            </button>

                                        </td>

                                    </tr>

                                ))

                            )}

                        </tbody>

                    </table>

                </div>


                {/* راهنمای جدول */}

                <div className="
                    p-4
                    bg-gray-50
                    border-t
                    text-xs
                    text-gray-500
                ">

                    برای انتخاب شخص روی ردیف کلیک کنید.
                    برای مشاهده سریع پرونده نیز از دکمه پرونده استفاده کنید.

                </div>

            </div>


            {/* =================================================
                پنجره جزئیات شخص
            ================================================= */}

            {detailPerson && (

                <div
                    className="
                        fixed
                        inset-0
                        z-[100]
                        bg-black/60
                        flex
                        items-center
                        justify-center
                        p-4
                    "
                    onClick={closeDetails}
                    dir="rtl"
                >


                    {/* محتوای پنجره */}

                    <div
                        className="
                            bg-white
                            w-full
                            max-w-5xl
                            max-h-[90vh]
                            overflow-y-auto
                            rounded-2xl
                            shadow-2xl
                        "
                        onClick={(event) => event.stopPropagation()}
                    >


                        {/* سربرگ */}

                        <div className="
                            bg-blue-800
                            text-white
                            p-5
                            flex
                            items-center
                            justify-between
                            sticky
                            top-0
                            z-10
                        ">

                            <div>

                                <h2 className="text-xl font-bold">
                                    پرونده مشخصات شخص
                                </h2>

                                <p className="
                                    text-blue-100
                                    text-xs
                                    mt-2
                                ">
                                    اطلاعات هویتی و عضویت گروهی
                                </p>

                            </div>


                            <button
                                type="button"
                                onClick={closeDetails}
                                className="
                                    p-2
                                    rounded-xl
                                    hover:bg-white/20
                                    transition
                                "
                            >

                                <X size={25} />

                            </button>

                        </div>


                        {/* اطلاعات اصلی */}

                        <div className="p-6">


                            {/* مشخصات فرد */}

                            <div className="
                                flex
                                flex-col
                                md:flex-row
                                items-center
                                gap-6
                                mb-8
                                p-5
                                bg-gray-50
                                rounded-2xl
                            ">

                                <img
                                    src={getPhotoUrl(detailPerson)}
                                    onError={(event) => {

                                        event.currentTarget.onerror = null;

                                        event.currentTarget.src = DEFAULT_PHOTO;

                                    }}
                                    alt="تصویر شخص"
                                    className="
                                        w-36
                                        h-36
                                        rounded-2xl
                                        object-cover
                                        border-4
                                        border-white
                                        shadow-lg
                                    "
                                />


                                <div className="
                                    text-center
                                    md:text-right
                                    flex-1
                                ">

                                    <h3 className="
                                        text-2xl
                                        font-bold
                                        text-gray-800
                                    ">

                                        {detailPerson.firstname}
                                        {" "}
                                        {detailPerson.lastname}

                                    </h3>


                                    <p className="text-gray-500 mt-3">

                                        کد ملی:
                                        {" "}
                                        {detailPerson.national_code || "ثبت نشده"}

                                    </p>


                                    <p className="text-gray-500 mt-2">

                                        شناسه شخص:
                                        {" "}
                                        {detailPerson.id}

                                    </p>


                                    <div className="mt-4">

                                        {detailPerson.is_leader ? (

                                            <span className="
                                                inline-flex
                                                items-center
                                                gap-2
                                                bg-amber-100
                                                text-amber-800
                                                px-4
                                                py-2
                                                rounded-xl
                                                font-bold
                                                text-sm
                                            ">

                                                <Crown size={17} />

                                                سرگروه

                                            </span>

                                        ) : (

                                            <span className="
                                                inline-flex
                                                items-center
                                                gap-2
                                                bg-blue-100
                                                text-blue-800
                                                px-4
                                                py-2
                                                rounded-xl
                                                font-bold
                                                text-sm
                                            ">

                                                <Users size={17} />

                                                عضو گروه

                                            </span>

                                        )}

                                    </div>

                                </div>

                            </div>


                            {/* اطلاعات هویتی */}

                            <h3 className="
                                text-blue-800
                                font-bold
                                border-b
                                pb-3
                                mb-5
                            ">

                                اطلاعات هویتی و فردی

                            </h3>


                            <div className="
                                grid
                                grid-cols-1
                                sm:grid-cols-2
                                lg:grid-cols-3
                                gap-4
                            ">

                                {fields.map(([label, value]) => (

                                    <div
                                        key={label}
                                        className="
                                            bg-gray-50
                                            border
                                            rounded-xl
                                            p-4
                                        "
                                    >

                                        <div className="
                                            text-sm
                                            text-gray-500
                                            mb-2
                                        ">

                                            {label}

                                        </div>

                                        <div className="
                                            font-semibold
                                            text-gray-800
                                            break-all
                                        ">

                                            {displayValue(value)}

                                        </div>

                                    </div>

                                ))}

                            </div>


                            {/* شناسه گروه */}

                            {detailPerson.group_uuid && (

                                <div className="
                                    mt-6
                                    p-4
                                    bg-blue-50
                                    border
                                    border-blue-100
                                    rounded-xl
                                ">

                                    <div className="
                                        text-sm
                                        text-blue-700
                                        font-bold
                                        mb-2
                                    ">

                                        شناسه گروه پرسنلی

                                    </div>

                                    <div className="
                                        flex
                                        flex-col
                                        sm:flex-row
                                        sm:items-center
                                        sm:justify-between
                                        gap-3
                                    ">

                                        <span className="
                                            font-mono
                                            text-blue-900
                                            text-sm
                                            break-all
                                        ">

                                            {detailPerson.group_uuid}

                                        </span>

                                        <button
                                            type="button"
                                            onClick={() => copyGroupUuid(detailPerson.group_uuid)}
                                            className="
                                                flex
                                                items-center
                                                justify-center
                                                gap-2
                                                px-4
                                                py-2
                                                rounded-lg
                                                bg-blue-700
                                                text-white
                                                hover:bg-blue-800
                                                text-sm
                                            "
                                        >

                                            <Copy size={16} />

                                            کپی شناسه

                                        </button>

                                    </div>

                                </div>

                            )}


                            {/* دکمه بستن */}

                            <div className="
                                flex
                                justify-end
                                mt-8
                            ">

                                <button
                                    type="button"
                                    onClick={closeDetails}
                                    className="
                                        bg-gray-700
                                        hover:bg-gray-800
                                        text-white
                                        px-8
                                        py-3
                                        rounded-xl
                                        transition
                                    "
                                >

                                    بستن پرونده

                                </button>

                            </div>

                        </div>

                    </div>

                </div>

            )}

        </>

    );

}
