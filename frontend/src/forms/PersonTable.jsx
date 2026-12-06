
import { useState } from "react";

import {
    UserRound,
    Users,
    Crown,
    X,
    Eye,
    Copy,
    Loader2,
    FileText,
    ChevronDown,
    ChevronUp,
    Car,
    Package,
    ExternalLink
} from "lucide-react";

// =====================================================
// تنظیمات سرور
// =====================================================

const SERVER_URL = "http://localhost:3000";
const DEFAULT_PHOTO = "/default-user.png";

// =====================================================
// ساخت آدرس فایل و تصویر
// =====================================================

function getFileUrl(path) {
    if (!path) return "";

    if (path.startsWith("http")) {
        return path;
    }

    return `${SERVER_URL}/${path.replace(/^\/+/, "")}`;
}

function getPhotoUrl(person) {
    if (!person) {
        return DEFAULT_PHOTO;
    }

    const imagePath =
        person.personal_image ||
        person.photo ||
        person.documents?.find((doc) => {
            const fileType = doc.file_type || doc.mimetype || "";

            return (
                fileType.startsWith("image/") &&
                doc.file_path
            );
        })?.file_path;

    if (!imagePath) {
        return DEFAULT_PHOTO;
    }

    return getFileUrl(imagePath);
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

    if (typeof value === "boolean") {
        return value ? "بله" : "خیر";
    }

    if (typeof value === "object") {
        return JSON.stringify(value);
    }

    return String(value);
}

// =====================================================
// تبدیل نام فیلدهای انگلیسی به فارسی
// =====================================================

const FIELD_LABELS = {
    id: "شناسه",
    person_id: "شناسه شخص",
    personId: "شناسه شخص",
    file_name: "نام فایل",
    file_path: "مسیر فایل",
    file_type: "نوع فایل",
    mimetype: "نوع فایل",
    title: "عنوان",
    name: "نام",
    description: "توضیحات",
    brand: "برند",
    model: "مدل",
    type: "نوع",
    color: "رنگ",
    plate_number: "شماره پلاک",
    license_plate: "شماره پلاک",
    year: "سال ساخت",
    quantity: "تعداد",
    count: "تعداد",
    serial_number: "شماره سریال",
    serial: "سریال",
    status: "وضعیت",
    createdAt: "تاریخ ثبت",
    updatedAt: "تاریخ ویرایش"
};

function getFieldLabel(key) {
    return FIELD_LABELS[key] || key;
}

// =====================================================
// نمایش فایل‌های یک شخص
// =====================================================

