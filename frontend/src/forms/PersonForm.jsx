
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
    Plane,
    Package,
    Plus,
    Trash2
} from "lucide-react";

import PersianDatePicker from "../components/PersianDatePicker";
import api from "../services/api";

// =====================================================
// HELPERS
// =====================================================

let personCounter = 0;

const createEmptyPerson = () => ({
    _formId: `person-${++personCounter}`,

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

    work_location_id: "",
    related_department_id: "",

    personal_photo: null,
    national_front: null,
    national_back: null,
    birth_page1: null,
    birth_page2: null,
    birth_description: null,
    passport: null,
    driving_license: null
});

const createEmptyEquipment = () => ({
    title: "",
    quantity: 1,
    description: ""
});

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

const educationLevels = [
    "بی‌سواد",
    "ابتدایی",
    "سیکل",
    "دیپلم",
    "فوق دیپلم",
    "کارشناسی",
    "کارشناسی ارشد",
    "دکتری",
    "فوق دکتری",
    "حوزوی",
    "سایر"
];

const fileFields = [
    { name: "personal_photo", title: "عکس پرسنلی", icon: Upload },
    { name: "national_front", title: "روی کارت ملی", icon: CreditCard },
    { name: "national_back", title: "پشت کارت ملی", icon: CreditCard },
    { name: "birth_page1", title: "صفحه اول شناسنامه", icon: BookOpen },
    { name: "birth_page2", title: "صفحه دوم شناسنامه", icon: BookOpen },
    { name: "birth_description", title: "صفحه توضیحات", icon: BookOpen },
    { name: "passport", title: "گذرنامه", icon: Plane },
    { name: "driving_license", title: "گواهینامه", icon: BookOpen }
];

const allowedFileTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf"
];

const MAX_FILE_SIZE = 10 * 1024 * 1024;

// =====================================================
// ERROR HANDLER
// =====================================================

const getErrorMessage = (err) => {
    const data = err.response?.data;

    if (Array.isArray(data?.details)) {
        const messages = data.details
            .map(item => item.message)
            .filter(Boolean);

        if (messages.length) return messages.join(" - ");
    }

    if (Array.isArray(data?.errors)) {
        const messages = data.errors
            .map(item =>
                typeof item === "string" ? item : item.message
            )
            .filter(Boolean);

        if (messages.length) return messages.join(" - ");
    }

    return (
        data?.message ||
        data?.error ||
        err.message ||
        "خطا در ثبت اطلاعات پرسنل"
    );
};

// =====================================================
// PERSON PAYLOAD
// =====================================================

const getPersonPayload = (person) => {
    const data = {};

    Object.entries(person).forEach(([key, value]) => {
        if (key === "_formId") return;

        if (
            value &&
            typeof value === "object" &&
            "file" in value
        ) {
            data[key] = null;
        } else {
            data[key] = value ?? null;
        }
    });

    data.work_location_id = person.work_location_id
        ? Number(person.work_location_id)
        : null;

    data.related_department_id = person.related_department_id
        ? Number(person.related_department_id)
        : null;

    return data;
};

// =====================================================
// COMPONENT
// =====================================================

