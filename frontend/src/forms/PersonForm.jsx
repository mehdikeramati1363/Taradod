
import { useState, useEffect, useRef } from "react";

import {
    User,
    Phone,
    Home,
    Building2,
    MapPin,
    Upload,
    CreditCard,
    BookOpen,
    Plane
} from "lucide-react";

import PersianDatePicker from "../components/PersianDatePicker";
import api from "../services/api";


// =====================================================
// اطلاعات اولیه شخص
// =====================================================

const createEmptyPerson = () => ({
    firstname: "",
    lastname: "",
    fathername: "",
    national_code: "",
    mobile: "",
    birth_date: "",
    birth_place: "",
    gender: "",
    nationality: "",
    religion: "",
    education: "",
    workplace: "",
    postal_code: "",
    home_address: "",
    residence: "",

    personal_photo: null,
    national_front: null,
    national_back: null,
    birth_page1: null,
    birth_page2: null,
    birth_description: null,
    passport: null,
    driving_license: null
});


// =====================================================
// اطلاعات انتخابی
// =====================================================

const nationalities = [
    "ایران", "عراق", "افغانستان", "پاکستان", "ترکیه",
    "آذربایجان", "ارمنستان", "ترکمنستان", "روسیه",
    "چین", "هند", "امارات متحده عربی", "قطر", "کویت",
    "عمان", "بحرین", "عربستان سعودی", "سوریه",
    "لبنان", "سایر"
];

const religions = [
    "شیعه", "سنی", "مسیحی", "یهودی",
    "زرتشتی", "هندو", "بودایی", "سایر"
];

const residences = [
    "تهران", "البرز", "گیلان", "مازندران", "گلستان",
    "خراسان رضوی", "خراسان جنوبی", "خراسان شمالی",
    "اصفهان", "یزد", "فارس", "کرمان", "هرمزگان",
    "بوشهر", "خوزستان", "ایلام", "لرستان",
    "چهارمحال و بختیاری", "کهگیلویه و بویراحمد",
    "کرمانشاه", "کردستان", "آذربایجان شرقی",
    "آذربایجان غربی", "اردبیل", "زنجان", "قزوین",
    "قم", "مرکزی", "سمنان", "سیستان و بلوچستان"
];


// =====================================================
// فیلدهای مدارک
// =====================================================

const fileFields = [
    {
        name: "personal_photo",
        title: "عکس پرسنلی",
        icon: Upload
    },
    {
        name: "national_front",
        title: "روی کارت ملی",
        icon: CreditCard
    },
    {
        name: "national_back",
        title: "پشت کارت ملی",
        icon: CreditCard
    },
    {
        name: "birth_page1",
        title: "صفحه اول شناسنامه",
        icon: BookOpen
    },
    {
        name: "birth_page2",
        title: "صفحه دوم شناسنامه",
        icon: BookOpen
    },
    {
        name: "birth_description",
        title: "صفحه توضیحات",
        icon: BookOpen
    },
    {
        name: "passport",
        title: "گذرنامه",
        icon: Plane
    },
    {
        name: "driving_license",
        title: "گواهینامه",
        icon: BookOpen
    }
];

const allowedFileTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf"
];

const MAX_FILE_SIZE = 10 * 1024 * 1024;


// =====================================================
// استخراج پیام خطا
// =====================================================

const getErrorMessage = (err) => {
    const data = err.response?.data;

    if (data?.message) return data.message;
    if (data?.error) return data.error;

    if (Array.isArray(data?.errors)) {
        return data.errors
            .map(item =>
                typeof item === "string"
                    ? item
                    : item.message
            )
            .filter(Boolean)
            .join(" - ");
    }

    return err.message || "خطا در ثبت اطلاعات پرسنل";
};


// =====================================================
// تبدیل مقدار فایل به JSON-safe
// =====================================================

const getPersonPayload = (person) => {
    const data = {};

    Object.entries(person).forEach(([key, value]) => {
        if (value && typeof value === "object" && "file" in value) {
            data[key] = null;
        } else {
            data[key] = value ?? null;
        }
    });

    return data;
};


