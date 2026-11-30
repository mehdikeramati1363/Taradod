
import { useCallback, useEffect, useState } from "react";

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
    RefreshCw,
    Users,
    AlertCircle,
    CheckCircle2
} from "lucide-react";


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

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [lastUpdate, setLastUpdate] = useState(null);


    // =====================================================
    // 2. FETCH PERSONS
    // GET /api/persons
    // =====================================================
//********************* */

const fetchEquipments = useCallback(async () => {
    try {
        const response = await api.get("/equipments");

        console.log(
            "EQUIPMENTS API RESPONSE:",
            response.data
        );

        const receivedEquipments =
            Array.isArray(response.data?.data)
                ? response.data.data
                : Array.isArray(response.data)
                    ? response.data
                    : [];

        setEquipments(receivedEquipments);

        return true;

    } catch (error) {
        console.error(
            "FETCH EQUIPMENTS ERROR:",
            error.response?.data || error
        );

        return false;
    }
}, []);

//******************* */
    const fetchPersons = useCallback(async () => {

        setLoading(true);
        setError("");

        try {

            const response = await api.get("/persons", {
                params: {
                    page: 1,
                    limit: 100
                }
            });

            console.log(
                "PERSONS API RESPONSE:",
                response.data
            );

            const receivedPersons =
                Array.isArray(response.data?.data)
                    ? response.data.data
                    : Array.isArray(response.data)
                        ? response.data
                        : null;

            if (!receivedPersons) {

                console.error(
                    "INVALID PERSONS RESPONSE:",
                    response.data
                );

                setError(
                    "ساختار اطلاعات دریافتی از سرور صحیح نیست."
                );

                return false;
            }

            setPersons(receivedPersons);
            setLastUpdate(new Date());

            return true;

        } catch (err) {

            console.error(
                "FETCH PERSONS ERROR:",
                err.response?.data || err
            );

            if (err.response) {

                setError(
                    err.response.data?.message ||
                    `خطا در دریافت اطلاعات (${err.response.status})`
                );

            } else if (err.request) {

                setError(
                    "سرور در دسترس نیست. اتصال Backend را بررسی کنید."
                );

            } else {

                setError(
                    "دریافت اطلاعات با خطای غیرمنتظره مواجه شد."
                );

            }

            return false;

        } finally {

            setLoading(false);

        }

    }, []);


    // =====================================================
    // 3. FETCH VEHICLES
    // GET /api/vehicles
    // =====================================================

    const fetchVehicles = useCallback(async () => {

        try {

            const response = await api.get("/vehicles");

            console.log(
                "VEHICLES API RESPONSE:",
                response.data
            );

            const receivedVehicles =
                Array.isArray(response.data?.data)
                    ? response.data.data
                    : Array.isArray(response.data)
                        ? response.data
                        : [];

            setVehicles(receivedVehicles);

            return true;

        } catch (err) {

            console.error(
                "FETCH VEHICLES ERROR:",
                err.response?.data || err
            );

            return false;

        }

    }, []);


    // =====================================================
    // 4. SEARCH GROUP
    // GET /api/groups/search?q=...
    // =====================================================

    const handleSearchGroup = useCallback(async (query) => {

        const searchText = String(query || "").trim();

        if (!searchText) {

            throw new Error(
                "شناسه گروه را وارد کنید."
            );

        }

        try {

            const response = await api.get("/groups/search", {
                params: {
                    q: searchText
                }
            });

            const payload = response.data;

            console.log(
                "GROUP SEARCH RESPONSE:",
                payload
            );

            if (payload?.success === false) {

                throw new Error(
                    payload.message ||
                    "خطا در جست‌وجوی گروه"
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

                throw new Error(
                    "گروهی با این مشخصات پیدا نشد."
                );

            }

            if (groups.length > 1) {

                throw new Error(
                    "چند گروه پیدا شد؛ لطفاً شناسه دقیق گروه را وارد کنید."
                );

            }

            const group = groups[0];
console.log(
    "SELECTED GROUP DETAILS:",
    JSON.stringify({
        group_uuid: group.group_uuid,
        request_id: group.request_id,
        persons: group.persons
    }, null, 2)
);
            if (!group.group_uuid) {

                throw new Error(
                    "شناسه گروه معتبر نیست."
                );

            }

            const normalizedGroup = {
                ...group,

                persons: Array.isArray(group.persons)
                    ? group.persons
                    : []
            };

            setSelectedGroup(normalizedGroup);

            return normalizedGroup;

        } catch (error) {

            console.error(
                "GROUP SEARCH ERROR:",
                error.response?.data || error
            );

            throw new Error(
                error.response?.data?.message ||
                error.message ||
                "خطا در جست‌وجوی گروه"
            );

        }

    }, []);


    // =====================================================
    // 5. INITIAL DATA LOAD
    // =====================================================

    useEffect(() => {

        fetchPersons();
        fetchVehicles();
         fetchEquipments();

    }, [fetchPersons, fetchVehicles]);


    // =====================================================
    // 6. FINISH PERSON FORM
    // POST /api/persons
    // =====================================================

    const finishPerson = async (personsData) => {

        console.log(
            "PERSON FORM SUBMITTED:",
            personsData
        );

        const success = await fetchPersons();

        if (success) {

            console.log(
                "PERSON LIST UPDATED SUCCESSFULLY"
            );

        }

        setModal(null);
        setSelectedPerson(null);
        setSelectedGroup(null);

    };


    // =====================================================
    // 7. FINISH VEHICLE FORM
    // POST /api/vehicles
    // =====================================================

    /* const finishVehicle = async (vehiclesData, groupFromForm) => {

        try {

            // -----------------------------------------
            // 7-1. بررسی گروه انتخاب‌شده
            // -----------------------------------------

            const group = groupFromForm || selectedGroup;

            if (!group?.group_uuid) {

                throw new Error(
                    "گروه پرسنلی انتخاب نشده است."
                );

            }

            if (
                !group.request_id ||
                !Number.isSafeInteger(Number(group.request_id)) ||
                Number(group.request_id) < 1
            ) {

                throw new Error(
                    "شناسه درخواست گروه معتبر نیست. اطلاعات جست‌وجوی گروه را بررسی کنید."
                );

            }

            if (
                !Array.isArray(vehiclesData) ||
                vehiclesData.length === 0
            ) {

                throw new Error(
                    "اطلاعات خودرویی برای ثبت ارسال نشده است."
                );

            }

            // -----------------------------------------
            // 7-2. ایجاد FormData
            // فقط یک بار تعریف می‌شود
            // -----------------------------------------

            const formData = new FormData();

            formData.append(
                "group_uuid",
                String(group.group_uuid)
            );

            formData.append(
                "request_id",
                String(group.request_id)
            );

            // -----------------------------------------
            // 7-3. آماده‌سازی اطلاعات خودروها
            // -----------------------------------------

            const vehiclePayload = vehiclesData.map((vehicle) => {

                const {
                    photo,
                    photoPreview,
                    ...vehicleInfo
                } = vehicle;

                return vehicleInfo;

            });

            formData.append(
                "vehicles",
                JSON.stringify(vehiclePayload)
            );

            // -----------------------------------------
            // 7-4. افزودن تصاویر خودروها
            // -----------------------------------------

            vehiclesData.forEach((vehicle, index) => {

                if (vehicle.photo instanceof File) {

                    formData.append(
                        `vehicles[${index}][photo]`,
                        vehicle.photo
                    );

                }

            });

            // -----------------------------------------
            // 7-5. نمایش اطلاعات ارسالی
            // -----------------------------------------

            console.log(
                "VEHICLE GROUP:",
                group
            );

            console.log(
                "VEHICLE PAYLOAD:",
                vehiclePayload
            );

            console.log(
                "VEHICLE FORMDATA:",
                Array.from(formData.entries()).map(([key, value]) => ({
                    key,
                    value: value instanceof File
                        ? value.name
                        : value
                }))
            );

            // -----------------------------------------
            // 7-6. ارسال به Backend
            // -----------------------------------------

            const response = await api.post(
                "/vehicles",
                formData
            );

            console.log(
                "VEHICLE STORE RESPONSE:",
                response.data
            );

            if (!response.data?.success) {

                throw new Error(
                    response.data?.message ||
                    "ثبت خودروها ناموفق بود."
                );

            }

            // -----------------------------------------
            // 7-7. بروزرسانی فهرست خودروها
            // -----------------------------------------

            await fetchVehicles();

            // -----------------------------------------
            // 7-8. پیام موفقیت
            // -----------------------------------------

            alert(
                "خودروها با موفقیت ثبت شدند."
            );

            // -----------------------------------------
            // 7-9. بستن فرم
            // -----------------------------------------

            setModal(null);
            setSelectedGroup(null);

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

    }; */



const finishVehicle = async (vehiclesData, groupFromForm) => {

    try {

        // 1. بررسی گروه انتخاب‌شده
        const group = groupFromForm || selectedGroup;

        if (!group || !group.group_uuid) {
            throw new Error("گروه پرسنلی انتخاب نشده است.");
        }

        const groupUuid = group.group_uuid;

        console.log("GROUP UUID:", groupUuid);

        // 2. بررسی اطلاعات خودروها
        if (!Array.isArray(vehiclesData) || vehiclesData.length === 0) {
            throw new Error("اطلاعات خودرویی برای ثبت ارسال نشده است.");
        }

        // 3. ایجاد FormData
        const formData = new FormData();

        formData.append("group_uuid", groupUuid);

        // 4. آماده‌سازی اطلاعات خودروها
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
                    !Number.isSafeInteger(Number(vehicle.assigned_person_id))
                )
            ) {
                throw new Error(
                    `شخص مسئول خودروی شماره ${index + 1} معتبر نیست.`
                );
            }

            // بررسی تعلق شخص به گروه انتخاب‌شده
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

                group_uuid: groupUuid,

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

        // 5. افزودن اطلاعات خودروها
        formData.append(
            "vehicles",
            JSON.stringify(vehiclePayload)
        );

        // 6. افزودن تصاویر خودروها
        vehiclesData.forEach((vehicle, index) => {

            if (vehicle.photo instanceof File) {

                formData.append(
                    `vehicles[${index}][photo]`,
                    vehicle.photo
                );

            }

        });

        // 7. نمایش اطلاعات ارسالی
        console.log("VEHICLE GROUP UUID:", groupUuid);

        console.log(
            "VEHICLE PAYLOAD:",
            vehiclePayload
        );

        console.log(
            "VEHICLE FORMDATA:",
            Array.from(formData.entries()).map(([key, value]) => ({
                key,
                value: value instanceof File ? value.name : value
            }))
        );

        console.log(
            "FORM DATA GROUP:",
            formData.get("group_uuid")
        );

        console.log(
            "FORM DATA VEHICLES:",
            formData.get("vehicles")
        );

        // 8. ارسال اطلاعات به بک‌اند
        const response = await api.post(
            "/vehicles",
            formData
        );

        console.log(
            "VEHICLE STORE RESPONSE:",
            response.data
        );

        if (!response.data?.success) {
            throw new Error(
                response.data?.message ||
                "ثبت خودروها ناموفق بود."
            );
        }

        // 9. بروزرسانی فهرست خودروها
        await fetchVehicles();

        // 10. بستن فرم
        setModal(null);
        setSelectedGroup(null);

        alert("خودروها با موفقیت ثبت شدند.");

        return response.data;

    } catch (err) {

        console.error(
            "VEHICLE REGISTRATION ERROR:",
            err.response?.data || err
        );

        console.error(
            "VEHICLE ERROR MESSAGE:",
            err.message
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
    // 8. FINISH EQUIPMENT FORM
    // =====================================================



// =====================================================
// 8. FINISH EQUIPMENT FORM
// POST /api/equipments
// ثبت تجهیزات همراه تصاویر
// =====================================================

const finishEquipment = async (data, group) => {
    try {
        // 1. بررسی گروه
        const selected = group || selectedGroup;

        if (!selected?.group_uuid) {
            throw new Error("گروه پرسنلی انتخاب نشده است.");
        }

        if (!Array.isArray(data) || data.length === 0) {
            throw new Error("حداقل یک تجهیز باید ثبت شود.");
        }

        // 2. ایجاد FormData
        const formData = new FormData();

        formData.append("group_uuid", selected.group_uuid);

        // 3. آماده‌سازی تجهیزات و اتصال هر عکس به رکورد خودش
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

                formData.append("photos", item.photo);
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

        // 4. افزودن اطلاعات تجهیزات
        formData.append(
            "equipments",
            JSON.stringify(equipmentPayload)
        );

        // 5. نمایش اطلاعات ارسالی در Console
        console.log("EQUIPMENT GROUP UUID:", selected.group_uuid);

        console.log("EQUIPMENT PAYLOAD:", equipmentPayload);

        console.log(
            "EQUIPMENT FORMDATA:",
            Array.from(formData.entries()).map(([key, value]) => ({
                key,
                value: value instanceof File
                    ? value.name
                    : value
            }))
        );

        // 6. ارسال به Backend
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

        // 7. دریافت مجدد تجهیزات از دیتابیس
        await fetchEquipments();

        // 8. بستن فرم
        setModal(null);

        setSelectedGroup(null);

        alert("تجهیزات و تصاویر با موفقیت ثبت شدند.");

        return response.data;

    } catch (error) {
        console.error("========== SAVE EQUIPMENT ERROR ==========");

        console.error("ERROR MESSAGE:", error.message);
        console.error("HTTP STATUS:", error.response?.status);
        console.error("API RESPONSE:", error.response?.data);
        console.error("REQUEST URL:", error.config?.url);

        console.error("===========================================");

        alert(
            error.response?.data?.message ||
            error.message ||
            "خطا در ثبت تجهیزات"
        );

        throw error;
    }
};


    // =====================================================
    // 9. SELECT PERSON
    // =====================================================

    const handleSelectPerson = (person) => {

        console.log(
            "SELECTED PERSON:",
            person
        );

        setSelectedPerson(person);

    };


    // =====================================================
    // 10. OPEN MODAL
    // =====================================================

  const openModal = (type) => {

    setSelectedPerson(null);

    if (
        type === "person" ||
        type === "vehicle" ||
        type === "equipment"
    ) {
        setSelectedGroup(null);
    }

    setModal(type);

};

    // =====================================================
    // 11. CLOSE MODAL
    // =====================================================

    const closeModal = () => {

        setModal(null);

        setSelectedPerson(null);

        setSelectedGroup(null);

    };


    // =====================================================
    // 12. LAST UPDATE
    // =====================================================

    const formattedLastUpdate = lastUpdate
        ? lastUpdate.toLocaleTimeString("fa-IR")
        : "هنوز بروزرسانی نشده";


    // =====================================================
    // 13. UI
    // =====================================================

    return (

        <div
            dir="rtl"
            className="min-h-screen bg-slate-100"
        >

            <Sidebar />

            <main className="mr-72 p-8">

                <Header />

                {/* PAGE TITLE */}

                <div className="
                    flex flex-col
                    lg:flex-row
                    lg:items-center
                    lg:justify-between
                    gap-4
                    mt-6 mb-8
                ">

                    <div>

                        <h1 className="
                            text-3xl
                            font-bold
                            text-blue-900
                        ">
                            سامانه مدیریت تردد فرودگاه
                        </h1>

                        <p className="text-gray-500 mt-2">
                            مدیریت اطلاعات اشخاص، خودروها و تجهیزات
                        </p>

                    </div>

                    <div className="flex items-center gap-3">

                        <div className="
                            hidden md:flex
                            items-center gap-2
                            px-4 py-3
                            bg-white rounded-xl
                            shadow-sm
                            text-sm text-gray-500
                        ">

                            <CheckCircle2 size={18} />

                            <span>
                                آخرین بروزرسانی:
                            </span>

                            <span className="font-bold text-gray-700">
                                {formattedLastUpdate}
                            </span>

                        </div>

                        <button
                            type="button"
                            onClick={async () => {

                                await fetchPersons();
                                await fetchVehicles();
                                 await fetchEquipments();

                            }}
                            disabled={loading}
                            className="
                                flex items-center gap-2
                                px-5 py-3
                                rounded-xl
                                bg-blue-900
                                text-white shadow
                                hover:bg-blue-800
                                transition
                                disabled:opacity-50
                            "
                        >

                            <RefreshCw
                                size={19}
                                className={
                                    loading
                                        ? "animate-spin"
                                        : ""
                                }
                            />

                            <span>
                                {loading
                                    ? "در حال دریافت..."
                                    : "بروزرسانی"
                                }
                            </span>

                        </button>

                    </div>

                </div>


                {/* API ERROR */}

                {error && (

                    <div className="
                        mb-8
                        flex items-center gap-3
                        p-4 rounded-2xl
                        bg-red-50
                        border border-red-200
                        text-red-700
                    ">

                        <AlertCircle size={22} />

                        <span>{error}</span>

                    </div>

                )}


                {/* MAIN ACTION CARDS */}

                <div className="
                    grid grid-cols-1
                    md:grid-cols-3
                    gap-8
                ">

                    {/* PERSON */}

                    <button
                        type="button"
                        onClick={() => openModal("person")}
                        className="
                            h-64 rounded-3xl
                            bg-gradient-to-l
                            from-blue-900 to-cyan-500
                            text-white shadow-2xl
                            hover:scale-[1.02]
                            transition duration-300
                            flex flex-col
                            justify-center items-center
                            gap-5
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


                    {/* VEHICLE */}

                    <button
                        type="button"
                        onClick={() => openModal("vehicle")}
                        className="
                            h-64 rounded-3xl
                            bg-gradient-to-l
                            from-green-800 to-green-500
                            text-white shadow-2xl
                            hover:scale-[1.02]
                            transition duration-300
                            flex flex-col
                            justify-center items-center
                            gap-5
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


                    {/* EQUIPMENT */}

                    <button
                        type="button"
                        onClick={() => openModal("equipment")}
                        className="
                            h-64 rounded-3xl
                            bg-gradient-to-l
                            from-orange-700 to-orange-400
                            text-white shadow-2xl
                            hover:scale-[1.02]
                            transition duration-300
                            flex flex-col
                            justify-center items-center
                            gap-5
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

                <div className="
                    grid grid-cols-1
                    sm:grid-cols-3
                    gap-5 mt-8
                ">

                    {/* PERSON COUNT */}

                    <div className="
                        bg-white rounded-2xl
                        shadow p-5
                        flex items-center justify-between
                    ">

                        <div>

                            <p className="text-gray-500 text-sm">
                                تعداد اشخاص
                            </p>

                            <p className="
                                text-3xl font-bold
                                text-blue-900 mt-2
                            ">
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


                    {/* VEHICLE COUNT */}

                    <div className="
                        bg-white rounded-2xl
                        shadow p-5
                        flex items-center justify-between
                    ">

                        <div>

                            <p className="text-gray-500 text-sm">
                                تعداد خودروها
                            </p>

                            <p className="
                                text-3xl font-bold
                                text-green-700 mt-2
                            ">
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


                    {/* EQUIPMENT COUNT */}

                    <div className="
                        bg-white rounded-2xl
                        shadow p-5
                        flex items-center justify-between
                    ">

                        <div>

                            <p className="text-gray-500 text-sm">
                                تعداد تجهیزات
                            </p>

                            <p className="
                                text-3xl font-bold
                                text-orange-600 mt-2
                            ">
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

                    <div className="
                        bg-white rounded-3xl
                        shadow-lg overflow-hidden
                    ">

                        <div className="
                            p-6 border-b border-gray-100
                            flex flex-col
                            md:flex-row
                            md:items-center
                            md:justify-between
                            gap-4
                        ">

                            <div>

                                <h2 className="
                                    text-xl font-bold
                                    text-blue-900
                                ">
                                    لیست اشخاص
                                </h2>

                                <p className="
                                    text-gray-500
                                    text-sm mt-1
                                ">
                                    اطلاعات ثبت‌شده در سامانه
                                </p>

                            </div>

                            <div className="flex items-center gap-3">

                                <span className="
                                    px-4 py-2 rounded-xl
                                    bg-blue-50
                                    text-blue-900
                                    text-sm font-bold
                                ">
                                    {persons.length} نفر
                                </span>

                                <button
                                    type="button"
                                    onClick={fetchPersons}
                                    disabled={loading}
                                    className="
                                        p-2.5 rounded-xl
                                        bg-gray-100
                                        hover:bg-gray-200
                                        transition
                                        disabled:opacity-50
                                    "
                                    title="بروزرسانی لیست"
                                >

                                    <RefreshCw
                                        size={19}
                                        className={
                                            loading
                                                ? "animate-spin"
                                                : ""
                                        }
                                    />

                                </button>

                            </div>

                        </div>

                        <div className="p-5">

                            {loading && persons.length === 0 ? (

                                <div className="
                                    py-16 text-center
                                    text-gray-500
                                ">

                                    <RefreshCw
                                        size={32}
                                        className="
                                            mx-auto mb-4
                                            animate-spin
                                        "
                                    />

                                    <p>
                                        در حال دریافت لیست اشخاص...
                                    </p>

                                </div>

                            ) : persons.length === 0 ? (

                                <div className="
                                    py-16 text-center
                                    text-gray-500
                                ">

                                    <Users
                                        size={42}
                                        className="
                                            mx-auto mb-4
                                            opacity-40
                                        "
                                    />

                                    <p className="font-bold">
                                        اطلاعاتی برای نمایش وجود ندارد
                                    </p>

                                    <p className="text-sm mt-2">
                                        هنوز شخصی در سامانه ثبت نشده است.
                                    </p>

                                </div>

                            ) : (

                                <PersonTable
                                    persons={persons}
                                    onSelect={handleSelectPerson}
                                />

                            )}

                        </div>

                    </div>

                </div>

            </main>


            {/* PERSON MODAL */}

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


            {/* VEHICLE MODAL */}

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


            {/* EQUIPMENT MODAL */}

          {/* EQUIPMENT MODAL */}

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
