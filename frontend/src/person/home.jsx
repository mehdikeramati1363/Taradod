
import { useState } from "react";

import api from "../services/api";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import Modal from "../components/Modal";

import PersonTable from "../forms/PersonTable";
import PersonForm from "../forms/PersonForm";
import VehicleForm from "../forms/VehicleForm";
import EquipmentForm from "../forms/EquipmentForm";

import {
    UserPlus,
    Car,
    Settings,
    Users,
    AlertCircle,
    CheckCircle2
} from "lucide-react";


// =====================================================
// HELPERS
// =====================================================

const extractRecords = (response, key) => {
    const data = response?.data ?? response;

    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.[key])) return data[key];
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.data?.[key])) return data.data[key];

    if (data && typeof data === "object" && data.id !== undefined) {
        return [data];
    }

    return [];
};


const appendUnique = (previous, incoming) => {
    const existingIds = new Set(
        previous
            .filter(item => item.id != null)
            .map(item => String(item.id))
    );

    const newRecords = incoming.filter(item => {
        if (!item || typeof item !== "object") return false;
        if (item.id == null) return true;

        return !existingIds.has(String(item.id));
    });

    return [...previous, ...newRecords];
};


const removeFileObjects = (item) => {
    const { photo, personal_photo, ...rest } = item;
    return rest;
};


// =====================================================
// HOME
// =====================================================