// =====================================================
// Component
// =====================================================

export default function PersonForm({ onFinish }) {

    const [persons, setPersons] = useState([
        createEmptyPerson()
    ]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const previewUrlsRef = useRef(new Set());

    const formRef = useRef(null);


    // =================================================
    // آزادسازی پیش‌نمایش‌ها
    // =================================================

    const releasePreview = (url) => {
        if (!url) return;

        URL.revokeObjectURL(url);
        previewUrlsRef.current.delete(url);
    };


    useEffect(() => {
        return () => {
            previewUrlsRef.current.forEach(url => {
                URL.revokeObjectURL(url);
            });

            previewUrlsRef.current.clear();
        };
    }, []);


    // =================================================
    // تغییر اطلاعات متنی
    // =================================================

    const handleChange = (index, e) => {
        const { name, value } = e.target;

        setPersons(prev =>
            prev.map((person, i) =>
                i === index
                    ? {
                        ...person,
                        [name]: value
                    }
                    : person
            )
        );
    };


    // =================================================
    // تغییر تاریخ
    // =================================================

    const handleDate = (index, date) => {
        setPersons(prev =>
            prev.map((person, i) =>
                i === index
                    ? {
                        ...person,
                        birth_date: date
                            ? date.format("YYYY/MM/DD")
                            : ""
                    }
                    : person
            )
        );
    };


    // =================================================
    // انتخاب فایل
    // =================================================

    const handleFile = (index, e) => {
        const { name, files } = e.target;
        const file = files?.[0];

        if (!file) return;

        if (!allowedFileTypes.includes(file.type)) {
            setError("فرمت فایل انتخاب‌شده مجاز نیست.");

            e.target.value = "";
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            setError("حجم فایل نباید بیشتر از ۱۰ مگابایت باشد.");

            e.target.value = "";
            return;
        }

        setError("");

        const preview = file.type.startsWith("image/")
            ? URL.createObjectURL(file)
            : null;

        if (preview) {
            previewUrlsRef.current.add(preview);
        }

        setPersons(prev =>
            prev.map((person, i) => {
                if (i !== index) return person;

                const oldValue = person[name];

                if (oldValue?.preview) {
                    releasePreview(oldValue.preview);
                }

                return {
                    ...person,
                    [name]: {
                        file,
                        preview
                    }
                };
            })
        );
    };


    // =================================================
    // افزودن شخص
    // =================================================

    const addPerson = () => {
        setError("");

        setPersons(prev => [
            ...prev,
            createEmptyPerson()
        ]);
    };


    // =================================================
    // حذف شخص
    // =================================================

    const removePerson = (index) => {
        if (persons.length <= 1) {
            setError("حداقل یک شخص باید در گروه باقی بماند.");
            return;
        }

        setPersons(prev => {
            const removed = prev[index];

            if (removed) {
                Object.values(removed).forEach(value => {
                    if (value?.preview) {
                        releasePreview(value.preview);
                    }
                });
            }

            return prev.filter((_, i) => i !== index);
        });

        setError("");
    };


    // =================================================
    // اعتبارسنجی اشخاص
    // =================================================

    const validatePersons = () => {
        if (!persons.length) {
            throw new Error("حداقل یک شخص باید ثبت شود.");
        }

        persons.forEach((person, index) => {
            if (!person.firstname?.trim()) {
                throw new Error(
                    `نام نفر ${index + 1} الزامی است.`
                );
            }

            if (!person.lastname?.trim()) {
                throw new Error(
                    `نام خانوادگی نفر ${index + 1} الزامی است.`
                );
            }

            if (
                person.mobile &&
                !/^[0-9۰-۹٠-٩+\-\s()]{7,20}$/.test(person.mobile.trim())
            ) {
                throw new Error(
                    `شماره تلفن نفر ${index + 1} معتبر نیست.`
                );
            }
        });
    };


    // =================================================
    // ساخت FormData
    //
    // بدون request_id
    // بدون group_uuid
    //
    // فایل‌ها:
    // persons[0][personal_photo]
    // persons[0][national_front]
    //
    // اطلاعات:
    // persons = JSON
    // =================================================

    const prepareFormData = () => {
        const formData = new FormData();

        const personsData = persons.map((person, index) => {
            const data = getPersonPayload(person);

            fileFields.forEach(field => {
                const fileValue = person[field.name];

                if (fileValue?.file instanceof File) {
                    formData.append(
                        `persons[${index}][${field.name}]`,
                        fileValue.file,
                        fileValue.file.name
                    );

                    data[field.name] = null;
                }
            });

            return data;
        });

        formData.append(
            "persons",
            JSON.stringify(personsData)
        );

        return formData;
    };


    // =================================================
    // ثبت گروه پرسنلی
    // =================================================

    const submit = async (e) => {
        e.preventDefault();

        if (loading) return;

        setError("");

        try {
            setLoading(true);

            // 1. اعتبارسنجی
            validatePersons();

            // 2. ساخت FormData
            const formData = prepareFormData();

            console.log("========== PERSON FORM DATA ==========");

            console.log(
                "PERSONS DATA:",
                formData.get("persons")
            );

            console.log(
                "ALL FORM DATA:",
                Array.from(formData.entries()).map(([key, value]) => ({
                    key,
                    value: value instanceof File
                        ? {
                            name: value.name,
                            size: value.size,
                            type: value.type
                        }
                        : value
                }))
            );

            // 3. ارسال به Backend
            console.log("SENDING POST /persons ...");

            const response = await api.post(
                "/persons",
                formData,
                {
                    headers: {
                        "Content-Type": undefined
                    }
                }
            );

            console.log(
                "PERSON STORE RESPONSE:",
                response.data
            );

            // 4. بررسی پاسخ
            if (
                !response.data ||
                response.data.success !== true
            ) {
                throw new Error(
                    response.data?.message ||
                    response.data?.error ||
                    "ثبت اطلاعات پرسنل ناموفق بود."
                );
            }

            // 5. اجرای تابع والد
            if (onFinish) {
                await onFinish(response.data);
            }

            // 6. آزادسازی پیش‌نمایش‌ها
            persons.forEach(person => {
                Object.values(person).forEach(value => {
                    if (value?.preview) {
                        releasePreview(value.preview);
                    }
                });
            });

            // 7. پاک کردن فرم
            setPersons([
                createEmptyPerson()
            ]);

            alert("اطلاعات گروه پرسنلی با موفقیت ثبت شد.");

        } catch (err) {

    console.error("========== PERSON SUBMIT ERROR ==========");

    console.error("MESSAGE:", err.message);

    console.error("STATUS:", err.response?.status);

    console.error("BACKEND RESPONSE:", err.response?.data);

    console.error(
        "BACKEND ERROR:",
        err.response?.data?.error
    );

    console.error(
        "BACKEND STACK:",
        err.response?.data?.stack
    );

    console.error("==========================================");

    setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        "خطا در ثبت اطلاعات"
    );

} finally {
    setLoading(false);
}
    };


    // =================================================
    // نمایش ورودی مدارک
    // =================================================

    const renderFileInput = (person, index, field) => {
        const Icon = field.icon;
        const value = person[field.name];

        return (
            <div
                key={field.name}
                className="border rounded-2xl p-4 bg-white shadow-sm"
            >
                <label className="font-bold flex items-center gap-2 mb-3">
                    <Icon size={18} />
                    {field.title}
                </label>

                <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    name={field.name}
                    onChange={e => handleFile(index, e)}
                    disabled={loading}
                    className="w-full text-sm"
                />

                {value && (
                    <div className="mt-4">
                        {value.preview ? (
                            <img
                                src={value.preview}
                                alt={field.title}
                                className="w-40 h-40 object-cover rounded-xl border shadow"
                            />
                        ) : (
                            <div className="p-3 rounded-xl bg-blue-50 text-blue-800 font-bold">
                                📄 {value.file.name}
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    };


    // =================================================
    // UI
    // =================================================

    return (
        <form
            ref={formRef}
            onSubmit={submit}
            className="space-y-8"
            encType="multipart/form-data"
        >

            {/* مشخصات اشخاص */}

            {persons.map((person, index) => (
                <div
                    key={index}
                    className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8"
                >

                    <div className="flex items-center justify-between mb-8 pb-4 border-b">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800">
                                👤 مشخصات نفر {index + 1}
                            </h2>

                            <p className="text-sm text-slate-500 mt-1">
                                {index === 0
                                    ? "سرگروه پرسنلی"
                                    : "عضو گروه پرسنلی"}
                            </p>
                        </div>

                        <div className="w-12 h-12 rounded-full bg-blue-700 flex items-center justify-center text-white font-bold text-xl">
                            {index + 1}
                        </div>
                    </div>


                    {/* اطلاعات پایه */}

                    <div className="grid md:grid-cols-2 gap-4">

                        <div>
                            <label className="font-bold mb-2 flex items-center gap-2">
                                <User size={18} />
                                نام
                            </label>

                            <input
                                name="firstname"
                                value={person.firstname}
                                onChange={e => handleChange(index, e)}
                                required
                                disabled={loading}
                                className="w-full border rounded-xl p-3"
                            />
                        </div>


                        <div>
                            <label className="font-bold mb-2 block">
                                نام خانوادگی
                            </label>

                            <input
                                name="lastname"
                                value={person.lastname}
                                onChange={e => handleChange(index, e)}
                                required
                                disabled={loading}
                                className="w-full border rounded-xl p-3"
                            />
                        </div>


                        <div>
                            <label className="font-bold mb-2 block">
                                نام پدر
                            </label>

                            <input
                                name="fathername"
                                value={person.fathername}
                                onChange={e => handleChange(index, e)}
                                disabled={loading}
                                className="w-full border rounded-xl p-3"
                            />
                        </div>


                        <div>
                            <label className="font-bold mb-2 block">
                                کد ملی
                            </label>

                            <input
                                name="national_code"
                                value={person.national_code}
                                onChange={e => handleChange(index, e)}
                                disabled={loading}
                                className="w-full border rounded-xl p-3"
                            />
                        </div>


                        <div>
                            <label className="font-bold mb-2 flex items-center gap-2">
                                <Phone size={18} />
                                شماره تلفن
                            </label>

                            <input
                                name="mobile"
                                value={person.mobile}
                                onChange={e => handleChange(index, e)}
                                disabled={loading}
                                className="w-full border rounded-xl p-3"
                            />
                        </div>


                        <div>
                            <PersianDatePicker
                                title="تاریخ تولد"
                                value={person.birth_date}
                                onChange={date => handleDate(index, date)}
                            />
                        </div>


                        <div>
                            <label className="font-bold mb-2 block">
                                محل تولد
                            </label>

                            <input
                                name="birth_place"
                                value={person.birth_place}
                                onChange={e => handleChange(index, e)}
                                disabled={loading}
                                className="w-full border rounded-xl p-3"
                            />
                        </div>


                        <div>
                            <label className="font-bold mb-2 block">
                                جنسیت
                            </label>

                            <select
                                name="gender"
                                value={person.gender}
                                onChange={e => handleChange(index, e)}
                                disabled={loading}
                                className="w-full border rounded-xl p-3"
                            >
                                <option value="">انتخاب جنسیت</option>
                                <option value="مرد">مرد</option>
                                <option value="زن">زن</option>
                            </select>
                        </div>


                        <div>
                            <label className="font-bold mb-2 flex items-center gap-2">
                                <Building2 size={18} />
                                محل کار
                            </label>

                            <input
                                name="workplace"
                                value={person.workplace}
                                onChange={e => handleChange(index, e)}
                                disabled={loading}
                                className="w-full border rounded-xl p-3"
                            />
                        </div>


                        <div>
                            <label className="font-bold mb-2 flex items-center gap-2">
                                <MapPin size={18} />
                                کد پستی
                            </label>

                            <input
                                name="postal_code"
                                value={person.postal_code}
                                onChange={e => handleChange(index, e)}
                                disabled={loading}
                                className="w-full border rounded-xl p-3"
                            />
                        </div>

                    </div>


                    {/* اطلاعات تکمیلی */}

                    <div className="mt-5 grid md:grid-cols-2 gap-4">

                        <div>
                            <label className="font-bold mb-2 block">
                                تابعیت
                            </label>

                            <select
                                name="nationality"
                                value={person.nationality}
                                onChange={e => handleChange(index, e)}
                                disabled={loading}
                                className="w-full border rounded-xl p-3"
                            >
                                <option value="">
                                    انتخاب تابعیت
                                </option>

                                {nationalities.map(item => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                        </div>


                        <div>
                            <label className="font-bold mb-2 block">
                                مذهب
                            </label>

                            <select
                                name="religion"
                                value={person.religion}
                                onChange={e => handleChange(index, e)}
                                disabled={loading}
                                className="w-full border rounded-xl p-3"
                            >
                                <option value="">
                                    انتخاب مذهب
                                </option>

                                {religions.map(item => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                        </div>


                        <div>
                            <label className="font-bold mb-2 block">
                                تحصیلات
                            </label>

                            <input
                                name="education"
                                value={person.education}
                                onChange={e => handleChange(index, e)}
                                disabled={loading}
                                className="w-full border rounded-xl p-3"
                            />
                        </div>


                        <div className="md:col-span-2">
                            <label className="font-bold mb-2 block">
                                محل سکونت
                            </label>

                            <select
                                name="residence"
                                value={person.residence}
                                onChange={e => handleChange(index, e)}
                                disabled={loading}
                                className="w-full border rounded-xl p-3"
                            >
                                <option value="">
                                    انتخاب محل سکونت
                                </option>

                                {residences.map(item => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                        </div>

                    </div>


                    {/* آدرس */}

                    <div className="mt-5">
                        <label className="font-bold mb-2 flex items-center gap-2">
                            <Home size={18} />
                            آدرس منزل
                        </label>

                        <textarea
                            rows={3}
                            name="home_address"
                            value={person.home_address}
                            onChange={e => handleChange(index, e)}
                            disabled={loading}
                            className="w-full border rounded-xl p-3"
                        />
                    </div>


                    <hr className="my-8" />


                    {/* مدارک */}

                    <h2 className="text-xl font-bold text-blue-900 mb-5">
                        📁 مدارک هویتی
                    </h2>

                    <div className="grid md:grid-cols-2 gap-4">
                        {fileFields.map(field =>
                            renderFileInput(person, index, field)
                        )}
                    </div>


                    {/* حذف شخص */}

                    {persons.length > 1 && (
                        <button
                            type="button"
                            onClick={() => removePerson(index)}
                            disabled={loading}
                            className="mt-6 px-5 py-2 rounded-xl bg-red-600 text-white disabled:opacity-50"
                        >
                            حذف این فرد
                        </button>
                    )}

                </div>
            ))}


            {/* پیام خطا */}

            {error && (
                <div className="p-4 rounded-xl bg-red-100 border border-red-300 text-red-700 font-medium">
                    {error}
                </div>
            )}


            {/* دکمه‌ها */}

            <div className="flex flex-wrap gap-4 justify-end">

                <button
                    type="button"
                    onClick={addPerson}
                    disabled={loading}
                    className="px-6 py-3 rounded-xl bg-blue-800 text-white hover:bg-blue-900 disabled:opacity-50"
                >
                    + افزودن نفر جدید
                </button>


                <button
                    type="submit"
                    disabled={loading || persons.length === 0}
                    className="px-8 py-3 rounded-xl bg-green-700 text-white hover:bg-green-800 disabled:bg-gray-400"
                >
                    {loading
                        ? "در حال ثبت..."
                        : "ثبت اولیه گروه"}
                </button>

            </div>

        </form>
    );
}
