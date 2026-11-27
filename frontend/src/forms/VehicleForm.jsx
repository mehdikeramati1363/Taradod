
import { useEffect, useRef, useState } from "react";
import Input from "../components/Input";

const MAX_PHOTO_SIZE = 5 * 1024 * 1024;
const VEHICLE_COLORS = [
    { name: "سفید", rgb: "rgb(255, 255, 255)" },
    { name: "مشکی", rgb: "rgb(0, 0, 0)" },
    { name: "نقره‌ای", rgb: "rgb(192, 192, 192)" },
    { name: "خاکستری", rgb: "rgb(128, 128, 128)" },
    { name: "قرمز", rgb: "rgb(255, 0, 0)" },
    { name: "آبی", rgb: "rgb(0, 0, 255)" },
    { name: "سرمه‌ای", rgb: "rgb(0, 0, 128)" },
    { name: "سبز", rgb: "rgb(0, 128, 0)" },
    { name: "زرد", rgb: "rgb(255, 255, 0)" },
    { name: "نارنجی", rgb: "rgb(255, 165, 0)" },
    { name: "قهوه‌ای", rgb: "rgb(139, 69, 19)" },
    { name: "طلایی", rgb: "rgb(212, 175, 55)" },
    { name: "بژ", rgb: "rgb(245, 245, 220)" },
    { name: "زرشکی", rgb: "rgb(128, 0, 32)" },
    { name: "بنفش", rgb: "rgb(128, 0, 128)" }
];
const emptyVehicle = () => ({
    type: "",
    plate: "",
    chassis: "",
    color: "",
    model: "",
    assignment_type: "group",
    assigned_person_id: "",
    photo: null,
    photoPreview: ""
});

