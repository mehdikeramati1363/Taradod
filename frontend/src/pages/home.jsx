/* 
import { useEffect, useState } from "react";
import api from "../services/api";

// آدرس سرور بک‌اند
const SERVER_URL = "http://localhost:3000";

// ساخت مسیر استاندارد عکس
const getPhotoUrl = (photo) => {
    if (!photo) return null;

    if (photo.startsWith("http")) {
        return photo;
    }

    let path = photo.replace(/\\/g, "/");

    // استخراج مسیر بعد از uploads
    if (path.includes("uploads/")) {
        path = path.split("uploads/").pop();
    }

    path = path.replace(/^\/+/, "");

    // اگر فقط نام فایل باشد
    if (!path.includes("/")) {
        path = `personnel/${path}`;
    }

    return `${SERVER_URL}/uploads/${path
        .split("/")
        .map(encodeURIComponent)
        .join("/")}`;
};

// کامپوننت نمایش عکس
function PersonAvatar({ person }) {
    const [imageError, setImageError] = useState(false);

    const photoUrl = getPhotoUrl(person.photo);

    const initials =
        `${person.firstname?.[0] || ""}${person.lastname?.[0] || ""}`;

    return (
        <div className="w-12 h-12 rounded-full bg-slate-200
                        flex items-center justify-center overflow-hidden">

            {photoUrl && !imageError ? (
                <img
                    src={photoUrl}
                    alt={`${person.firstname || ""} ${person.lastname || ""}`}
                    onError={() => {
                        console.error("Image not found:", photoUrl);
                        setImageError(true);
                    }}
                    className="w-full h-full object-cover"
                />
            ) : (
                <span className="text-sm font-bold text-slate-600">
                    {initials || "?"}
                </span>
            )}

        </div>
    );
}

export default function Home() {

    const [persons, setPersons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        loadPersons();
    }, []);

    const loadPersons = async () => {
        try {
            setLoading(true);

            const response = await api.get("/persons");

            const data = response.data?.data;

            if (!Array.isArray(data)) {
                throw new Error("Invalid API response");
            }

            console.log("Persons loaded:", data);

            data.forEach((person) => {
                console.log("Person:", person.id, "Photo:", person.photo);
            });

            setPersons(data);
            setError("");

        } catch (err) {
            console.error("Load persons error:", err);
            setError("خطا در دریافت اطلاعات پرسنل");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6" dir="rtl">

            <h1 className="text-3xl font-bold mb-6">
                لیست پرسنل
            </h1>

            {loading && (
                <p className="text-blue-600 mb-4">
                    در حال دریافت اطلاعات...
                </p>
            )}

            {error && (
                <p className="text-red-600 mb-4">
                    {error}
                </p>
            )}

            {!loading && !error && (
                <div className="overflow-x-auto">

                    <table className="w-full border border-gray-300 text-sm">

                        <thead className="bg-slate-700 text-white">
                            <tr>
                                <th className="border p-2">کد</th>
                                <th className="border p-2">عکس</th>
                                <th className="border p-2">نام</th>
                                <th className="border p-2">نام خانوادگی</th>
                                <th className="border p-2">نام پدر</th>
                                <th className="border p-2">کد ملی</th>
                                <th className="border p-2">ملیت</th>
                                <th className="border p-2">مذهب</th>
                                <th className="border p-2">تحصیلات</th>
                                <th className="border p-2">تاریخ تولد</th>
                                <th className="border p-2">کد پستی</th>
                                <th className="border p-2">محل کار</th>
                                <th className="border p-2">محل سکونت</th>
                                <th className="border p-2">مدارک</th>
                                <th className="border p-2">عملیات</th>
                            </tr>
                        </thead>

                        <tbody>
                            {persons.map((person) => (
                                <tr
                                    key={person.id}
                                    className="hover:bg-gray-100"
                                >

                                    <td className="border p-2">
                                        {person.id}
                                    </td>

                                    <td className="border p-2">
                                        <PersonAvatar person={person} />
                                    </td>

                                    <td className="border p-2">
                                        {person.firstname}
                                    </td>

                                    <td className="border p-2">
                                        {person.lastname}
                                    </td>

                                    <td className="border p-2">
                                        {person.fathername}
                                    </td>

                                    <td className="border p-2">
                                        {person.national_code}
                                    </td>

                                    <td className="border p-2">
                                        {person.nationality}
                                    </td>

                                    <td className="border p-2">
                                        {person.religion}
                                    </td>

                                    <td className="border p-2">
                                        {person.education}
                                    </td>

                                    <td className="border p-2">
                                        {person.birth_date}
                                    </td>

                                    <td className="border p-2">
                                        {person.postal_code}
                                    </td>

                                    <td className="border p-2">
                                        {person.workplace}
                                    </td>

                                    <td className="border p-2">
                                        {person.residence}
                                    </td>

                                    <td className="border p-2">
                                        {person.documents?.length || 0}
                                    </td>

                                    <td className="border p-2 whitespace-nowrap">

                                        <button className="bg-blue-600 text-white px-2 py-1 rounded mx-1">
                                            مشاهده
                                        </button>

                                        <button className="bg-yellow-500 text-white px-2 py-1 rounded mx-1">
                                            ویرایش
                                        </button>

                                        <button className="bg-red-600 text-white px-2 py-1 rounded mx-1">
                                            حذف
                                        </button>

                                        <button className="bg-green-600 text-white px-2 py-1 rounded mx-1">
                                            چاپ
                                        </button>

                                        <button className="bg-purple-600 text-white px-2 py-1 rounded mx-1">
                                            گزارش
                                        </button>

                                    </td>

                                </tr>
                            ))}
                        </tbody>

                    </table>
                </div>
            )}

        </div>
    );
}
 */