export default function PersonForm({ onFinish }) {

    // =================================================
    // STATES
    // =================================================

    const [persons, setPersons] = useState([
        createEmptyPerson()
    ]);

    const [equipments, setEquipments] = useState([]);

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    const [success, setSuccess] = useState("");

    // اصلاح اصلی خطای کد قبلی:
    // تمام Hookها داخل کامپوننت تعریف شده‌اند.

    const [workLocations, setWorkLocations] = useState([]);

    const [relatedDepartments, setRelatedDepartments] = useState([]);

    const [optionsLoading, setOptionsLoading] = useState(false);

    // =================================================
    // REFS
    // =================================================

    const previewUrlsRef = useRef(new Set());

    const submittingRef = useRef(false);

    // =================================================
    // PREVIEW MANAGEMENT
    // =================================================

    const releasePreview = (url) => {
        if (!url) return;

        if (!previewUrlsRef.current.has(url)) return;

        URL.revokeObjectURL(url);
        previewUrlsRef.current.delete(url);
    };

    const releaseAllPreviews = () => {
        previewUrlsRef.current.forEach(url => {
            URL.revokeObjectURL(url);
        });

        previewUrlsRef.current.clear();
    };

    useEffect(() => {
        return () => {
            releaseAllPreviews();
        };
    }, []);

    // =================================================
    // LOAD WORK LOCATIONS AND DEPARTMENTS
    // =================================================

    useEffect(() => {
        let cancelled = false;

        const loadOptions = async () => {
            setOptionsLoading(true);

            try {
                const [locationsRes, departmentsRes] =
                    await Promise.all([
                        api.get("/work-locations"),
                        api.get("/related-departments")
                    ]);

                if (cancelled) return;

                const locations =
                    locationsRes.data?.data ??
                    locationsRes.data ??
                    [];

                const departments =
                    departmentsRes.data?.data ??
                    departmentsRes.data ??
                    [];

                setWorkLocations(
                    Array.isArray(locations) ? locations : []
                );

                setRelatedDepartments(
                    Array.isArray(departments) ? departments : []
                );

            } catch (err) {
                console.error("LOAD OPTIONS ERROR:", err);

                if (!cancelled) {
                    setError(
                        err.response?.data?.message ||
                        "دریافت فهرست محل کار و اداره‌ها ناموفق بود."
                    );
                }
            } finally {
                if (!cancelled) {
                    setOptionsLoading(false);
                }
            }
        };

        loadOptions();

        return () => {
            cancelled = true;
        };
    }, []);

    // =================================================
    // TEXT CHANGE
    // =================================================

    const handleChange = (index, e) => {
        const { name, value } = e.target;

        setPersons(prev =>
            prev.map((person, i) =>
                i === index
                    ? { ...person, [name]: value }
                    : person
            )
        );
    };

    // =================================================
    // DATE CHANGE
    // =================================================

    const handleDate = (index, date) => {
        const formattedDate = date
            ? (
                typeof date.format === "function"
                    ? date.format("YYYY/MM/DD")
                    : String(date)
            )
            : "";

        setPersons(prev =>
            prev.map((person, i) =>
                i === index
                    ? { ...person, birth_date: formattedDate }
                    : person
            )
        );
    };

    // =================================================
    // FILE CHANGE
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

        const oldPerson = persons[index];

        if (oldPerson?.[name]?.preview) {
            releasePreview(oldPerson[name].preview);
        }

        const preview = file.type.startsWith("image/")
            ? URL.createObjectURL(file)
            : null;

        if (preview) {
            previewUrlsRef.current.add(preview);
        }

        setPersons(prev =>
            prev.map((person, i) =>
                i === index
                    ? {
                        ...person,
                        [name]: { file, preview }
                    }
                    : person
            )
        );

        setError("");
        setSuccess("");

        // امکان انتخاب دوباره همان فایل
        e.target.value = "";
    };

    // =================================================
    // REMOVE FILE
    // =================================================

    const removeFile = (index, fieldName) => {
        const oldFile = persons[index]?.[fieldName];

        if (oldFile?.preview) {
            releasePreview(oldFile.preview);
        }

        setPersons(prev =>
            prev.map((person, i) =>
                i === index
                    ? { ...person, [fieldName]: null }
                    : person
            )
        );
    };

    // =================================================
    // ADD PERSON
    // =================================================

    const addPerson = () => {
        setPersons(prev => [
            ...prev,
            createEmptyPerson()
        ]);

        setError("");
        setSuccess("");
    };

    // =================================================
    // REMOVE PERSON
    // =================================================

    const removePerson = (index) => {
        if (persons.length <= 1) {
            setError("حداقل یک شخص باید در گروه باقی بماند.");
            return;
        }

        const removed = persons[index];

        if (removed) {
            Object.values(removed).forEach(value => {
                if (value?.preview) {
                    releasePreview(value.preview);
                }
            });
        }

        setPersons(prev =>
            prev.filter((_, i) => i !== index)
        );

        setError("");
        setSuccess("");
    };

    // =================================================
    // EQUIPMENT MANAGEMENT
    // =================================================

    const addEquipment = () => {
        setEquipments(prev => [
            ...prev,
            createEmptyEquipment()
        ]);
    };

    const removeEquipment = (index) => {
        setEquipments(prev =>
            prev.filter((_, i) => i !== index)
        );
    };

    const handleEquipmentChange = (index, e) => {
        const { name, value } = e.target;

        setEquipments(prev =>
            prev.map((item, i) =>
                i === index
                    ? { ...item, [name]: value }
                    : item
            )
        );
    };

    // =================================================
    // VALIDATION
    // =================================================

    const validatePersons = () => {
        if (!persons.length) {
            throw new Error("حداقل یک شخص باید ثبت شود.");
        }

        persons.forEach((person, index) => {
            if (!person.firstname?.trim()) {
                throw new Error(`نام نفر ${index + 1} الزامی است.`);
            }

            if (!person.lastname?.trim()) {
                throw new Error(
                    `نام خانوادگی نفر ${index + 1} الزامی است.`
                );
            }

            if (
                person.mobile &&
                !/^[0-9۰-۹٠-٩+\-\s()]{7,20}$/.test(
                    person.mobile.trim()
                )
            ) {
                throw new Error(
                    `شماره تلفن نفر ${index + 1} معتبر نیست.`
                );
            }
        });
    };

    const validateEquipments = () => {
        equipments.forEach((item, index) => {
            if (!item.title?.trim()) {
                throw new Error(
                    `عنوان تجهیزات شماره ${index + 1} الزامی است.`
                );
            }

            const quantity = Number(item.quantity);

            if (
                !Number.isSafeInteger(quantity) ||
                quantity < 1
            ) {
                throw new Error(
                    `تعداد تجهیزات شماره ${index + 1} معتبر نیست.`
                );
            }
        });
    };

    // =================================================
    // PREPARE FORMDATA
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

        formData.append(
            "equipment",
            JSON.stringify(
                equipments.map(item => ({
                    title: item.title.trim(),
                    quantity: Number(item.quantity),
                    description:
                        item.description?.trim() || null
                }))
            )
        );

        return formData;
    };

    // =================================================
    // SUBMIT
    // =================================================

    const submit = async (e) => {
        e.preventDefault();

        if (submittingRef.current) return;

        submittingRef.current = true;

        setLoading(true);
        setError("");
        setSuccess("");

        try {
            validatePersons();
            validateEquipments();

            const formData = prepareFormData();

            const response = await api.post(
                "/persons",
                formData
            );

            if (response.data?.success !== true) {
                throw new Error(
                    response.data?.message ||
                    "ثبت اطلاعات ناموفق بود."
                );
            }

            if (onFinish) {
                await onFinish(response.data);
            }

            releaseAllPreviews();

            setPersons([createEmptyPerson()]);
            setEquipments([]);

            setSuccess("گروه پرسنلی با موفقیت ثبت شد.");

        } catch (err) {
            console.error("PERSON SUBMIT ERROR:", err);
            console.error("BACKEND RESPONSE:", err.response?.data);

            setError(getErrorMessage(err));

        } finally {
            submittingRef.current = false;
            setLoading(false);
        }
    };

    // =================================================
    // FILE INPUT RENDER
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

                        <button
                            type="button"
                            onClick={() =>
                                removeFile(index, field.name)
                            }
                            disabled={loading}
                            className="mt-3 text-sm text-red-600 font-bold"
                        >
                            حذف فایل
                        </button>
                    </div>
                )}
            </div>
        );
    };

    // =================================================
    // RENDER
    // =================================================

    return (
        <form
            onSubmit={submit}
            className="space-y-8"
            encType="multipart/form-data"
        >

            {/* PERSONS */}

            {persons.map((person, index) => (
                <div
                    key={person._formId}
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

                    {/* BASIC INFORMATION */}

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
                                onChange={date =>
                                    handleDate(index, date)
                                }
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

                        {/* WORK LOCATION */}

                        <div>
                            <label className="font-bold mb-2 flex items-center gap-2">
                                <Building2 size={18} />
                                محل کار
                            </label>

                            <select
                                name="work_location_id"
                                value={person.work_location_id}
                                onChange={e => handleChange(index, e)}
                                disabled={loading || optionsLoading}
                                className="w-full border rounded-xl p-3 bg-white"
                            >
                                <option value="">
                                    {optionsLoading
                                        ? "در حال دریافت اطلاعات..."
                                        : "انتخاب محل کار"}
                                </option>

                                {workLocations.map(item => (
                                    <option
                                        key={item.id}
                                        value={item.id}
                                    >
                                        {item.title || item.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* RELATED DEPARTMENT */}

                        <div>
                            <label className="font-bold mb-2 flex items-center gap-2">
                                <Building2 size={18} />
                                اداره مرتبط
                            </label>

                            <select
                                name="related_department_id"
                                value={person.related_department_id}
                                onChange={e => handleChange(index, e)}
                                disabled={loading || optionsLoading}
                                className="w-full border rounded-xl p-3 bg-white"
                            >
                                <option value="">
                                    {optionsLoading
                                        ? "در حال دریافت اطلاعات..."
                                        : "انتخاب اداره مرتبط"}
                                </option>

                                {relatedDepartments.map(item => (
                                    <option
                                        key={item.id}
                                        value={item.id}
                                    >
                                        {item.title || item.name}
                                    </option>
                                ))}
                            </select>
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

                    {/* ADDITIONAL INFORMATION */}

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
                                <option value="">انتخاب تابعیت</option>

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
                                <option value="">انتخاب مذهب</option>

                                {religions.map(item => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="font-bold mb-2 block">
                                مقطع تحصیلی
                            </label>

                            <select
                                name="education"
                                value={person.education}
                                onChange={e => handleChange(index, e)}
                                disabled={loading}
                                className="w-full border rounded-xl p-3"
                            >
                                <option value="">
                                    انتخاب مقطع تحصیلی
                                </option>

                                {educationLevels.map(item => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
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

                    {/* ADDRESS */}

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

                    {/* DOCUMENTS */}

                    <h2 className="text-xl font-bold text-blue-900 mb-5">
                        📁 مدارک هویتی
                    </h2>

                    <div className="grid md:grid-cols-2 gap-4">
                        {fileFields.map(field =>
                            renderFileInput(person, index, field)
                        )}
                    </div>

                    {/* REMOVE PERSON */}

                    {persons.length > 1 && (
                        <button
                            type="button"
                            onClick={() => removePerson(index)}
                            disabled={loading}
                            className="mt-6 px-5 py-2 rounded-xl bg-red-600 text-white disabled:opacity-50 flex items-center gap-2"
                        >
                            <Trash2 size={18} />
                            حذف این فرد
                        </button>
                    )}
                </div>
            ))}

            {/* EQUIPMENTS */}

            <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">

                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        <Package size={22} />
                        تجهیزات گروه
                    </h2>

                    <button
                        type="button"
                        onClick={addEquipment}
                        disabled={loading}
                        className="px-4 py-2 rounded-xl bg-blue-800 text-white flex items-center gap-2"
                    >
                        <Plus size={18} />
                        افزودن تجهیزات
                    </button>
                </div>

                {equipments.length === 0 && (
                    <p className="text-slate-500 text-center py-5">
                        هنوز تجهیزاتی برای این گروه ثبت نشده است.
                    </p>
                )}

                <div className="space-y-4">
                    {equipments.map((item, index) => (
                        <div
                            key={index}
                            className="grid md:grid-cols-3 gap-3 border rounded-xl p-4"
                        >
                            <input
                                name="title"
                                value={item.title}
                                onChange={e =>
                                    handleEquipmentChange(index, e)
                                }
                                placeholder="عنوان تجهیزات"
                                disabled={loading}
                                className="border rounded-xl p-3"
                            />

                            <input
                                type="number"
                                min="1"
                                name="quantity"
                                value={item.quantity}
                                onChange={e =>
                                    handleEquipmentChange(index, e)
                                }
                                placeholder="تعداد"
                                disabled={loading}
                                className="border rounded-xl p-3"
                            />

                            <div className="flex gap-2">
                                <input
                                    name="description"
                                    value={item.description}
                                    onChange={e =>
                                        handleEquipmentChange(index, e)
                                    }
                                    placeholder="توضیحات"
                                    disabled={loading}
                                    className="border rounded-xl p-3 flex-1 min-w-0"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        removeEquipment(index)
                                    }
                                    disabled={loading}
                                    className="px-3 rounded-xl bg-red-100 text-red-700"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* ERROR */}

            {error && (
                <div className="p-4 rounded-xl bg-red-100 border border-red-300 text-red-700 font-medium">
                    {error}
                </div>
            )}

            {/* SUCCESS */}

            {success && (
                <div className="p-4 rounded-xl bg-green-100 border border-green-300 text-green-700 font-medium">
                    {success}
                </div>
            )}

            {/* ACTION BUTTONS */}

            <div className="flex flex-wrap gap-4 justify-end">

                <button
                    type="button"
                    onClick={addPerson}
                    disabled={loading}
                    className="px-6 py-3 rounded-xl bg-blue-800 text-white hover:bg-blue-900 disabled:opacity-50 flex items-center gap-2"
                >
                    <Plus size={18} />
                    افزودن نفر جدید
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