export default function VehicleForm({
    onFinish,
    onSearchGroup,
    groupUuid = "",
    groupMembers = []
}) {
    const [vehicles, setVehicles] = useState([emptyVehicle()]);

    const [groupQuery, setGroupQuery] = useState(groupUuid);

    const [selectedGroup, setSelectedGroup] = useState(
        groupUuid
            ? {
                group_uuid: groupUuid,
                persons: groupMembers
            }
            : null
    );

    const [searching, setSearching] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [searchError, setSearchError] = useState("");

    const photoUrls = useRef(new Set());

    // =========================================
    // مدیریت آزادسازی آدرس تصاویر
    // =========================================

    const createPreview = (file) => {
        const url = URL.createObjectURL(file);
        photoUrls.current.add(url);
        return url;
    };

    const revokePreview = (url) => {
        if (!url) return;

        if (photoUrls.current.has(url)) {
            URL.revokeObjectURL(url);
            photoUrls.current.delete(url);
        }
    };

    useEffect(() => {
        return () => {
            photoUrls.current.forEach(url => {
                URL.revokeObjectURL(url);
            });

            photoUrls.current.clear();
        };
    }, []);

    // =========================================
    // دریافت گروه از کامپوننت والد
    // =========================================

    useEffect(() => {
        if (!groupUuid) return;

        setGroupQuery(groupUuid);

        setSelectedGroup({
            group_uuid: groupUuid,
            persons: Array.isArray(groupMembers)
                ? groupMembers
                : []
        });
    }, [groupUuid, groupMembers]);

    // =========================================
    // اعضای گروه انتخاب‌شده
    // =========================================

    const members = Array.isArray(selectedGroup?.persons)
        ? selectedGroup.persons
        : [];

    // =========================================
    // تغییر عبارت جست‌وجوی گروه
    // =========================================

    const handleGroupQueryChange = (value) => {
        setGroupQuery(value);
        setSelectedGroup(null);
        setSearchError("");
    };

    // =========================================
    // جست‌وجوی گروه
    // =========================================

    const searchGroup = async () => {
        const query = groupQuery.trim();

        if (!query) {
            setSearchError("شناسه گروه یا عبارت جست‌وجو را وارد کنید.");
            return;
        }

        if (typeof onSearchGroup !== "function") {
            setSearchError("تابع جست‌وجوی گروه به فرم متصل نشده است.");
            return;
        }

        setSearching(true);
        setSearchError("");
        setSelectedGroup(null);

        try {
            const response = await onSearchGroup(query);

            // پشتیبانی از پاسخ Axios و پاسخ مستقیم API
            const payload = response?.data ?? response;

            if (payload?.success === false) {
                throw new Error(
                    payload.message || "خطا در جست‌وجوی گروه."
                );
            }

            // ساختار فعلی بک‌اند:
            // { success: true, count: 1, data: [...] }

            const groups = Array.isArray(payload?.data)
                ? payload.data
                : Array.isArray(payload)
                    ? payload
                    : payload?.group_uuid
                        ? [payload]
                        : [];

            if (groups.length === 0) {
                throw new Error("گروهی با این مشخصات پیدا نشد.");
            }

            // در صورتی که چند گروه برگشت داده شود،
            // گروه دارای شناسه معتبر انتخاب می‌شود.
            const group = groups.find(
                item => item?.group_uuid
            );

            if (!group) {
                throw new Error("شناسه گروه در پاسخ سرور موجود نیست.");
            }

            const normalizedGroup = {
                ...group,
                persons: Array.isArray(group.persons)
                    ? group.persons
                    : []
            };

            setSelectedGroup(normalizedGroup);
            setGroupQuery(normalizedGroup.group_uuid);

        } catch (error) {
            console.error("GROUP SEARCH ERROR:", error);

            setSelectedGroup(null);

            setSearchError(
                error.response?.data?.message ||
                error.message ||
                "خطا در جست‌وجوی گروه."
            );
        } finally {
            setSearching(false);
        }
    };

    // =========================================
    // تغییر گروه انتخاب‌شده
    // =========================================

    const changeGroup = () => {
        setSelectedGroup(null);
        setSearchError("");
        setGroupQuery("");
    };

    // =========================================
    // افزودن خودرو
    // =========================================

    const addVehicle = () => {
        if (!selectedGroup?.group_uuid) {
            alert("ابتدا گروه موردنظر را انتخاب کنید.");
            return;
        }

        setVehicles(prev => [
            ...prev,
            emptyVehicle()
        ]);
    };

    // =========================================
    // حذف خودرو
    // =========================================

    const removeVehicle = (index) => {
        setVehicles(prev => {
            const vehicle = prev[index];

            if (vehicle?.photoPreview) {
                revokePreview(vehicle.photoPreview);
            }

            return prev.filter((_, i) => i !== index);
        });
    };

    // =========================================
    // تغییر اطلاعات خودرو
    // =========================================

    const handleChange = (index, field, value) => {
        setVehicles(prev =>
            prev.map((vehicle, i) =>
                i === index
                    ? {
                        ...vehicle,
                        [field]: value
                    }
                    : vehicle
            )
        );
    };

    // =========================================
    // انتخاب تصویر خودرو
    // =========================================

    const handlePhotoChange = (index, file) => {
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("لطفاً یک فایل تصویری انتخاب کنید.");
            return;
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            alert("فرمت مجاز تصویر JPG، PNG و WEBP است.");
            return;
        }

        if (file.size > MAX_PHOTO_SIZE) {
            alert("حجم تصویر نباید بیشتر از ۵ مگابایت باشد.");
            return;
        }

        const preview = createPreview(file);

        setVehicles(prev =>
            prev.map((vehicle, i) => {
                if (i !== index) return vehicle;

                if (vehicle.photoPreview) {
                    revokePreview(vehicle.photoPreview);
                }

                return {
                    ...vehicle,
                    photo: file,
                    photoPreview: preview
                };
            })
        );
    };

    // =========================================
    // حذف تصویر خودرو
    // =========================================

    const removePhoto = (index) => {
        setVehicles(prev =>
            prev.map((vehicle, i) => {
                if (i !== index) return vehicle;

                if (vehicle.photoPreview) {
                    revokePreview(vehicle.photoPreview);
                }

                return {
                    ...vehicle,
                    photo: null,
                    photoPreview: ""
                };
            })
        );
    };

    // =========================================
    // نحوه تخصیص خودرو
    // =========================================

    const handleAssignmentChange = (index, value) => {
        setVehicles(prev =>
            prev.map((vehicle, i) =>
                i === index
                    ? {
                        ...vehicle,
                        assignment_type: value,
                        assigned_person_id:
                            value === "person"
                                ? vehicle.assigned_person_id
                                : ""
                    }
                    : vehicle
            )
        );
    };

    // =========================================
    // اعتبارسنجی و ثبت خودروها
    // =========================================

    const submit = async (e) => {
        e.preventDefault();

        if (!selectedGroup?.group_uuid) {
            alert("ابتدا گروه موردنظر را جست‌وجو و تأیید کنید.");
            return;
        }

        if (vehicles.length === 0) {
            alert("حداقل یک خودرو باید ثبت شود.");
            return;
        }

        for (let index = 0; index < vehicles.length; index++) {
            const vehicle = vehicles[index];

            if (!vehicle.type.trim() || !vehicle.plate.trim()) {
                alert(`نوع خودرو و پلاک خودرو شماره ${index + 1} الزامی است.`);
                return;
            }

            if (vehicle.assignment_type === "person") {
                if (!vehicle.assigned_person_id) {
                    alert("شخص دریافت‌کننده خودرو را انتخاب کنید.");
                    return;
                }

                const isMember = members.some(
                    person =>
                        String(person.id) ===
                        String(vehicle.assigned_person_id)
                );

                if (!isMember) {
                    alert("شخص انتخاب‌شده عضو گروه نیست.");
                    return;
                }
            }
        }

        if (typeof onFinish !== "function") {
            alert("تابع ثبت خودروها به فرم متصل نشده است.");
            return;
        }

        const result = vehicles.map(vehicle => ({
            group_uuid: selectedGroup.group_uuid,

            type: vehicle.type.trim(),
            plate: vehicle.plate.trim(),
            chassis: vehicle.chassis.trim(),
            color: vehicle.color.trim(),
            model: vehicle.model.trim(),

            assignment_type: vehicle.assignment_type,

            assigned_person_id:
                vehicle.assignment_type === "person"
                    ? Number(vehicle.assigned_person_id)
                    : null,

            photo: vehicle.photo
        }));

        try {
            setSubmitting(true);

            await onFinish(result, selectedGroup);

        } catch (error) {
            console.error("VEHICLE SUBMIT ERROR:", error);

            alert(
                error.response?.data?.message ||
                error.message ||
                "ثبت خودروها با خطا مواجه شد."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // =========================================
    // رابط کاربری
    // =========================================

    return (
        <form
            onSubmit={submit}
            className="space-y-6"
        >

            {/* انتخاب گروه */}

            <div className="border-2 border-blue-200 rounded-2xl p-5 bg-blue-50 space-y-4">

                <div className="flex items-center gap-2">
                    <span className="text-2xl">👥</span>

                    <h2 className="text-lg font-bold text-blue-900">
                        انتخاب گروه متقاضی
                    </h2>
                </div>

                <p className="text-sm text-slate-600">
                    شناسه گروه را وارد کنید و گروه موردنظر را جست‌وجو نمایید.
                </p>

                <div className="flex flex-col md:flex-row gap-3">

                    <input
                        type="text"
                        value={groupQuery}
                        onChange={e =>
                            handleGroupQueryChange(e.target.value)
                        }
                        placeholder="شناسه گروه یا عبارت جست‌وجو"
                        className="flex-1 border border-slate-300 rounded-xl p-3 bg-white outline-none focus:ring-2 focus:ring-blue-500"
                    />

                    <button
                        type="button"
                        onClick={searchGroup}
                        disabled={searching || !groupQuery.trim()}
                        className="bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white px-6 py-3 rounded-xl font-bold"
                    >
                        {searching
                            ? "در حال جست‌وجو..."
                            : "جست‌وجو و تأیید گروه"
                        }
                    </button>

                </div>

                {searchError && (
                    <div className="bg-red-100 text-red-700 rounded-lg p-3 text-sm">
                        {searchError}
                    </div>
                )}

                {selectedGroup?.group_uuid && (
                    <div className="bg-white border border-green-300 rounded-xl p-4 space-y-3">

                        <div className="flex items-center justify-between gap-3">

                            <span className="font-bold text-green-700">
                                ✓ گروه با موفقیت شناسایی شد
                            </span>

                            <button
                                type="button"
                                onClick={changeGroup}
                                className="text-red-600 text-sm"
                            >
                                تغییر گروه
                            </button>

                        </div>

                        <div className="grid md:grid-cols-2 gap-3 text-sm">

                            <div>
                                <span className="text-slate-500">
                                    شناسه گروه:
                                </span>

                                <p className="font-mono text-slate-800 break-all">
                                    {selectedGroup.group_uuid}
                                </p>
                            </div>

                            <div>
                                <span className="text-slate-500">
                                    تعداد اعضا:
                                </span>

                                <p className="font-bold">
                                    {members.length} نفر
                                </p>
                            </div>

                        </div>

                        {members.length > 0 && (
                            <div className="border-t pt-3">
                                <p className="font-bold text-slate-700 mb-2">
                                    اعضای گروه
                                </p>

                                <div className="flex flex-wrap gap-2">
                                    {members.map(person => (
                                        <span
                                            key={person.id}
                                            className="bg-blue-50 text-blue-800 rounded-lg px-3 py-2 text-sm"
                                        >
                                            {person.firstname} {person.lastname}
                                            {person.is_leader ? " (سرگروه)" : ""}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                    </div>
                )}

            </div>

            {/* عنوان خودروها */}

            <div className="flex justify-between items-center">

                <h2 className="text-xl font-bold text-blue-900">
                    🚗 خودروهای گروه
                </h2>

                <button
                    type="button"
                    onClick={addVehicle}
                    disabled={!selectedGroup?.group_uuid}
                    className="bg-blue-700 hover:bg-blue-800 disabled:bg-slate-400 text-white px-5 py-2 rounded-xl"
                >
                    + افزودن خودرو
                </button>

            </div>

            {/* فهرست خودروها */}

            {vehicles.map((vehicle, index) => (

                <div
                    key={index}
                    className="border rounded-2xl p-5 bg-slate-50 shadow-sm space-y-5"
                >

                    <div className="flex justify-between items-center">

                        <h3 className="font-bold text-blue-900">
                            خودرو شماره {index + 1}
                        </h3>

                        {vehicles.length > 1 && (
                            <button
                                type="button"
                                onClick={() => removeVehicle(index)}
                                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl"
                            >
                                حذف خودرو
                            </button>
                        )}

                    </div>

                    {/* اطلاعات خودرو */}

                    <div className="grid md:grid-cols-2 gap-4">

                        <Input
                            title="نوع خودرو"
                            value={vehicle.type}
                            onChange={e =>
                                handleChange(index, "type", e.target.value)
                            }
                        />

                        <Input
                            title="پلاک"
                            value={vehicle.plate}
                            onChange={e =>
                                handleChange(index, "plate", e.target.value)
                            }
                        />

                   
<div className="space-y-2">

    <label className="block text-sm font-bold text-slate-700">
        رنگ خودرو
    </label>

    <div className="flex items-center gap-3">

        <select
            value={vehicle.color}
            onChange={e =>
                handleChange(index, "color", e.target.value)
            }
            className="flex-1 border border-slate-300 rounded-xl p-3 bg-white outline-none focus:ring-2 focus:ring-blue-500"
        >

            <option value="">
                انتخاب رنگ خودرو
            </option>

            {VEHICLE_COLORS.map(color => (
                <option
                    key={color.rgb}
                    value={color.rgb}
                >
                    {color.name} - {color.rgb}
                </option>
            ))}

        </select>

        <div
            className="w-12 h-12 rounded-xl border-2 border-slate-300 shadow-sm shrink-0"
            style={{
                backgroundColor: vehicle.color || "#ffffff"
            }}
            title={vehicle.color || "بدون انتخاب"}
        />

    </div>

    {vehicle.color && (
        <p className="text-xs text-slate-500 font-mono" dir="ltr">
            {vehicle.color}
        </p>
    )}

</div>


                       <Input
    title="رنگ"
    value={vehicle.color}
    onChange={e =>
        handleChange(index, "color", e.target.value)
    }
/>

                        <Input
                            title="مدل"
                            value={vehicle.model}
                            onChange={e =>
                                handleChange(index, "model", e.target.value)
                            }
                        />

                    </div>

                    {/* تصویر خودرو */}

                    <div className="border rounded-xl bg-white p-4 space-y-3">

                        <h4 className="font-bold text-slate-800">
                            تصویر خودرو
                        </h4>

                        <div className="flex flex-col md:flex-row gap-5 items-start">

                            <div className="w-full md:w-64 h-40 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 flex items-center justify-center overflow-hidden">

                                {vehicle.photoPreview ? (
                                    <img
                                        src={vehicle.photoPreview}
                                        alt="تصویر خودرو"
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="text-center text-slate-400">
                                        <div className="text-4xl">🚘</div>

                                        <p className="text-sm mt-2">
                                            تصویر خودرو انتخاب نشده است
                                        </p>
                                    </div>
                                )}

                            </div>

                            <div className="flex-1 space-y-3">

                                <label className="block text-sm font-medium text-slate-700">
                                    انتخاب تصویر خودرو
                                </label>

                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={e => {
                                        handlePhotoChange(
                                            index,
                                            e.target.files?.[0]
                                        );

                                        e.target.value = "";
                                    }}
                                    className="block w-full text-sm border rounded-lg p-3"
                                />

                                <p className="text-xs text-slate-500">
                                    فرمت مجاز JPG، PNG و WEBP
                                    <br />
                                    حداکثر حجم ۵ مگابایت
                                </p>

                                {vehicle.photoPreview && (
                                    <button
                                        type="button"
                                        onClick={() => removePhoto(index)}
                                        className="text-red-600 text-sm"
                                    >
                                        حذف تصویر
                                    </button>
                                )}

                            </div>

                        </div>

                    </div>

                    {/* نحوه تخصیص خودرو */}

                    <div className="border rounded-xl bg-white p-4 space-y-4">

                        <h4 className="font-bold text-slate-800">
                            نحوه تخصیص خودرو
                        </h4>

                        <div className="grid md:grid-cols-2 gap-4">

                            <label
                                className={`border rounded-xl p-4 cursor-pointer ${
                                    vehicle.assignment_type === "group"
                                        ? "border-blue-600 bg-blue-50"
                                        : "border-slate-200"
                                }`}
                            >

                                <div className="flex items-center gap-2">

                                    <input
                                        type="radio"
                                        name={`assignment-${index}`}
                                        value="group"
                                        checked={
                                            vehicle.assignment_type === "group"
                                        }
                                        onChange={() =>
                                            handleAssignmentChange(index, "group")
                                        }
                                    />

                                    <span className="font-bold">
                                        متعلق به کل گروه
                                    </span>

                                </div>

                                <p className="text-sm text-slate-500 mt-2">
                                    خودرو به‌صورت مشترک در اختیار اعضای گروه است.
                                </p>

                            </label>

                            <label
                                className={`border rounded-xl p-4 cursor-pointer ${
                                    vehicle.assignment_type === "person"
                                        ? "border-green-600 bg-green-50"
                                        : "border-slate-200"
                                }`}
                            >

                                <div className="flex items-center gap-2">

                                    <input
                                        type="radio"
                                        name={`assignment-${index}`}
                                        value="person"
                                        checked={
                                            vehicle.assignment_type === "person"
                                        }
                                        onChange={() =>
                                            handleAssignmentChange(index, "person")
                                        }
                                    />

                                    <span className="font-bold">
                                        اختصاص به شخص مشخص
                                    </span>

                                </div>

                                <p className="text-sm text-slate-500 mt-2">
                                    خودرو برای استفاده یا تحویل به یکی از اعضای گروه تعیین می‌شود.
                                </p>

                            </label>

                        </div>

                        {vehicle.assignment_type === "person" && (

                            <div className="space-y-2">

                                <label className="block font-medium text-slate-700">
                                    انتخاب شخص دریافت‌کننده
                                </label>

                                <select
                                    value={vehicle.assigned_person_id}
                                    onChange={e =>
                                        handleChange(
                                            index,
                                            "assigned_person_id",
                                            e.target.value
                                        )
                                    }
                                    className="w-full border border-slate-300 rounded-xl p-3 bg-white"
                                    required
                                >

                                    <option value="">
                                        انتخاب یکی از اعضای گروه
                                    </option>

                                    {members.map(person => (
                                        <option
                                            key={person.id}
                                            value={person.id}
                                        >
                                            {person.firstname} {person.lastname}
                                            {person.is_leader ? " (سرگروه)" : ""}
                                        </option>
                                    ))}

                                </select>

                                {members.length === 0 && (
                                    <p className="text-sm text-red-600">
                                        اعضای گروه دریافت نشده‌اند.
                                    </p>
                                )}

                            </div>

                        )}

                    </div>

                </div>

            ))}

            {/* ثبت خودروها */}

            <div className="flex justify-end">

                <button
                    type="submit"
                    disabled={
                        !selectedGroup?.group_uuid ||
                        submitting ||
                        vehicles.length === 0
                    }
                    className="bg-green-700 hover:bg-green-800 disabled:bg-slate-400 text-white px-8 py-3 rounded-xl font-bold"
                >
                    {submitting
                        ? "در حال ثبت..."
                        : "ثبت خودروها"
                    }
                </button>

            </div>

        </form>
    );
}