import { useEffect, useCallback, useState } from "react";
import api from "../services/api";

const SERVER_URL = "http://localhost:3000";

// =====================================================
// تبدیل مسیر عکس به URL
// =====================================================

const getPhotoUrl = (photo) => {
    if (!photo) return null;

    if (typeof photo !== "string") return null;

    if (/^https?:\/\//i.test(photo)) {
        return photo;
    }

    let path = photo.replace(/\\/g, "/");

    if (path.includes("uploads/")) {
        path = path.split("uploads/").pop();
    }

    path = path.replace(/^\/+/, "");

    if (!path.includes("/")) {
        path = `personnel/${path}`;
    }

    return `${SERVER_URL}/uploads/${path
        .split("/")
        .map(encodeURIComponent)
        .join("/")}`;
};

// =====================================================
// عکس پرسنل
// =====================================================

function PersonAvatar({ person }) {
    const [imageError, setImageError] = useState(false);

    const photoUrl = getPhotoUrl(
        person.photo ||
        person.personal_photo ||
        person.documents?.find(
            doc => doc.file_type === "personal_photo"
        )?.file_path
    );

    const initials =
        `${person.firstname?.[0] || ""}${person.lastname?.[0] || ""}`;

    useEffect(() => {
        setImageError(false);
    }, [photoUrl]);

    return (
        <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center overflow-hidden mx-auto">
            {photoUrl && !imageError ? (
                <img
                    src={photoUrl}
                    alt={`${person.firstname || ""} ${person.lastname || ""}`}
                    onError={() => setImageError(true)}
                    className="w-full h-full object-cover"
                />
            ) : (
                <span className="text-sm font-bold text-slate-600">
                    {initials || "?"}
                </span>
            )}
        </div>
    );
}

// =====================================================
// صفحه اصلی فهرست پرسنل
// =====================================================

