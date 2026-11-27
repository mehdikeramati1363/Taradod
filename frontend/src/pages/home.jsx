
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
