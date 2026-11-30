
import { useState, useEffect } from "react";
import Input from "../components/Input";

const createEquipment = () => ({
    name: "",
    serial_number: "",
    quantity: "1",
    owner: "",
    description: "",
    assignment_type: "group",
    assigned_person_id: "",
    image: null,
    permit_file: null
});

export default function EquipmentForm({
    onFinish,
    onSearchGroup,
    groupUuid = "",
    groupMembers = []
}) {

    // =========================================
    // STATES
    // =========================================

    const [equipments, setEquipments] = useState([
        createEquipment()
    ]);

    const [groupQuery, setGroupQuery] = useState(groupUuid);

    const [selectedGroup, setSelectedGroup] = useState(
        groupUuid
            ? {
                group_uuid: groupUuid,
                persons: groupMembers
            }
            : null
    );

    const [searchLoading, setSearchLoading] = useState(false);
    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // =========================================
    // SYNC GROUP PROPS
    // =========================================

    useEffect(() => {

        if (groupUuid) {

            setGroupQuery(groupUuid);

            setSelectedGroup({
                group_uuid: groupUuid,
                persons: groupMembers || []
            });

        }

    }, [groupUuid, groupMembers]);

    // =========================================
    // GROUP MEMBERS
    // =========================================

    const members = selectedGroup?.persons || [];

    // =========================================
    // SEARCH GROUP
    // =========================================

    const searchGroup = async () => {

        try {

            setError("");
            setSuccess("");

            if (!groupQuery.trim()) {

                setError("شناسه یا نام گروه را وارد کنید.");

                return;

            }

            if (typeof onSearchGroup !== "function") {

                setError("تابع جستجوی گروه به فرم متصل نشده است.");

                return;

            }

            setSearchLoading(true);

            const result = await onSearchGroup(groupQuery.trim());

            const payload = result?.data || result;

            const group = Array.isArray(payload)
                ? payload[0]
                : payload;

            if (!group?.group_uuid) {

                throw new Error(
                    result?.message || "گروه موردنظر پیدا نشد."
                );

            }

            setSelectedGroup(group);

            setGroupQuery(group.group_uuid);

            // پاک کردن شخص انتخاب‌شده قبلی
            setEquipments(prev =>
                prev.map(item => ({
                    ...item,
                    assigned_person_id: ""
                }))
            );

            setSuccess("گروه با موفقیت پیدا و انتخاب شد.");

        } catch (err) {

            console.error("EQUIPMENT GROUP SEARCH ERROR:", err);

            setSelectedGroup(null);

            setError(
                err.message || "خطا در جستجوی گروه"
            );

        } finally {

            setSearchLoading(false);

        }

    };

    // =========================================
    // ADD EQUIPMENT
    // =========================================

    const addEquipment = () => {

        setEquipments(prev => [
            ...prev,
            createEquipment()
        ]);

    };

    // =========================================
    // REMOVE EQUIPMENT
    // =========================================

    const removeEquipment = (index) => {

        setEquipments(prev =>
            prev.filter((_, i) => i !== index)
        );

    };

    // =========================================
    // CHANGE EQUIPMENT
    // =========================================

    const handleChange = (index, field, value) => {

        setEquipments(prev =>
            prev.map((item, i) =>
                i === index
                    ? {
                        ...item,
                        [field]: value
                    }
                    : item
            )
        );

    };

    // =========================================
    // FILE UPLOAD
    // =========================================

    const handleFileChange = (index, field, file) => {

        if (!file) return;

        if (field === "image") {

            const allowedTypes = [
                "image/jpeg",
                "image/png",
                "image/webp"
            ];

            if (!allowedTypes.includes(file.type)) {

                setError("فرمت تصویر باید JPG، PNG یا WEBP باشد.");

                return;

            }

            if (file.size > 5 * 1024 * 1024) {

                setError("حجم تصویر نباید بیشتر از ۵ مگابایت باشد.");

                return;

            }

        }

        setError("");

        handleChange(index, field, file);

    };

    // =========================================
    // SUBMIT EQUIPMENTS
    // =========================================

   
// =========================================
// SUBMIT EQUIPMENTS
// =========================================

const submit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    // بررسی گروه
    if (!selectedGroup?.group_uuid) {
        setError("ابتدا گروه پرسنلی را جستجو و انتخاب کنید.");
        return;
    }

    // بررسی تعداد تجهیزات
    if (!equipments.length) {
        setError("حداقل یک تجهیز باید ثبت شود.");
        return;
    }

    // جلوگیری از ثبت هم‌زمان
    if (loading) return;

    // اعتبارسنجی اطلاعات
    for (let i = 0; i < equipments.length; i++) {
        const item = equipments[i];

        if (!item.name?.trim()) {
            setError(`نام تجهیز شماره ${i + 1} الزامی است.`);
            return;
        }

        if (
            !Number.isInteger(Number(item.quantity)) ||
            Number(item.quantity) < 1
        ) {
            setError(`تعداد تجهیز شماره ${i + 1} معتبر نیست.`);
            return;
        }

        if (
            item.assignment_type === "person" &&
            !item.assigned_person_id
        ) {
            setError(
                `برای تجهیز شماره ${i + 1} باید پرسنل را انتخاب کنید.`
            );
            return;
        }

        if (
            item.image &&
            !(item.image instanceof File)
        ) {
            setError(`تصویر تجهیز شماره ${i + 1} معتبر نیست.`);
            return;
        }

        if (
            item.image instanceof File &&
            item.image.size > 5 * 1024 * 1024
        ) {
            setError(`حجم تصویر تجهیز شماره ${i + 1} بیشتر از ۵ مگابایت است.`);
            return;
        }
    }

    try {
        setLoading(true);

        // آماده‌سازی اطلاعات تجهیزات
        const payload = equipments.map((item, index) => ({
            title: item.name.trim(),

            serial_number: item.serial_number || null,

            quantity: Number(item.quantity),

            owner: item.owner || null,

            description: item.description || null,

            group_uuid: selectedGroup.group_uuid,

            assignment_type: item.assignment_type,

            person_id:
                item.assignment_type === "person"
                    ? Number(item.assigned_person_id)
                    : null,

            // تصویر واقعی تجهیز
            photo: item.image instanceof File
                ? item.image
                : null,

            // فایل مجوز؛ فعلاً در Home ارسال نمی‌شود
            permit_file: item.permit_file || null
        }));

        // لاگ اطلاعات بدون چاپ محتوای فایل
        console.log(
            "EQUIPMENT GROUP UUID:",
            selectedGroup.group_uuid
        );

        console.log(
            "EQUIPMENT PAYLOAD:",
            payload.map(item => ({
                ...item,
                photo: item.photo?.name || null,
                permit_file: item.permit_file?.name || null
            }))
        );

        // فقط یک بار ارسال به Home.jsx
        const result = await onFinish(payload, selectedGroup);

        console.log("EQUIPMENT SUBMIT RESULT:", result);

        setSuccess("تجهیزات با موفقیت ثبت شدند.");

    } catch (err) {
        console.error("EQUIPMENT SUBMIT ERROR:", err);

        setError(
            err.response?.data?.message ||
            err.message ||
            "خطا در ثبت تجهیزات"
        );

    } finally {
        setLoading(false);
    }
};

    // =========================================
    // RENDER
    // =========================================

    return (

        <form
            onSubmit={submit}
            className="space-y-6"
        >

            {/* ================================= */}
            {/* GROUP SEARCH */}
            {/* ================================= */}

            <div className="bg-white border rounded-2xl p-5 shadow-sm space-y-4">

                <h2 className="text-xl font-bold text-slate-800">

                    🔎 جستجو و انتخاب گروه پرسنلی

                </h2>

                <div className="flex flex-col md:flex-row gap-3">

                    <div className="flex-1">

                        <Input
                            title="شناسه گروه، نام گروه یا شماره درخواست"
                            value={groupQuery}
                            onChange={e => {
                                setGroupQuery(e.target.value);
                                setSelectedGroup(null);
                                setSuccess("");
                            }}
                        />

                    </div>

                    <div className="flex items-end">

                        <button
                            type="button"
                            onClick={searchGroup}
                            disabled={searchLoading}
                            className="w-full md:w-auto bg-blue-700 hover:bg-blue-800 disabled:bg-gray-400 text-white px-6 py-3 rounded-xl"
                        >

                            {searchLoading
                                ? "در حال جستجو..."
                                : "جستجو و تأیید گروه"
                            }

                        </button>

                    </div>

                </div>

                {/* GROUP DETAILS */}

                {selectedGroup && (

                    <div className="bg-green-50 border border-green-300 rounded-xl p-4 space-y-3">

                        <div className="flex items-center justify-between">

                            <span className="font-bold text-green-800">

                                <span className="mr-1">✓</span>
                                گروه انتخاب شده

                            </span>

                            <span className="text-sm text-green-700">

                                {members.length} نفر عضو

                            </span>

                        </div>

                        <div>

                            <span className="text-sm text-gray-600">

                                Group UUID:

                            </span>

                            <div className="font-mono text-sm break-all text-slate-800">

                                {selectedGroup.group_uuid}

                            </div>

                        </div>

                        {/* MEMBERS */}

                        {members.length > 0 && (

                            <div>

                                <div className="font-bold text-sm mb-2">

                                    اعضای گروه:

                                </div>

                                <div className="flex flex-wrap gap-2">

                                    {members.map(person => (

                                        <span
                                            key={person.id}
                                            className="bg-white border border-green-200 rounded-lg px-3 py-2 text-sm"
                                        >

                                            {person.firstname} {person.lastname}

                                        </span>

                                    ))}

                                </div>

                            </div>

                        )}

                    </div>

                )}

            </div>

            {/* ================================= */}
            {/* MESSAGES */}
            {/* ================================= */}

            {error && (

                <div className="bg-red-100 border border-red-300 text-red-700 p-3 rounded-xl">

                    {error}

                </div>

            )}

            {success && (

                <div className="bg-green-100 border border-green-300 text-green-800 p-3 rounded-xl">

                    {success}

                </div>

            )}

            {/* ================================= */}
            {/* EQUIPMENT TITLE */}
            {/* ================================= */}

            <div className="flex justify-between items-center">

                <h2 className="text-xl font-bold">

                    🧰 تجهیزات همراه

                </h2>

                <button
                    type="button"
                    onClick={addEquipment}
                    className="bg-blue-700 hover:bg-blue-800 text-white px-5 py-2 rounded-xl"
                >

                    + افزودن تجهیز

                </button>

            </div>

            {/* ================================= */}
            {/* EQUIPMENT LIST */}
            {/* ================================= */}

            {equipments.map((equipment, index) => (

                <div
                    key={index}
                    className="border rounded-2xl p-5 bg-slate-50 shadow space-y-4"
                >

                    <div className="flex justify-between items-center">

                        <h3 className="font-bold text-lg">

                            تجهیز شماره {index + 1}

                        </h3>

                        {equipments.length > 1 && (

                            <button
                                type="button"
                                onClick={() => removeEquipment(index)}
                                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl"
                            >

                                حذف تجهیز

                            </button>

                        )}

                    </div>

                    {/* BASIC INFORMATION */}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                        <Input
                            title="نام تجهیز"
                            value={equipment.name}
                            onChange={e =>
                                handleChange(index, "name", e.target.value)
                            }
                        />

                        <Input
                            title="شماره سریال"
                            value={equipment.serial_number}
                            onChange={e =>
                                handleChange(index, "serial_number", e.target.value)
                            }
                        />

                        <Input
                            title="تعداد"
                            value={equipment.quantity}
                            onChange={e =>
                                handleChange(index, "quantity", e.target.value)
                            }
                        />

                        <Input
                            title="مالک تجهیز (اختیاری)"
                            value={equipment.owner}
                            onChange={e =>
                                handleChange(index, "owner", e.target.value)
                            }
                        />

                    </div>

                    {/* ASSIGNMENT TYPE */}

                    <div className="border rounded-xl p-4 bg-white space-y-3">

                        <label className="font-bold block">

                            نحوه تخصیص تجهیز

                        </label>

                        <div className="flex flex-wrap gap-5">

                            <label className="flex items-center gap-2 cursor-pointer">

                                <input
                                    type="radio"
                                    name={`assignment-${index}`}
                                    value="group"
                                    checked={equipment.assignment_type === "group"}
                                    onChange={() => {

                                        handleChange(
                                            index,
                                            "assignment_type",
                                            "group"
                                        );

                                        handleChange(
                                            index,
                                            "assigned_person_id",
                                            ""
                                        );

                                    }}
                                />

                                <span>

                                    کل گروه پرسنلی

                                </span>

                            </label>

                            <label className="flex items-center gap-2 cursor-pointer">

                                <input
                                    type="radio"
                                    name={`assignment-${index}`}
                                    value="person"
                                    checked={equipment.assignment_type === "person"}
                                    onChange={() =>

                                        handleChange(
                                            index,
                                            "assignment_type",
                                            "person"
                                        )

                                    }
                                />

                                <span>

                                    شخص مشخص از گروه

                                </span>

                            </label>

                        </div>

                        {equipment.assignment_type === "person" && (

                            <div>

                                <label className="block font-bold mb-2">

                                    انتخاب پرسنل

                                </label>

                                <select
                                    value={equipment.assigned_person_id}
                                    onChange={e =>
                                        handleChange(
                                            index,
                                            "assigned_person_id",
                                            e.target.value
                                        )
                                    }
                                    className="w-full border rounded-xl p-3 bg-white"
                                >

                                    <option value="">

                                        انتخاب پرسنل

                                    </option>

                                    {members.map(person => (

                                        <option
                                            key={person.id}
                                            value={person.id}
                                        >

                                            {person.firstname} {person.lastname}

                                        </option>

                                    ))}

                                </select>

                                {members.length === 0 && (

                                    <p className="text-red-600 text-sm mt-2">

                                        اعضای گروه برای انتخاب پرسنل موجود نیستند.

                                    </p>

                                )}

                            </div>

                        )}

                    </div>

                    {/* DESCRIPTION */}

                    <div>

                        <label className="font-bold block mb-2">

                            توضیحات

                        </label>

                        <textarea
                            rows="3"
                            value={equipment.description}
                            onChange={e =>
                                handleChange(index, "description", e.target.value)
                            }
                            className="w-full border rounded-xl p-3"
                        />

                    </div>

                    {/* FILES */}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                        <div>

                            <label className="font-bold block mb-2">

                                تصویر تجهیز

                            </label>

                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={e =>
                                    handleFileChange(
                                        index,
                                        "image",
                                        e.target.files?.[0]
                                    )
                                }
                                className="w-full border rounded-xl p-2 bg-white"
                            />

                            {equipment.image && (

                                <p className="text-sm text-green-700 mt-2">

                                    {equipment.image.name}

                                </p>

                            )}

                        </div>

                        <div>

                            <label className="font-bold block mb-2">

                                فایل مجوز

                            </label>

                            <input
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={e =>
                                    handleFileChange(
                                        index,
                                        "permit_file",
                                        e.target.files?.[0]
                                    )
                                }
                                className="w-full border rounded-xl p-2 bg-white"
                            />

                            {equipment.permit_file && (

                                <p className="text-sm text-green-700 mt-2">

                                    {equipment.permit_file.name}

                                </p>

                            )}

                        </div>

                    </div>

                </div>

            ))}

            {/* ================================= */}
            {/* SUBMIT */}
            {/* ================================= */}

            <div className="flex justify-end">

                <button
                    type="submit"
                    disabled={loading || !selectedGroup?.group_uuid}
                    className="bg-green-700 hover:bg-green-800 disabled:bg-gray-400 text-white px-8 py-3 rounded-xl"
                >

                    {loading
                        ? "در حال ثبت..."
                        : "ثبت تجهیزات"
                    }

                </button>

            </div>

        </form>

    );

}