function DocumentsSection({ documents }) {
    if (!Array.isArray(documents) || documents.length === 0) {
        return (
            <p className="text-sm text-gray-400 bg-gray-50 p-4 rounded-xl">
                مدرکی برای این شخص ثبت نشده است.
            </p>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

            {documents.map((doc, index) => (
                <div
                    key={doc.id || index}
                    className="border rounded-xl p-4 bg-gray-50"
                >
                    <div className="flex items-start gap-3">

                        <FileText
                            size={24}
                            className="text-blue-700 shrink-0"
                        />

                        <div className="min-w-0 flex-1">

                            <p className="font-bold text-gray-800 break-all">
                                {doc.file_name || "فایل بدون نام"}
                            </p>

                            <p className="text-xs text-gray-500 mt-2">
                                نوع فایل: {displayValue(doc.file_type || doc.mimetype)}
                            </p>

                            <p className="text-xs text-gray-500 mt-1">
                                شناسه مدرک: {displayValue(doc.id)}
                            </p>

                            {doc.file_path && (
                                <a
                                    href={getFileUrl(doc.file_path)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="
                                        inline-flex items-center gap-2
                                        mt-3 px-4 py-2 rounded-lg
                                        bg-blue-700 text-white
                                        hover:bg-blue-800 text-sm
                                    "
                                >
                                    <ExternalLink size={15} />
                                    مشاهده مدرک
                                </a>
                            )}

                        </div>

                    </div>
                </div>
            ))}

        </div>
    );
}

// =====================================================
// نمایش خودروها و تجهیزات
// =====================================================

function RecordsSection({
    records,
    emptyMessage,
    icon: Icon
}) {
    if (!Array.isArray(records) || records.length === 0) {
        return (
            <p className="text-sm text-gray-400 bg-gray-50 p-4 rounded-xl">
                {emptyMessage}
            </p>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

            {records.map((record, index) => {

                if (!record || typeof record !== "object") {
                    return (
                        <div
                            key={index}
                            className="border rounded-xl p-4 bg-gray-50"
                        >
                            {displayValue(record)}
                        </div>
                    );
                }

                return (
                    <div
                        key={record.id || index}
                        className="border rounded-xl p-4 bg-gray-50"
                    >

                        <div className="flex items-center gap-2 mb-3 text-blue-800 font-bold">

                            <Icon size={20} />

                            <span>
                                {record.name ||
                                    record.title ||
                                    record.model ||
                                    `مورد شماره ${index + 1}`}
                            </span>

                        </div>

                        <div className="space-y-2">

                            {Object.entries(record)
                                .filter(([key]) => key !== "name" && key !== "title")
                                .map(([key, value]) => {

                                    if (
                                        value === null ||
                                        value === undefined ||
                                        typeof value === "object"
                                    ) {
                                        return null;
                                    }

                                    return (
                                        <div
                                            key={key}
                                            className="
                                                flex justify-between gap-3
                                                py-2 border-b last:border-0
                                            "
                                        >

                                            <span className="text-sm text-gray-500">
                                                {getFieldLabel(key)}
                                            </span>

                                            <span className="text-sm font-semibold text-gray-800 break-all text-left">
                                                {displayValue(value)}
                                            </span>

                                        </div>
                                    );
                                })}

                        </div>

                    </div>
                );
            })}

        </div>
    );
}

// =====================================================
// کامپوننت اصلی
// =====================================================

export default function PersonTable({
    persons = [],
    onSelect,
    onEdit,
    onDelete
}) {

    const [detailPerson, setDetailPerson] = useState(null);

    const [loadingDetails, setLoadingDetails] = useState(false);

    const [showMoreInfo, setShowMoreInfo] = useState(false);

    // =================================================
    // دریافت اطلاعات کامل شخص
    // =================================================

    const showPersonDetails = async (person) => {

        if (!person?.id) {
            alert("شناسه شخص معتبر نیست");
            return;
        }

        setDetailPerson(person);
        setShowMoreInfo(false);
        setLoadingDetails(true);

        try {

            const response = await fetch(
                `${SERVER_URL}/api/persons/${person.id}`,
                {
                    method: "GET",
                    headers: {
                        Accept: "application/json"
                    }
                }
            );

            if (!response.ok) {
                throw new Error(
                    `خطا در دریافت اطلاعات شخص: ${response.status}`
                );
            }

            const result = await response.json();

            if (!result.success || !result.data) {
                throw new Error(
                    "اطلاعات کامل شخص در سرور پیدا نشد"
                );
            }

            setDetailPerson(result.data);

        } catch (error) {

            console.error("DETAIL PERSON ERROR:", error);

            alert(
                error.message ||
                "خطا در دریافت اطلاعات پرونده شخص"
            );

        } finally {

            setLoadingDetails(false);

        }
    };

    // =================================================
    // بستن پنجره
    // =================================================

    const closeDetails = () => {
        setDetailPerson(null);
        setLoadingDetails(false);
        setShowMoreInfo(false);
    };

    // =================================================
    // اطلاعات هویتی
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
        ["شناسه محل کار", detailPerson?.work_location_id],
        ["شناسه اداره مرتبط", detailPerson?.related_department_id],
        ["شناسه شخص", detailPerson?.id],
        ["شناسه درخواست", detailPerson?.request_id],
        ["شناسه گروه", detailPerson?.group_uuid],
        [
            "وضعیت گروهی",
            detailPerson?.is_leader ? "سرگروه" : "عضو گروه"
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

        if (!uuid) return;

        try {

            await navigator.clipboard.writeText(uuid);

        } catch (error) {

            console.error("COPY GROUP UUID ERROR:", error);

            alert("کپی شناسه گروه انجام نشد");

        }
    };

    // =================================================
    // UI
    // =================================================

    return (
        <>

            {/* جدول اشخاص */}

            <div className="
                w-full mt-6 bg-white rounded-2xl
                shadow-lg overflow-hidden
            ">

                {/* عنوان جدول */}

                <div className="
                    bg-blue-700 text-white p-5
                    flex items-center justify-between gap-3
                ">

                    <div className="flex items-center gap-3">

                        <Users size={25} />

                        <div>

                            <h2 className="text-xl font-bold">
                                لیست اشخاص
                            </h2>

                            <p className="text-blue-100 text-xs mt-1">
                                مدیریت اعضای گروه‌های پرسنلی
                            </p>

                        </div>

                    </div>

                    <span className="
                        bg-white/20 px-4 py-2
                        rounded-xl text-sm font-bold
                    ">
                        {persons.length} نفر
                    </span>

                </div>

                {/* جدول */}

                <div className="overflow-x-auto">

                    <table className="
                        w-full text-right border-collapse
                        min-w-[1200px]
                    ">

                        <thead>

                            <tr className="
                                bg-gray-100 border-b text-gray-700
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
                                            p-4 whitespace-nowrap
                                            text-sm font-bold
                                        "
                                    >
                                        {title}
                                    </th>

                                ))}

                            </tr>

                        </thead>

                        <tbody>

                            {persons.length === 0 ? (

                                <tr>

                                    <td
                                        colSpan={11}
                                        className="
                                            p-12 text-center
                                            text-gray-400
                                        "
                                    >

                                        <Users
                                            size={42}
                                            className="mx-auto mb-4 opacity-40"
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
                                            showPersonDetails(person);
                                        }}
                                        className="
                                            border-b hover:bg-blue-50
                                            cursor-pointer transition duration-200
                                        "
                                    >

                                        <td className="p-3">
                                            {index + 1}
                                        </td>

                                        <td className="p-3">

                                            <img
                                                src={getPhotoUrl(person)}
                                                alt={`${person.firstname || ""} ${person.lastname || ""}`}
                                                loading="lazy"
                                                width="256"
                                                height="256"
                                                className="
                                                    w-16 h-16 rounded-xl
                                                    object-cover border-2
                                                    border-gray-200 shadow-md
                                                    bg-gray-100 transition
                                                    duration-300 hover:scale-110
                                                "
                                                onError={(event) => {
                                                    event.currentTarget.onerror = null;
                                                    event.currentTarget.src = DEFAULT_PHOTO;
                                                }}
                                            />

                                        </td>

                                        <td className="
                                            p-3 whitespace-nowrap font-medium
                                        ">
                                            {displayValue(person.firstname)}
                                        </td>

                                        <td className="
                                            p-3 whitespace-nowrap font-medium
                                        ">
                                            {displayValue(person.lastname)}
                                        </td>

                                        <td className="p-3">
                                            {displayValue(person.fathername)}
                                        </td>

                                        <td className="p-3">
                                            {displayValue(person.national_code)}
                                        </td>

                                        <td className="p-3">
                                            {displayValue(person.nationality)}
                                        </td>

                                        <td className="p-3">
                                            {displayValue(person.workplace)}
                                        </td>

                                        <td className="p-3">

                                            {person.group_uuid ? (

                                                <div className="flex items-center gap-2">

                                                    <span className="
                                                        text-xs font-mono
                                                        text-blue-800 bg-blue-50
                                                        px-2 py-1 rounded-lg
                                                        max-w-[160px] truncate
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
                                                            p-1.5 rounded-lg
                                                            hover:bg-blue-100
                                                            text-blue-700
                                                        "
                                                    >
                                                        <Copy size={15} />
                                                    </button>

                                                </div>

                                            ) : (

                                                <span className="text-red-500 text-xs">
                                                    بدون گروه
                                                </span>

                                            )}

                                        </td>

                                        <td className="p-3">

                                            {person.is_leader ? (

                                                <span className="
                                                    inline-flex items-center gap-1.5
                                                    px-3 py-1.5 rounded-lg
                                                    bg-amber-100 text-amber-800
                                                    text-xs font-bold whitespace-nowrap
                                                ">
                                                    <Crown size={15} />
                                                    سرگروه
                                                </span>

                                            ) : (

                                                <span className="
                                                    inline-flex items-center gap-1.5
                                                    px-3 py-1.5 rounded-lg
                                                    bg-gray-100 text-gray-600
                                                    text-xs font-medium whitespace-nowrap
                                                ">
                                                    <UserRound size={15} />
                                                    عضو گروه
                                                </span>

                                            )}

                                        </td>

                                        <td className="p-3">

                                            <button
                                                type="button"
                                                onClick={(event) => {
                                                    event.stopPropagation();
                                                    showPersonDetails(person);
                                                }}
                                                className="
                                                    flex items-center gap-2
                                                    px-3 py-2 rounded-lg
                                                    bg-blue-50 text-blue-700
                                                    hover:bg-blue-100 transition
                                                    text-sm whitespace-nowrap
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

                <div className="
                    p-4 bg-gray-50 border-t
                    text-xs text-gray-500
                ">
                    برای انتخاب شخص روی ردیف کلیک کنید.
                    برای مشاهده پرونده از دکمه پرونده استفاده کنید.
                </div>

            </div>

            {/* =================================================
                پنجره جزئیات شخص
            ================================================= */}

            {detailPerson && (

                <div
                    className="
                        fixed inset-0 z-[100]
                        bg-black/60 flex items-center
                        justify-center p-4
                    "
                    onClick={closeDetails}
                    dir="rtl"
                >

                    <div
                        className="
                            bg-white w-full max-w-5xl
                            max-h-[90vh] overflow-y-auto
                            rounded-2xl shadow-2xl
                        "
                        onClick={(event) => event.stopPropagation()}
                    >

                        {/* سربرگ */}

                        <div className="
                            bg-blue-800 text-white p-5
                            flex items-center justify-between
                            sticky top-0 z-10
                        ">

                            <div>

                                <h2 className="text-xl font-bold">
                                    پرونده مشخصات شخص
                                </h2>

                                <p className="text-blue-100 text-xs mt-2">
                                    اطلاعات هویتی و عضویت گروهی
                                </p>

                            </div>

                            <button
                                type="button"
                                onClick={closeDetails}
                                className="
                                    p-2 rounded-xl
                                    hover:bg-white/20 transition
                                "
                            >
                                <X size={25} />
                            </button>

                        </div>

                        <div className="p-6">

                            {/* مشخصات اصلی */}

                            <div className="
                                flex flex-col md:flex-row
                                items-center gap-6 mb-8
                                p-5 bg-gray-50 rounded-2xl
                            ">

                                <img
                                    src={getPhotoUrl(detailPerson)}
                                    onError={(event) => {
                                        event.currentTarget.onerror = null;
                                        event.currentTarget.src = DEFAULT_PHOTO;
                                    }}
                                    alt="تصویر شخص"
                                    className="
                                        w-36 h-36 rounded-2xl
                                        object-cover border-4
                                        border-white shadow-lg
                                    "
                                />

                                <div className="
                                    text-center md:text-right flex-1
                                ">

                                    <h3 className="
                                        text-2xl font-bold text-gray-800
                                    ">
                                        {detailPerson.firstname}
                                        {" "}
                                        {detailPerson.lastname}
                                    </h3>

                                    <p className="text-gray-500 mt-3">
                                        کد ملی:
                                        {" "}
                                        {displayValue(detailPerson.national_code)}
                                    </p>

                                    <p className="text-gray-500 mt-2">
                                        شناسه شخص:
                                        {" "}
                                        {detailPerson.id}
                                    </p>

                                    <div className="mt-4">

                                        {detailPerson.is_leader ? (

                                            <span className="
                                                inline-flex items-center gap-2
                                                bg-amber-100 text-amber-800
                                                px-4 py-2 rounded-xl
                                                font-bold text-sm
                                            ">
                                                <Crown size={17} />
                                                سرگروه
                                            </span>

                                        ) : (

                                            <span className="
                                                inline-flex items-center gap-2
                                                bg-blue-100 text-blue-800
                                                px-4 py-2 rounded-xl
                                                font-bold text-sm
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
                                text-blue-800 font-bold
                                border-b pb-3 mb-5
                            ">
                                اطلاعات هویتی و فردی
                            </h3>

                            <div className="
                                grid grid-cols-1 sm:grid-cols-2
                                lg:grid-cols-3 gap-4
                            ">

                                {fields.map(([label, value]) => (

                                    <div
                                        key={label}
                                        className="
                                            bg-gray-50 border
                                            rounded-xl p-4
                                        "
                                    >

                                        <div className="
                                            text-sm text-gray-500 mb-2
                                        ">
                                            {label}
                                        </div>

                                        <div className="
                                            font-semibold text-gray-800
                                            break-all
                                        ">
                                            {displayValue(value)}
                                        </div>

                                    </div>

                                ))}

                            </div>

                            {/* =================================================
                                منوی اطلاعات بیشتر
                            ================================================= */}

                            <div className="
                                mt-8 border border-gray-200
                                rounded-2xl overflow-hidden
                            ">

                                <button
                                    type="button"
                                    onClick={() => setShowMoreInfo(!showMoreInfo)}
                                    className="
                                        w-full flex items-center
                                        justify-between p-5
                                        bg-blue-50 hover:bg-blue-100
                                        text-blue-800 font-bold transition
                                    "
                                >

                                    <span className="flex items-center gap-2">
                                        <FileText size={21} />
                                        اطلاعات بیشتر شخص
                                    </span>

                                    {showMoreInfo ? (
                                        <ChevronUp size={22} />
                                    ) : (
                                        <ChevronDown size={22} />
                                    )}

                                </button>

                                {showMoreInfo && (

                                    <div className="p-5 space-y-8">

                                        {/* مدارک */}

                                        <section>

                                            <h3 className="
                                                flex items-center gap-2
                                                text-blue-800 font-bold
                                                border-b pb-3 mb-4
                                            ">
                                                <FileText size={20} />
                                                مدارک و مستندات
                                            </h3>

                                            <DocumentsSection
                                                documents={detailPerson.documents}
                                            />

                                        </section>

                                        {/* خودروها */}

                                        <section>

                                            <h3 className="
                                                flex items-center gap-2
                                                text-blue-800 font-bold
                                                border-b pb-3 mb-4
                                            ">
                                                <Car size={20} />
                                                خودروهای شخص
                                            </h3>

                                            <RecordsSection
                                                records={detailPerson.vehicles}
                                                emptyMessage="خودرویی برای این شخص ثبت نشده است."
                                                icon={Car}
                                            />

                                        </section>

                                        {/* تجهیزات */}

                                        <section>

                                            <h3 className="
                                                flex items-center gap-2
                                                text-blue-800 font-bold
                                                border-b pb-3 mb-4
                                            ">
                                                <Package size={20} />
                                                تجهیزات شخص
                                            </h3>

                                            <RecordsSection
                                                records={detailPerson.equipments}
                                                emptyMessage="تجهیزاتی برای این شخص ثبت نشده است."
                                                icon={Package}
                                            />

                                        </section>

                                    </div>

                                )}

                            </div>

                            {/* شناسه گروه */}

                            {detailPerson.group_uuid && (

                                <div className="
                                    mt-6 p-4 bg-blue-50
                                    border border-blue-100 rounded-xl
                                ">

                                    <div className="
                                        text-sm text-blue-700
                                        font-bold mb-2
                                    ">
                                        شناسه گروه پرسنلی
                                    </div>

                                    <div className="
                                        flex flex-col sm:flex-row
                                        sm:items-center sm:justify-between gap-3
                                    ">

                                        <span className="
                                            font-mono text-blue-900
                                            text-sm break-all
                                        ">
                                            {detailPerson.group_uuid}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() => copyGroupUuid(detailPerson.group_uuid)}
                                            className="
                                                flex items-center justify-center
                                                gap-2 px-4 py-2 rounded-lg
                                                bg-blue-700 text-white
                                                hover:bg-blue-800 text-sm
                                            "
                                        >
                                            <Copy size={16} />
                                            کپی شناسه
                                        </button>

                                    </div>

                                </div>

                            )}

                            {/* بستن پرونده */}

                            <div className="flex justify-end mt-8">

                                <button
                                    type="button"
                                    onClick={closeDetails}
                                    className="
                                        bg-gray-700 hover:bg-gray-800
                                        text-white px-8 py-3
                                        rounded-xl transition
                                    "
                                >
                                    بستن پرونده
                                </button>

                            </div>

                        </div>

                    </div>

                </div>

            )}

            {/* =================================================
                وضعیت بارگذاری
            ================================================= */}

            {loadingDetails && (

                <div className="
                    fixed inset-0 z-[200]
                    bg-black/40 flex items-center
                    justify-center p-4
                ">

                    <div className="
                        bg-white rounded-2xl
                        px-8 py-6 shadow-2xl
                        flex flex-col items-center gap-4
                    ">

                        <Loader2
                            size={42}
                            className="text-blue-700 animate-spin"
                        />

                        <p className="font-bold text-gray-700">
                            در حال دریافت اطلاعات کامل شخص...
                        </p>

                        <p className="text-sm text-gray-500">
                            لطفاً منتظر بمانید
                        </p>

                    </div>

                </div>

            )}

        </>
    );
}