export default function Home() {

    // =====================================================
    // 1. STATE MANAGEMENT
    // =====================================================

    const [persons, setPersons] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [equipments, setEquipments] = useState([]);

    const [modal, setModal] = useState(null);

    const [selectedPerson, setSelectedPerson] = useState(null);
    const [selectedGroup, setSelectedGroup] = useState(null);

    const [error, setError] = useState("");
    const [lastUpdate, setLastUpdate] = useState(null);


    // =====================================================
    // 2. SEARCH GROUP
    // GET /api/groups/search?q=...
    // =====================================================

    const handleSearchGroup = async (query) => {

        const searchText = String(query || "").trim();

        if (!searchText) {
            throw new Error("شناسه گروه را وارد کنید.");
        }

        try {

            const response = await api.get("/groups/search", {
                params: { q: searchText }
            });

            const payload = response.data;

            console.log("GROUP SEARCH RESPONSE:", payload);

            if (payload?.success === false) {
                throw new Error(
                    payload.message || "خطا در جست‌وجوی گروه"
                );
            }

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

            if (groups.length > 1) {
                throw new Error(
                    "چند گروه پیدا شد؛ لطفاً شناسه دقیق گروه را وارد کنید."
                );
            }

            const group = groups[0];

            if (!group.group_uuid) {
                throw new Error("شناسه گروه معتبر نیست.");
            }

            const normalizedGroup = {
                ...group,
                persons: Array.isArray(group.persons)
                    ? group.persons
                    : []
            };

            setSelectedGroup(normalizedGroup);

            return normalizedGroup;

        } catch (err) {

            console.error(
                "GROUP SEARCH ERROR:",
                err.response?.data || err
            );

            throw new Error(
                err.response?.data?.message ||
                err.message ||
                "خطا در جست‌وجوی گروه"
            );
        }
    };


    // =====================================================
    // 3. FINISH PERSON FORM
    // POST /api/persons
    // =====================================================

    const finishPerson = async (createdPersons) => {

        try {

            console.log("PERSON FORM SUBMITTED:", createdPersons);

            const savedPersons = extractRecords(
                createdPersons,
                "persons"
            );

            if (savedPersons.length === 0) {
                throw new Error(
                    "ثبت انجام شده است، اما اطلاعات اشخاص از پاسخ Backend دریافت نشد."
                );
            }

            setPersons(previous =>
                appendUnique(previous, savedPersons)
            );

            setLastUpdate(new Date());

            console.log("NEW PERSONS ADDED:", savedPersons);

            setModal(null);
            setSelectedPerson(null);
            setSelectedGroup(null);

        } catch (err) {

            console.error("FINISH PERSON ERROR:", err);

            alert(err.message || "خطا در نمایش اشخاص ثبت‌شده");

            throw err;
        }
    };


    // =====================================================
    // 4. UPDATE PERSON
    // اتصال نهایی به PersonForm و Backend پس از بررسی آن‌ها
    // =====================================================

    const finishPersonUpdate = async (updatedPerson) => {

        try {

            if (!selectedPerson?.id) {
                throw new Error("شخصی برای ویرایش انتخاب نشده است.");
            }

            // این تابع در صورتی قابل استفاده است که PersonForm
            // اطلاعات به‌روزشده را به onFinish تحویل دهد.
            const saved = extractRecords(
                updatedPerson,
                "persons"
            )[0];

            if (!saved?.id) {
                throw new Error(
                    "پاسخ ویرایش شامل اطلاعات شخص به‌روزشده نیست."
                );
            }

            setPersons(previous =>
                previous.map(item =>
                    String(item.id) === String(saved.id)
                        ? { ...item, ...saved }
                        : item
                )
            );

            setSelectedPerson(null);
            setSelectedGroup(null);
            setModal(null);
            setLastUpdate(new Date());

            alert("اطلاعات شخص با موفقیت به‌روزرسانی شد.");

        } catch (err) {

            console.error("UPDATE PERSON ERROR:", err);

            alert(
                err.response?.data?.message ||
                err.message ||
                "خطا در ویرایش اطلاعات شخص"
            );

            throw err;
        }
    };


    // =====================================================
    // 5. DELETE PERSON
    // DELETE /api/persons/:id
    // =====================================================

    const handleDeletePerson = async (person) => {

        if (!person?.id) {
            alert("شناسه شخص معتبر نیست.");
            return;
        }

        const fullName = [
            person.first_name,
            person.last_name
        ].filter(Boolean).join(" ");

        const confirmed = window.confirm(
            `آیا از حذف ${fullName || "این شخص"} اطمینان دارید؟`
        );

        if (!confirmed) return;

        try {

            console.log("DELETE PERSON ID:", person.id);

            const response = await api.delete(
                `/persons/${person.id}`
            );

            if (response.data?.success === false) {
                throw new Error(
                    response.data.message || "حذف شخص ناموفق بود."
                );
            }

            setPersons(previous =>
                previous.filter(item =>
                    String(item.id) !== String(person.id)
                )
            );

            if (
                selectedPerson &&
                String(selectedPerson.id) === String(person.id)
            ) {
                setSelectedPerson(null);
                setModal(null);
            }

            setLastUpdate(new Date());

            alert("شخص با موفقیت حذف شد.");

        } catch (err) {

            console.error(
                "DELETE PERSON ERROR:",
                err.response?.data || err
            );

            alert(
                err.response?.data?.message ||
                err.message ||
                "خطا در حذف شخص"
            );
        }
    };


    // =====================================================
    // 6. FINISH VEHICLE FORM
    // POST /api/vehicles
    // =====================================================

    const finishVehicle = async (vehiclesData, groupFromForm) => {

        try {

            const group = groupFromForm || selectedGroup;

            if (!group?.group_uuid) {
                throw new Error("گروه پرسنلی انتخاب نشده است.");
            }

            if (!Array.isArray(vehiclesData) || vehiclesData.length === 0) {
                throw new Error("اطلاعات خودرویی برای ثبت ارسال نشده است.");
            }

            const formData = new FormData();

            formData.append("group_uuid", group.group_uuid);

            const vehiclePayload = vehiclesData.map((vehicle, index) => {

                if (!vehicle.type?.trim()) {
                    throw new Error(
                        `نوع خودروی شماره ${index + 1} مشخص نشده است.`
                    );
                }

                if (!vehicle.plate?.trim()) {
                    throw new Error(
                        `پلاک خودروی شماره ${index + 1} مشخص نشده است.`
                    );
                }

                if (
                    vehicle.assignment_type === "person" &&
                    (
                        !vehicle.assigned_person_id ||
                        !Number.isSafeInteger(
                            Number(vehicle.assigned_person_id)
                        )
                    )
                ) {
                    throw new Error(
                        `شخص مسئول خودروی شماره ${index + 1} معتبر نیست.`
                    );
                }

                if (vehicle.assignment_type === "person") {

                    const personExists = group.persons?.some(
                        person =>
                            Number(person.id) ===
                            Number(vehicle.assigned_person_id)
                    );

                    if (!personExists) {
                        throw new Error(
                            `شخص انتخاب‌شده برای خودروی شماره ${index + 1} عضو این گروه نیست.`
                        );
                    }
                }

                return {
                    group_uuid: group.group_uuid,
                    car_type: vehicle.type.trim(),
                    plate: vehicle.plate.trim(),
                    chassis: vehicle.chassis?.trim() || null,
                    color: vehicle.color?.trim() || null,
                    model: vehicle.model?.trim() || null,
                    assignment_type: vehicle.assignment_type || "group",
                    assigned_person_id:
                        vehicle.assignment_type === "person"
                            ? Number(vehicle.assigned_person_id)
                            : null
                };
            });

            formData.append(
                "vehicles",
                JSON.stringify(vehiclePayload)
            );

            vehiclesData.forEach((vehicle, index) => {
                if (vehicle.photo instanceof File) {
                    formData.append(
                        `vehicles[${index}][photo]`,
                        vehicle.photo
                    );
                }
            });

            console.log("VEHICLE PAYLOAD:", vehiclePayload);

            const response = await api.post(
                "/vehicles",
                formData
            );

            console.log("VEHICLE STORE RESPONSE:", response.data);

            if (!response.data?.success) {
                throw new Error(
                    response.data?.message || "ثبت خودروها ناموفق بود."
                );
            }

            let savedVehicles = extractRecords(
                response.data,
                "vehicles"
            );

            if (savedVehicles.length === 0) {
                savedVehicles = vehiclesData.map((vehicle, index) => ({
                    ...removeFileObjects(vehicle),
                    ...vehiclePayload[index],
                    photoPreview: vehicle.photoPreview || null
                }));
            }

            setVehicles(previous =>
                appendUnique(previous, savedVehicles)
            );

            setLastUpdate(new Date());
            setModal(null);
            setSelectedGroup(null);

            alert("خودروها با موفقیت ثبت شدند.");

            return response.data;

        } catch (err) {

            console.error(
                "VEHICLE REGISTRATION ERROR:",
                err.response?.data || err
            );

            alert(
                err.response?.data?.message ||
                err.message ||
                "خطا در ثبت اطلاعات خودرو."
            );

            throw err;
        }
    };


    // =====================================================
    // 7. FINISH EQUIPMENT FORM
    // POST /api/equipments
    // =====================================================

    const finishEquipment = async (data, group) => {

        try {

            const selected = group || selectedGroup;

            if (!selected?.group_uuid) {
                throw new Error("گروه پرسنلی انتخاب نشده است.");
            }

            if (!Array.isArray(data) || data.length === 0) {
                throw new Error("حداقل یک تجهیز باید ثبت شود.");
            }

            const formData = new FormData();

            formData.append(
                "group_uuid",
                selected.group_uuid
            );

            let photoIndex = 0;

            const equipmentPayload = data.map((item, index) => {

                const title = String(
                    item.title || item.name || ""
                ).trim();

                const quantity = Number(item.quantity);

                if (!title) {
                    throw new Error(
                        `عنوان تجهیز شماره ${index + 1} الزامی است.`
                    );
                }

                if (!Number.isInteger(quantity) || quantity < 1) {
                    throw new Error(
                        `تعداد تجهیز شماره ${index + 1} معتبر نیست.`
                    );
                }

                let currentPhotoIndex = null;

                if (item.photo instanceof File) {

                    currentPhotoIndex = photoIndex++;

                    formData.append(
                        "photos",
                        item.photo
                    );
                }

                return {
                    title,
                    quantity,
                    description: item.description || null,
                    applicant_id: item.applicant_id || null,
                    person_id: item.person_id || null,
                    photoIndex: currentPhotoIndex
                };
            });

            formData.append(
                "equipments",
                JSON.stringify(equipmentPayload)
            );

            console.log("EQUIPMENT PAYLOAD:", equipmentPayload);

            const response = await api.post(
                "/equipments",
                formData
            );

            console.log("EQUIPMENT STORE RESPONSE:", response.data);

            if (!response.data?.success) {
                throw new Error(
                    response.data?.message || "ثبت تجهیزات ناموفق بود."
                );
            }

            let savedEquipments = extractRecords(
                response.data,
                "equipments"
            );

            if (savedEquipments.length === 0) {
                savedEquipments = data.map((item, index) => ({
                    ...removeFileObjects(item),
                    ...equipmentPayload[index],
                    photoPreview: item.photoPreview || null
                }));
            }

            setEquipments(previous =>
                appendUnique(previous, savedEquipments)
            );

            setLastUpdate(new Date());
            setModal(null);
            setSelectedGroup(null);

            alert("تجهیزات و تصاویر با موفقیت ثبت شدند.");

            return response.data;

        } catch (err) {

            console.error(
                "SAVE EQUIPMENT ERROR:",
                err.response?.data || err
            );

            alert(
                err.response?.data?.message ||
                err.message ||
                "خطا در ثبت تجهیزات"
            );

            throw err;
        }
    };


    // =====================================================
    // 8. SELECT PERSON
    // =====================================================

    const handleSelectPerson = (person) => {
        console.log("SELECTED PERSON:", person);
        setSelectedPerson(person);
    };


    // =====================================================
    // 9. OPEN MODAL
    // =====================================================

    const openModal = (type) => {
        setSelectedPerson(null);
        setError("");
        setSelectedGroup(null);
        setModal(type);
    };


    // =====================================================
    // 10. CLOSE MODAL
    // =====================================================

    const closeModal = () => {
        setModal(null);
        setSelectedPerson(null);
        setSelectedGroup(null);
        setError("");
    };


    // =====================================================
    // 11. LAST UPDATE
    // =====================================================

    const formattedLastUpdate = lastUpdate
        ? lastUpdate.toLocaleTimeString("fa-IR")
        : "هنوز اطلاعاتی ثبت نشده";


    // =====================================================
    // 12. UI
    // =====================================================

    return (

        <div dir="rtl" className="min-h-screen bg-slate-100">

            <Sidebar />

            <main className="mr-72 p-8">

                {/* PAGE TITLE */}

                <div className="
                    flex flex-col lg:flex-row
                    lg:items-center lg:justify-between
                    gap-4 mt-6 mb-8
                ">

                    <div>
                        <h1 className="text-3xl font-bold text-blue-900">
                            سامانه مدیریت تردد فرودگاه
                        </h1>

                        <p className="text-gray-500 mt-2">
                            مدیریت اطلاعات اشخاص، خودروها و تجهیزات
                        </p>
                    </div>

                    <div className="
                        hidden md:flex items-center gap-2
                        px-4 py-3 bg-white rounded-xl
                        shadow-sm text-sm text-gray-500
                    ">
                        <CheckCircle2 size={18} />
                        <span>آخرین ثبت:</span>

                        <span className="font-bold text-gray-700">
                            {formattedLastUpdate}
                        </span>
                    </div>

                </div>


                {/* ERROR MESSAGE */}

                {error && (
                    <div className="
                        mb-8 flex items-center gap-3
                        p-4 rounded-2xl bg-red-50
                        border border-red-200 text-red-700
                    ">
                        <AlertCircle size={22} />
                        <span>{error}</span>
                    </div>
                )}


                {/* MAIN ACTION CARDS */}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                    <button
                        type="button"
                        onClick={() => openModal("person")}
                        className="
                            h-64 rounded-3xl
                            bg-gradient-to-l from-blue-900 to-cyan-500
                            text-white shadow-2xl
                            hover:scale-[1.02] transition duration-300
                            flex flex-col justify-center items-center gap-5
                        "
                    >
                        <UserPlus size={78} />

                        <span className="text-2xl font-bold">
                            مشخصات شخص
                        </span>

                        <span className="text-sm opacity-80">
                            ثبت و مدیریت اشخاص و گروه‌های پرسنلی
                        </span>
                    </button>


                    <button
                        type="button"
                        onClick={() => openModal("vehicle")}
                        className="
                            h-64 rounded-3xl
                            bg-gradient-to-l from-green-800 to-green-500
                            text-white shadow-2xl
                            hover:scale-[1.02] transition duration-300
                            flex flex-col justify-center items-center gap-5
                        "
                    >
                        <Car size={78} />

                        <span className="text-2xl font-bold">
                            خودروها
                        </span>

                        <span className="text-sm opacity-80">
                            ثبت و مدیریت خودروها
                        </span>
                    </button>


                    <button
                        type="button"
                        onClick={() => openModal("equipment")}
                        className="
                            h-64 rounded-3xl
                            bg-gradient-to-l from-orange-700 to-orange-400
                            text-white shadow-2xl
                            hover:scale-[1.02] transition duration-300
                            flex flex-col justify-center items-center gap-5
                        "
                    >
                        <Settings size={78} />

                        <span className="text-2xl font-bold">
                            تجهیزات
                        </span>

                        <span className="text-sm opacity-80">
                            ثبت و مدیریت تجهیزات
                        </span>
                    </button>

                </div>


                {/* STATISTICS */}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-8">

                    <div className="
                        bg-white rounded-2xl shadow p-5
                        flex items-center justify-between
                    ">
                        <div>
                            <p className="text-gray-500 text-sm">
                                اشخاص ثبت‌شده در این نشست
                            </p>

                            <p className="text-3xl font-bold text-blue-900 mt-2">
                                {persons.length}
                            </p>
                        </div>

                        <div className="
                            w-14 h-14 rounded-2xl
                            bg-blue-100 text-blue-900
                            flex items-center justify-center
                        ">
                            <Users size={28} />
                        </div>
                    </div>


                    <div className="
                        bg-white rounded-2xl shadow p-5
                        flex items-center justify-between
                    ">
                        <div>
                            <p className="text-gray-500 text-sm">
                                خودروهای ثبت‌شده در این نشست
                            </p>

                            <p className="text-3xl font-bold text-green-700 mt-2">
                                {vehicles.length}
                            </p>
                        </div>

                        <div className="
                            w-14 h-14 rounded-2xl
                            bg-green-100 text-green-700
                            flex items-center justify-center
                        ">
                            <Car size={28} />
                        </div>
                    </div>


                    <div className="
                        bg-white rounded-2xl shadow p-5
                        flex items-center justify-between
                    ">
                        <div>
                            <p className="text-gray-500 text-sm">
                                تجهیزات ثبت‌شده در این نشست
                            </p>

                            <p className="text-3xl font-bold text-orange-600 mt-2">
                                {equipments.length}
                            </p>
                        </div>

                        <div className="
                            w-14 h-14 rounded-2xl
                            bg-orange-100 text-orange-600
                            flex items-center justify-center
                        ">
                            <Settings size={28} />
                        </div>
                    </div>

                </div>


                {/* PERSON TABLE */}

                <div className="w-full mt-10">

                    <div className="bg-white rounded-3xl shadow-lg overflow-hidden">

                        <div className="
                            p-6 border-b border-gray-100
                            flex flex-col md:flex-row
                            md:items-center md:justify-between gap-4
                        ">

                            <div>
                                <h2 className="text-xl font-bold text-blue-900">
                                    لیست اشخاص ثبت‌شده
                                </h2>

                                <p className="text-gray-500 text-sm mt-1">
                                    اشخاصی که در نشست فعلی ثبت شده‌اند
                                </p>
                            </div>

                            <span className="
                                px-4 py-2 rounded-xl
                                bg-blue-50 text-blue-900
                                text-sm font-bold
                            ">
                                {persons.length} نفر
                            </span>

                        </div>


                        <div className="p-5">

                            {persons.length === 0 ? (

                                <div className="py-16 text-center text-gray-500">

                                    <Users
                                        size={42}
                                        className="mx-auto mb-4 opacity-40"
                                    />

                                    <p className="font-bold">
                                        هنوز شخصی ثبت نشده است
                                    </p>

                                    <p className="text-sm mt-2">
                                        پس از ثبت اطلاعات تکی یا گروهی،
                                        اشخاص در این قسمت نمایش داده می‌شوند.
                                    </p>

                                </div>

                            ) : (

                                <PersonTable
                                    persons={persons}
                                    onSelect={handleSelectPerson}
                                    onEdit={(person) => {
                                        setSelectedPerson(person);
                                        setModal("editPerson");
                                    }}
                                    onDelete={handleDeletePerson}
                                />

                            )}

                        </div>

                    </div>

                </div>


                {/* VEHICLES SESSION LIST */}

                <div className="w-full mt-8">

                    <div className="bg-white rounded-3xl shadow-lg overflow-hidden">

                        <div className="
                            p-6 border-b border-gray-100
                            flex items-center justify-between
                        ">
                            <div>
                                <h2 className="text-xl font-bold text-green-800">
                                    خودروهای ثبت‌شده
                                </h2>

                                <p className="text-gray-500 text-sm mt-1">
                                    اطلاعات خودروهای ثبت‌شده در نشست فعلی
                                </p>
                            </div>

                            <span className="
                                px-4 py-2 rounded-xl
                                bg-green-50 text-green-800
                                font-bold text-sm
                            ">
                                {vehicles.length} خودرو
                            </span>
                        </div>


                        <div className="p-5">

                            {vehicles.length === 0 ? (

                                <div className="py-12 text-center text-gray-500">
                                    <Car
                                        size={40}
                                        className="mx-auto mb-3 opacity-40"
                                    />

                                    <p className="font-bold">
                                        هنوز خودرویی ثبت نشده است
                                    </p>
                                </div>

                            ) : (

                                <div className="overflow-x-auto">

                                    <table className="w-full text-sm text-right">

                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="p-3">ردیف</th>
                                                <th className="p-3">نوع خودرو</th>
                                                <th className="p-3">پلاک</th>
                                                <th className="p-3">مدل</th>
                                                <th className="p-3">رنگ</th>
                                                <th className="p-3">شناسه گروه</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {vehicles.map((vehicle, index) => (
                                                <tr
                                                    key={vehicle.id ?? `vehicle-${index}`}
                                                    className="border-b hover:bg-gray-50"
                                                >
                                                    <td className="p-3">
                                                        {index + 1}
                                                    </td>

                                                    <td className="p-3 font-bold">
                                                        {vehicle.car_type || vehicle.type || "-"}
                                                    </td>

                                                    <td className="p-3">
                                                        {vehicle.plate || "-"}
                                                    </td>

                                                    <td className="p-3">
                                                        {vehicle.model || "-"}
                                                    </td>

                                                    <td className="p-3">
                                                        {vehicle.color || "-"}
                                                    </td>

                                                    <td className="p-3 text-xs">
                                                        {vehicle.group_uuid || "-"}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>

                                    </table>

                                </div>
                            )}

                        </div>

                    </div>

                </div>


                {/* EQUIPMENT SESSION LIST */}

                <div className="w-full mt-8 mb-10">

                    <div className="bg-white rounded-3xl shadow-lg overflow-hidden">

                        <div className="
                            p-6 border-b border-gray-100
                            flex items-center justify-between
                        ">
                            <div>
                                <h2 className="text-xl font-bold text-orange-700">
                                    تجهیزات ثبت‌شده
                                </h2>

                                <p className="text-gray-500 text-sm mt-1">
                                    اطلاعات تجهیزات ثبت‌شده در نشست فعلی
                                </p>
                            </div>

                            <span className="
                                px-4 py-2 rounded-xl
                                bg-orange-50 text-orange-700
                                font-bold text-sm
                            ">
                                {equipments.length} تجهیز
                            </span>
                        </div>


                        <div className="p-5">

                            {equipments.length === 0 ? (

                                <div className="py-12 text-center text-gray-500">
                                    <Settings
                                        size={40}
                                        className="mx-auto mb-3 opacity-40"
                                    />

                                    <p className="font-bold">
                                        هنوز تجهیزی ثبت نشده است
                                    </p>
                                </div>

                            ) : (

                                <div className="overflow-x-auto">

                                    <table className="w-full text-sm text-right">

                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="p-3">ردیف</th>
                                                <th className="p-3">عنوان تجهیز</th>
                                                <th className="p-3">تعداد</th>
                                                <th className="p-3">توضیحات</th>
                                                <th className="p-3">گروه</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {equipments.map((equipment, index) => (
                                                <tr
                                                    key={equipment.id ?? `equipment-${index}`}
                                                    className="border-b hover:bg-gray-50"
                                                >
                                                    <td className="p-3">
                                                        {index + 1}
                                                    </td>

                                                    <td className="p-3 font-bold">
                                                        {equipment.title || equipment.name || "-"}
                                                    </td>

                                                    <td className="p-3">
                                                        {equipment.quantity || 0}
                                                    </td>

                                                    <td className="p-3">
                                                        {equipment.description || "-"}
                                                    </td>

                                                    <td className="p-3 text-xs">
                                                        {equipment.group_uuid || "-"}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>

                                    </table>

                                </div>
                            )}

                        </div>

                    </div>

                </div>

            </main>


            {/* =====================================================
                PERSON CREATE MODAL
            ===================================================== */}

            {modal === "person" && (
                <Modal
                    title="ثبت مشخصات شخص"
                    onClose={closeModal}
                >
                    <PersonForm
                        onFinish={finishPerson}
                        selectedGroup={selectedGroup}
                        onGroupSelect={setSelectedGroup}
                        onSearchGroup={handleSearchGroup}
                    />
                </Modal>
            )}


            {/* =====================================================
                PERSON EDIT MODAL
            ===================================================== */}

            {modal === "editPerson" && selectedPerson && (
                <Modal
                    title="ویرایش مشخصات شخص"
                    onClose={closeModal}
                >
                    <PersonForm
                        key={`edit-person-${selectedPerson.id}`}
                        initialData={selectedPerson}
                        person={selectedPerson}
                        isEdit={true}
                        onFinish={finishPersonUpdate}
                        selectedGroup={selectedGroup}
                        onGroupSelect={setSelectedGroup}
                        onSearchGroup={handleSearchGroup}
                    />
                </Modal>
            )}


            {/* =====================================================
                VEHICLE MODAL
            ===================================================== */}

            {modal === "vehicle" && (
                <Modal
                    title="ثبت اطلاعات خودرو"
                    onClose={closeModal}
                >
                    <VehicleForm
                        onFinish={finishVehicle}
                        onSearchGroup={handleSearchGroup}
                        groupUuid={selectedGroup?.group_uuid || ""}
                        groupMembers={selectedGroup?.persons || []}
                    />
                </Modal>
            )}


            {/* =====================================================
                EQUIPMENT MODAL
            ===================================================== */}

            {modal === "equipment" && (
                <Modal
                    title="ثبت تجهیزات"
                    onClose={closeModal}
                >
                    <EquipmentForm
                        onFinish={finishEquipment}
                        onSearchGroup={handleSearchGroup}
                        groupUuid={selectedGroup?.group_uuid || ""}
                        groupMembers={selectedGroup?.persons || []}
                    />
                </Modal>
            )}

        </div>
    );
}