export default function Home() {
    const [persons, setPersons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    // =================================================
    // دریافت پرسنل
    // =================================================

    const loadPersons = useCallback(async (showLoading = true) => {
        try {
            if (showLoading) {
                setLoading(true);
            } else {
                setRefreshing(true);
            }

            setError("");

            const response = await api.get("/persons");

            const data =
                response.data?.data ??
                response.data?.persons ??
                response.data;

            if (!Array.isArray(data)) {
                throw new Error("ساختار پاسخ سرور معتبر نیست.");
            }

            console.log("PERSONS API RESPONSE:", response.data);

            setPersons(data);

        } catch (err) {
            console.error("LOAD PERSONS ERROR:", err);
            console.error("BACKEND RESPONSE:", err.response?.data);

            setError(
                err.response?.data?.message ||
                "خطا در دریافت اطلاعات پرسنل"
            );

        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadPersons();
    }, [loadPersons]);

    // =================================================
    // جست‌وجوی پرسنل
    // =================================================

    const filteredPersons = persons.filter(person => {
        const text = search.trim().toLowerCase();

        if (!text) return true;

        const searchable = [
            person.firstname,
            person.lastname,
            person.fathername,
            person.national_code,
            person.mobile,
            person.workplace,
            person.group_uuid
        ];

        return searchable.some(value =>
            String(value || "").toLowerCase().includes(text)
        );
    });

    // =================================================
    // نمایش
    // =================================================

    return (
        <div className="p-6 space-y-6" dir="rtl">

            {/* عنوان */}

            <div className="flex flex-wrap items-center justify-between gap-4">

                <div>
                    <h1 className="text-3xl font-bold text-slate-800">
                        لیست پرسنل
                    </h1>

                    <p className="text-sm text-slate-500 mt-2">
                        مدیریت و مشاهده اطلاعات پرسنل فرودگاه
                    </p>
                </div>

                <button
                    onClick={() => loadPersons(false)}
                    disabled={refreshing}
                    className="bg-blue-700 text-white px-5 py-3 rounded-xl hover:bg-blue-800 disabled:opacity-50"
                >
                    {refreshing ? "در حال بروزرسانی..." : "بروزرسانی اطلاعات"}
                </button>

            </div>

            {/* آمار */}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                <div className="bg-white border rounded-2xl p-5 shadow-sm">
                    <p className="text-slate-500 text-sm">
                        تعداد کل پرسنل
                    </p>

                    <p className="text-3xl font-bold text-blue-800 mt-2">
                        {persons.length}
                    </p>
                </div>

                <div className="bg-white border rounded-2xl p-5 shadow-sm">
                    <p className="text-slate-500 text-sm">
                        تعداد نتایج جست‌وجو
                    </p>

                    <p className="text-3xl font-bold text-green-700 mt-2">
                        {filteredPersons.length}
                    </p>
                </div>

                <div className="bg-white border rounded-2xl p-5 shadow-sm">
                    <p className="text-slate-500 text-sm">
                        وضعیت ارتباط
                    </p>

                    <p className={`text-xl font-bold mt-2 ${
                        loading ? "text-orange-600" : error ? "text-red-600" : "text-green-700"
                    }`}>
                        {loading ? "در حال دریافت" : error ? "خطا" : "متصل"}
                    </p>
                </div>

            </div>

            {/* جست‌وجو */}

            <div className="bg-white border rounded-2xl p-4 shadow-sm">

                <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="جست‌وجو بر اساس نام، نام خانوادگی، کد ملی یا گروه..."
                    className="w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500"
                />

            </div>

            {/* خطا */}

            {error && (
                <div className="bg-red-100 border border-red-300 text-red-700 p-4 rounded-xl">
                    {error}

                    <button
                        onClick={() => loadPersons()}
                        className="mr-3 underline font-bold"
                    >
                        تلاش مجدد
                    </button>
                </div>
            )}

            {/* جدول */}

            <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">

                {loading ? (

                    <div className="text-center py-16 text-blue-700">
                        در حال دریافت اطلاعات پرسنل...
                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full border-collapse text-sm min-w-[1200px]">

                            <thead className="bg-slate-800 text-white">

                                <tr>
                                    <th className="p-3 border">کد</th>
                                    <th className="p-3 border">عکس</th>
                                    <th className="p-3 border">نام</th>
                                    <th className="p-3 border">نام خانوادگی</th>
                                    <th className="p-3 border">نام پدر</th>
                                    <th className="p-3 border">کد ملی</th>
                                    <th className="p-3 border">ملیت</th>
                                    <th className="p-3 border">مذهب</th>
                                    <th className="p-3 border">تحصیلات</th>
                                    <th className="p-3 border">تاریخ تولد</th>
                                    <th className="p-3 border">کد پستی</th>
                                    <th className="p-3 border">محل کار</th>
                                    <th className="p-3 border">محل سکونت</th>
                                    <th className="p-3 border">مدارک</th>
                                    <th className="p-3 border">عملیات</th>
                                </tr>

                            </thead>

                            <tbody>

                                {filteredPersons.length > 0 ? (

                                    filteredPersons.map(person => (

                                        <tr
                                            key={person.id}
                                            className="hover:bg-blue-50 transition"
                                        >

                                            <td className="border p-3 text-center">
                                                {person.id}
                                            </td>

                                            <td className="border p-3">
                                                <PersonAvatar person={person} />
                                            </td>

                                            <td className="border p-3">
                                                {person.firstname || "-"}
                                            </td>

                                            <td className="border p-3">
                                                {person.lastname || "-"}
                                            </td>

                                            <td className="border p-3">
                                                {person.fathername || "-"}
                                            </td>

                                            <td className="border p-3">
                                                {person.national_code || "-"}
                                            </td>

                                            <td className="border p-3">
                                                {person.nationality || "-"}
                                            </td>

                                            <td className="border p-3">
                                                {person.religion || "-"}
                                            </td>

                                            <td className="border p-3">
                                                {person.education || "-"}
                                            </td>

                                            <td className="border p-3">
                                                {person.birth_date || "-"}
                                            </td>

                                            <td className="border p-3">
                                                {person.postal_code || "-"}
                                            </td>

                                            <td className="border p-3">
                                                {person.workplace || "-"}
                                            </td>

                                            <td className="border p-3">
                                                {person.residence || "-"}
                                            </td>

                                            <td className="border p-3 text-center">
                                                {person.documents?.length || 0}
                                            </td>

                                            <td className="border p-3 whitespace-nowrap">

                                                <button
                                                    type="button"
                                                    onClick={() => console.log("VIEW PERSON:", person)}
                                                    className="bg-blue-600 text-white px-3 py-2 rounded-lg mx-1"
                                                >
                                                    مشاهده
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => console.log("EDIT PERSON:", person)}
                                                    className="bg-yellow-500 text-white px-3 py-2 rounded-lg mx-1"
                                                >
                                                    ویرایش
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => console.log("DELETE PERSON:", person.id)}
                                                    className="bg-red-600 text-white px-3 py-2 rounded-lg mx-1"
                                                >
                                                    حذف
                                                </button>

                                            </td>

                                        </tr>

                                    ))

                                ) : (

                                    <tr>
                                        <td
                                            colSpan="15"
                                            className="text-center p-10 text-slate-500"
                                        >
                                            هیچ پرسنلی یافت نشد.
                                        </td>
                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </div>
    );
}
