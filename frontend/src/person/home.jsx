
import { useState, useEffect, useCallback } from "react";
import api from "../services/api";

import Sidebar from "../components/Sidebar";
import Modal from "../components/Modal";
import Reports from "../components/Reports";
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
    CheckCircle2,
    Search,
    RefreshCw,
    FileText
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
    const map = new Map();

    [...previous, ...incoming].forEach((item, index) => {
        if (!item || typeof item !== "object") return;

        const key = item.id != null
            ? String(item.id)
            : `new-${index}`;

        map.set(key, {
            ...(map.get(key) || {}),
            ...item
        });
    });

    return Array.from(map.values());
};

const formatDate = (date) => {
    if (!date) return "-";

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) return "-";

    return value.toLocaleString("fa-IR");
};

const normalizeDigits = (value) =>
    String(value ?? "")
        .replace(/[۰-۹]/g, digit =>
            "۰۱۲۳۴۵۶۷۸۹".indexOf(digit)
        )
        .replace(/[٠-٩]/g, digit =>
            "٠١٢٣٤٥٦٧٨٩".indexOf(digit)
        );

// دریافت شناسه کاربر جاری از Payload توکن JWT ذخیره‌شده
// این شناسه برای فیلتر نمایشی است؛ امنیت واقعی باید در API بک‌اند اعمال شود.
const getCurrentUserIdFromToken = () => {
    try {
        const token = localStorage.getItem("token");
        if (!token) return null;

        const parts = token.split(".");
        if (parts.length !== 3) return null;

        const base64 = parts[1]
            .replace(/-/g, "+")
            .replace(/_/g, "/");

        const paddedBase64 = base64.padEnd(
            base64.length + ((4 - (base64.length % 4)) % 4),
            "="
        );

        const payloadText = decodeURIComponent(
            atob(paddedBase64)
                .split("")
                .map(char => `%${char.charCodeAt(0).toString(16).padStart(2, "0")}`)
                .join("")
        );

        const payload = JSON.parse(payloadText);
        const userId =
            payload?.id ??
            payload?.userId ??
            payload?.user_id ??
            payload?.user?.id ??
            payload?.data?.id ??
            payload?.sub ??
            null;

        return userId == null ? null : String(userId);
    } catch (error) {
        console.error("GET CURRENT USER ID FROM TOKEN ERROR:", error);
        return null;
    }
};

const getErrorMessage = (
    err,
    fallback = "خطای نامشخص"
) => {
    if (err?.response) {
        return (
            err.response.data?.message ||
            err.response.data?.error ||
            `خطای سرور: ${err.response.status}`
        );
    }

    if (
        err?.code === "ERR_NETWORK" ||
        err?.message === "Network Error"
    ) {
        return "ارتباط با سرور برقرار نشد. آدرس API و روشن بودن بک‌اند را بررسی کنید.";
    }

    return err?.message || fallback;
};

// =====================================================
// HOME
// =====================================================

export default function Home() {

    // -------------------------------------------------
    // STATE
    // -------------------------------------------------

    const [currentUserId, setCurrentUserId] = useState(
        () => getCurrentUserIdFromToken()
    );

    const [persons, setPersons] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [equipments, setEquipments] = useState([]);

    const [workLocations, setWorkLocations] = useState([]);
    const [relatedDepartments, setRelatedDepartments] = useState([]);

    const [activeSection, setActiveSection] = useState("dashboard");
    const [modal, setModal] = useState(null);

    const [selectedPerson, setSelectedPerson] = useState(null);
    const [selectedGroup, setSelectedGroup] = useState(null);

    const [searchText, setSearchText] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [lastUpdate, setLastUpdate] = useState(null);

    // -------------------------------------------------
    // PERSON SEARCH
    // -------------------------------------------------

    const [personSearchType, setPersonSearchType] =
        useState("national_code");

    const [personSearchValue, setPersonSearchValue] =
        useState("");

    const [personSearchLoading, setPersonSearchLoading] =
        useState(false);

    const [personSearchError, setPersonSearchError] =
        useState("");

    const [personSearchResults, setPersonSearchResults] =
        useState([]);

    // -------------------------------------------------
    // DOCUMENT SEARCH
    // -------------------------------------------------

    const [documentSearch, setDocumentSearch] = useState("");
    const [documentLoading, setDocumentLoading] = useState(false);
    const [documentError, setDocumentError] = useState("");
    const [documentResults, setDocumentResults] = useState([]);
    const [selectedDocumentPerson, setSelectedDocumentPerson] = useState(null);

    // -------------------------------------------------
    // LOAD PERSON OPTIONS
    // -------------------------------------------------

    const loadPersonOptions = useCallback(async () => {
        try {
            const [
                locationsResponse,
                departmentsResponse
            ] = await Promise.all([
                api.get("/work-locations"),
                api.get("/related-departments")
            ]);

            setWorkLocations(
                extractRecords(
                    locationsResponse,
                    "workLocations"
                )
            );

            setRelatedDepartments(
                extractRecords(
                    departmentsResponse,
                    "relatedDepartments"
                )
            );

        } catch (err) {
            console.error(
                "LOAD PERSON OPTIONS ERROR:",
                err
            );
        }
    }, []);

    // -------------------------------------------------
    // LOAD ALL DATA
    // -------------------------------------------------

    const loadAllData = useCallback(async () => {

        setLoading(true);
        setError("");

        const requests = [
            {
                name: "پرسنل",
                url: "/persons",
                key: "persons",
                setter: setPersons
            },
            {
                name: "خودروها",
                url: "/vehicles",
                key: "vehicles",
                setter: setVehicles
            },
            {
                name: "تجهیزات",
                url: "/equipments",
                key: "equipments",
                setter: setEquipments
            }
        ];

        try {

            const results = await Promise.allSettled(
                requests.map(item => api.get(item.url))
            );

            const errors = [];

            results.forEach((result, index) => {

                const request = requests[index];

                if (result.status === "fulfilled") {

                    const response = result.value;

                    if (response.data?.success === false) {
                        errors.push(
                            `${request.name}: ${
                                response.data.message ||
                                "خطا در دریافت اطلاعات"
                            }`
                        );
                        return;
                    }

                    request.setter(
                        extractRecords(
                            response,
                            request.key
                        )
                    );

                } else {

                    console.error(
                        `${request.name} ERROR:`,
                        result.reason.response?.data ||
                        result.reason
                    );

                    errors.push(
                        `${request.name}: ${
                            getErrorMessage(result.reason)
                        }`
                    );
                }
            });

            if (errors.length > 0) {
                setError(errors.join(" | "));
            }

            setLastUpdate(new Date());

        } catch (err) {

            console.error(
                "LOAD ALL DATA ERROR:",
                err
            );

            setError(
                getErrorMessage(
                    err,
                    "خطا در دریافت اطلاعات از سرور"
                )
            );

        } finally {
            setLoading(false);
        }

    }, []);

    // -------------------------------------------------
    // INITIAL LOAD
    // -------------------------------------------------

    useEffect(() => {
        loadAllData();
        loadPersonOptions();
    }, [loadAllData, loadPersonOptions]);

    // -------------------------------------------------
    // SEARCH GROUP
    // -------------------------------------------------

    const handleSearchGroup = async (query) => {

        const searchValue =
            normalizeDigits(query).trim();

        if (!searchValue) {
            throw new Error(
                "شناسه گروه را وارد کنید."
            );
        }

        try {

            const response = await api.get(
                "/groups/search",
                {
                    params: {
                        q: searchValue
                    }
                }
            );

            const payload = response.data;

            if (payload?.success === false) {
                throw new Error(
                    payload.message ||
                    "خطا در جست‌وجوی گروه"
                );
            }

            const data = payload?.data ?? payload;

            const groups = Array.isArray(data)
                ? data
                : Array.isArray(data?.groups)
                    ? data.groups
                    : data?.group_uuid
                        ? [data]
                        : [];

            if (groups.length === 0) {
                throw new Error(
                    "گروهی با این مشخصات پیدا نشد."
                );
            }

            if (groups.length > 1) {
                throw new Error(
                    "چند گروه پیدا شد؛ شناسه دقیق گروه را وارد کنید."
                );
            }

            const group = groups[0];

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

        } catch (err) {

            console.error(
                "GROUP SEARCH ERROR:",
                err.response?.data || err
            );

            throw new Error(
                getErrorMessage(
                    err,
                    "خطا در جست‌وجوی گروه"
                )
            );
        }
    };

    // -------------------------------------------------
    // PERSON SEARCH
    // -------------------------------------------------

    const handlePersonSearch = async (event) => {

        event?.preventDefault();

        const normalizedValue =
            normalizeDigits(personSearchValue).trim();

        setPersonSearchError("");
        setPersonSearchResults([]);

        if (!normalizedValue) {
            setPersonSearchError(
                "لطفاً مقدار جست‌وجو را وارد کنید."
            );
            return;
        }

        if (personSearchType === "national_code") {
            if (!/^\d{10}$/.test(normalizedValue)) {
                setPersonSearchError(
                    "کد ملی باید دقیقاً ۱۰ رقم باشد."
                );
                return;
            }
        }

        if (personSearchType === "group_uuid") {

            const uuidRegex =
                /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

            if (!uuidRegex.test(normalizedValue)) {
                setPersonSearchError(
                    "شناسه گروه معتبر نیست."
                );
                return;
            }
        }

        try {

            setPersonSearchLoading(true);

            const response = await api.get(
                "/persons/search",
                {
                    params: {
                        type: personSearchType,
                        value: normalizedValue
                    }
                }
            );

            const payload = response.data;

            if (payload?.success === false) {
                throw new Error(
                    payload.message ||
                    "جست‌وجوی پرسنل ناموفق بود."
                );
            }

            const data = payload?.data ?? payload;

            let results = [];

            if (Array.isArray(data)) {
                results = data;
            } else if (Array.isArray(data?.persons)) {
                results = data.persons;
            } else if (Array.isArray(data?.results)) {
                results = data.results;
            } else if (
                data &&
                typeof data === "object" &&
                data.id != null
            ) {
                results = [data];
            }

            const uniqueResults = Array.from(
                new Map(
                    results
                        .filter(person =>
                            person && person.id != null
                        )
                        .map(person => [
                            String(person.id),
                            person
                        ])
                ).values()
            );

            setPersonSearchResults(uniqueResults);

            if (uniqueResults.length === 0) {
                setPersonSearchError(
                    "شخصی با این مشخصات در محدوده دسترسی شما پیدا نشد."
                );
            }

        } catch (err) {

            console.error(
                "PERSON SEARCH ERROR:",
                err.response?.data || err
            );

            setPersonSearchError(
                getErrorMessage(
                    err,
                    "خطا در جست‌وجوی پرسنل"
                )
            );

            setPersonSearchResults([]);

        } finally {
            setPersonSearchLoading(false);
        }
    };

    // -------------------------------------------------
    // OPEN SEARCH RESULT
    // -------------------------------------------------

    const openSearchPerson = (person) => {

        if (!person?.id) {
            setPersonSearchError(
                "شناسه شخص معتبر نیست."
            );
            return;
        }

        setActiveSection("persons");
        setSelectedPerson(person);

        setSearchText(
            person.national_code ||
            person.group_uuid ||
            person.firstname ||
            person.first_name ||
            ""
        );

        setPersonSearchError("");
    };

    // -------------------------------------------------
    // CLEAR SEARCH
    // -------------------------------------------------

    const clearPersonSearch = () => {
        setPersonSearchValue("");
        setPersonSearchResults([]);
        setPersonSearchError("");
        setPersonSearchLoading(false);
    };

    // -------------------------------------------------
    // SEARCH DOCUMENTS
    // -------------------------------------------------

    const searchPersonDocuments = async () => {

        const query =
            normalizeDigits(documentSearch).trim();

        if (!query) {
            setDocumentError(
                "کد ملی، کد پیگیری یا شناسه گروه را وارد کنید."
            );
            return;
        }

        try {

            setDocumentLoading(true);
            setDocumentError("");
            setDocumentResults([]);
            setSelectedDocumentPerson(null);

            const response = await api.get(
                "/documents/search",
                {
                    params: {
                        q: query
                    }
                }
            );

            if (response.data?.success === false) {
                throw new Error(
                    response.data.message ||
                    "جست‌وجوی مدارک ناموفق بود."
                );
            }

            const results =
                response.data?.data ?? [];

            setDocumentResults(
                Array.isArray(results)
                    ? results
                    : []
            );

            if (
                !Array.isArray(results) ||
                results.length === 0
            ) {
                setDocumentError(
                    "هیچ شخص یا مدرکی پیدا نشد."
                );
            }

        } catch (err) {

            setDocumentError(
                getErrorMessage(
                    err,
                    "خطا در جست‌وجوی مدارک"
                )
            );

        } finally {
            setDocumentLoading(false);
        }
    };

    // -------------------------------------------------
    // FINISH PERSON
    // -------------------------------------------------

    const finishPerson = async (createdPersons) => {

        try {

            const savedPersons = extractRecords(
                createdPersons,
                "persons"
            );

            if (savedPersons.length === 0) {
                throw new Error(
                    "اطلاعات اشخاص از پاسخ سرور دریافت نشد."
                );
            }

            setPersons(previous =>
                appendUnique(previous, savedPersons)
            );

            setLastUpdate(new Date());
            setModal(null);
            setSelectedPerson(null);
            setSelectedGroup(null);
            setActiveSection("persons");

            await loadAllData();

        } catch (err) {

            console.error(
                "FINISH PERSON ERROR:",
                err
            );

            alert(
                err.message ||
                "خطا در نمایش اشخاص ثبت‌شده"
            );

            throw err;
        }
    };

    // -------------------------------------------------
    // UPDATE PERSON
    // -------------------------------------------------

    const finishPersonUpdate = async (updatedPerson) => {

        try {

            const saved = extractRecords(
                updatedPerson,
                "persons"
            )[0];

            if (!saved?.id) {
                throw new Error(
                    "اطلاعات شخص به‌روزشده معتبر نیست."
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

            await loadAllData();

            alert(
                "اطلاعات شخص به‌روزرسانی شد."
            );

        } catch (err) {

            console.error(
                "UPDATE PERSON ERROR:",
                err
            );

            alert(
                err.message ||
                "خطا در ویرایش شخص"
            );

            throw err;
        }
    };

    // -------------------------------------------------
    // DELETE PERSON
    // -------------------------------------------------

    const handleDeletePerson = async (person) => {

        if (!person?.id) {
            alert("شناسه شخص معتبر نیست.");
            return;
        }

        const fullName = [
            person.firstname || person.first_name,
            person.lastname || person.last_name
        ].filter(Boolean).join(" ");

        if (!window.confirm(
            `آیا از حذف ${fullName || "این شخص"} اطمینان دارید؟`
        )) {
            return;
        }

        try {

            const response = await api.delete(
                `/persons/${person.id}`
            );

            if (response.data?.success === false) {
                throw new Error(
                    response.data.message ||
                    "حذف ناموفق بود."
                );
            }

            setPersons(previous =>
                previous.filter(
                    item =>
                        String(item.id) !== String(person.id)
                )
            );

            setPersonSearchResults(previous =>
                previous.filter(
                    item =>
                        String(item.id) !== String(person.id)
                )
            );

            if (
                String(selectedPerson?.id) ===
                String(person.id)
            ) {
                setSelectedPerson(null);
                setModal(null);
            }

            setLastUpdate(new Date());

            alert(
                "شخص با موفقیت حذف شد."
            );

        } catch (err) {

            console.error(
                "DELETE PERSON ERROR:",
                err
            );

            alert(
                getErrorMessage(err, "خطا در حذف شخص")
            );
        }
    };

    // -------------------------------------------------
    // FINISH VEHICLE
    // -------------------------------------------------

    const finishVehicle = async (
        vehiclesData,
        groupFromForm
    ) => {

        try {

            const group =
                groupFromForm || selectedGroup;

            if (!group?.group_uuid) {
                throw new Error(
                    "گروه پرسنلی انتخاب نشده است."
                );
            }

            if (
                !Array.isArray(vehiclesData) ||
                vehiclesData.length === 0
            ) {
                throw new Error(
                    "اطلاعات خودرو ارسال نشده است."
                );
            }

            const formData = new FormData();

            formData.append(
                "group_uuid",
                group.group_uuid
            );

            const vehiclePayload =
                vehiclesData.map((vehicle, index) => {

                    if (!vehicle.type?.trim()) {
                        throw new Error(
                            `نوع خودروی شماره ${index + 1} مشخص نیست.`
                        );
                    }

                    if (!vehicle.plate?.trim()) {
                        throw new Error(
                            `پلاک خودروی شماره ${index + 1} مشخص نیست.`
                        );
                    }

                    if (
                        vehicle.assignment_type === "person"
                    ) {

                        const personExists =
                            group.persons?.some(person =>
                                Number(person.id) ===
                                Number(vehicle.assigned_person_id)
                            );

                        if (!personExists) {
                            throw new Error(
                                `شخص مسئول خودروی شماره ${index + 1} عضو این گروه نیست.`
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
                        assignment_type:
                            vehicle.assignment_type || "group",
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

            const response = await api.post(
                "/vehicles",
                formData
            );

            if (response.data?.success === false) {
                throw new Error(
                    response.data.message ||
                    "ثبت خودرو ناموفق بود."
                );
            }

            const saved = extractRecords(
                response.data,
                "vehicles"
            );

            if (saved.length) {
                setVehicles(previous =>
                    appendUnique(previous, saved)
                );
            }

            setLastUpdate(new Date());
            setModal(null);
            setSelectedGroup(null);
            setActiveSection("vehicles");

            await loadAllData();

            alert(
                "خودروها با موفقیت ثبت شدند."
            );

            return response.data;

        } catch (err) {

            console.error(
                "VEHICLE REGISTRATION ERROR:",
                err.response?.data || err
            );

            alert(
                getErrorMessage(
                    err,
                    "خطا در ثبت خودرو"
                )
            );

            throw err;
        }
    };

    // -------------------------------------------------
    // FINISH EQUIPMENT
    // -------------------------------------------------

    const finishEquipment = async (data, group) => {

        try {

            const selected =
                group || selectedGroup;

            if (!selected?.group_uuid) {
                throw new Error(
                    "گروه پرسنلی انتخاب نشده است."
                );
            }

            if (
                !Array.isArray(data) ||
                data.length === 0
            ) {
                throw new Error(
                    "حداقل یک تجهیز باید ثبت شود."
                );
            }

            const formData = new FormData();

            formData.append(
                "group_uuid",
                selected.group_uuid
            );

            let photoIndex = 0;

            const equipmentPayload =
                data.map((item, index) => {

                    const title = String(
                        item.title || item.name || ""
                    ).trim();

                    const quantity =
                        Number(item.quantity);

                    if (!title) {
                        throw new Error(
                            `عنوان تجهیز شماره ${index + 1} الزامی است.`
                        );
                    }

                    if (
                        !Number.isInteger(quantity) ||
                        quantity < 1
                    ) {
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
                        description:
                            item.description || null,
                        applicant_id:
                            item.applicant_id || null,
                        person_id:
                            item.person_id || null,
                        photoIndex: currentPhotoIndex
                    };
                });

            formData.append(
                "equipments",
                JSON.stringify(equipmentPayload)
            );

            const response = await api.post(
                "/equipments",
                formData
            );

            if (response.data?.success === false) {
                throw new Error(
                    response.data.message ||
                    "ثبت تجهیزات ناموفق بود."
                );
            }

            const saved = extractRecords(
                response.data,
                "equipments"
            );

            if (saved.length) {
                setEquipments(previous =>
                    appendUnique(previous, saved)
                );
            }

            setLastUpdate(new Date());
            setModal(null);
            setSelectedGroup(null);
            setActiveSection("equipments");

            await loadAllData();

            alert(
                "تجهیزات با موفقیت ثبت شدند."
            );

            return response.data;

        } catch (err) {

            console.error(
                "SAVE EQUIPMENT ERROR:",
                err.response?.data || err
            );

            alert(
                getErrorMessage(
                    err,
                    "خطا در ثبت تجهیزات"
                )
            );

            throw err;
        }
    };

    // -------------------------------------------------
    // COMMON ACTIONS
    // -------------------------------------------------

    const handleSelectPerson = (person) => {
        setSelectedPerson(person);
    };

    const openModal = (type) => {
        setSelectedPerson(null);
        setSelectedGroup(null);
        setError("");
        setModal(type);
    };

    const closeModal = () => {
        setModal(null);
        setSelectedPerson(null);
        setSelectedGroup(null);
        setError("");
    };

    // -------------------------------------------------
    // FILTER DATA
    // -------------------------------------------------

    const search =
        normalizeDigits(searchText).trim().toLowerCase();

    const filteredPersons = persons.filter(person =>
        [
            person.firstname,
            person.lastname,
            person.first_name,
            person.last_name,
            person.national_code,
            person.mobile,
            person.group_uuid
        ].some(value =>
            normalizeDigits(value)
                .toLowerCase()
                .includes(search)
        )
    );

    const filteredVehicles = vehicles.filter(vehicle =>
        [
            vehicle.car_type,
            vehicle.type,
            vehicle.plate,
            vehicle.model,
            vehicle.color,
            vehicle.group_uuid
        ].some(value =>
            normalizeDigits(value)
                .toLowerCase()
                .includes(search)
        )
    );

    const filteredEquipments = equipments.filter(item =>
        [
            item.title,
            item.name,
            item.description,
            item.group_uuid
        ].some(value =>
            normalizeDigits(value)
                .toLowerCase()
                .includes(search)
        )
    );

    // -------------------------------------------------
    // DOCUMENTS
    // -------------------------------------------------

    const allDocuments = persons.flatMap(person =>
        (
            Array.isArray(person.documents)
                ? person.documents
                : []
        ).map(document => ({
            ...document,

            personName:
                `${person.firstname || person.first_name || ""} ${
                    person.lastname || person.last_name || ""
                }`.trim(),

            personGroupUuid: person.group_uuid
        }))
    );

    const filteredDocuments = allDocuments.filter(document =>
        [
            document.personName,
            document.file_name,
            document.file_type,
            document.file_path
        ].some(value =>
            normalizeDigits(value)
                .toLowerCase()
                .includes(search)
        )
    );

    // -------------------------------------------------
    // PAGE TITLES
    // -------------------------------------------------

    const pageInfo = {

        dashboard: {
            title: "داشبورد مدیریت",
            subtitle: "خلاصه وضعیت اطلاعات سامانه"
        },

        persons: {
            title: "مدیریت پرسنل",
            subtitle: "فهرست کامل اشخاص ثبت‌شده"
        },

        vehicles: {
            title: "مدیریت خودروها",
            subtitle: "فهرست کامل خودروهای ثبت‌شده"
        },

        equipments: {
            title: "مدیریت تجهیزات",
            subtitle: "فهرست کامل تجهیزات ثبت‌شده"
        },

        documents: {
            title: "مدیریت مدارک",
            subtitle: "مدارک ثبت‌شده برای پرسنل"
        },

        personsReport: {
            title: "گزارش رسمی پرسنل",
            subtitle: "تهیه گزارش مدیریتی از اطلاعات پرسنل"
        },

        searchReports: {
            title: "جست‌وجو و فیلتر گزارش",
            subtitle: "انتخاب و محدودسازی اطلاعات گزارش"
        },

        printPreview: {
            title: "پیش‌نمایش و چاپ",
            subtitle: "مشاهده نسخه نهایی پیش از چاپ"
        },

        reportsExport: {
            title: "خروجی PDF و Excel",
            subtitle: "تهیه فایل قابل ارائه و بایگانی"
        }
    };

    const currentPage =
        pageInfo[activeSection] || pageInfo.dashboard;

    const reportSections = [
        "personsReport",
        "searchReports",
        "printPreview",
        "reportsExport"
    ];
/************* */
    // =================================================
    // UI
    // =================================================

    return (
        <div dir="rtl" className="min-h-screen bg-slate-100">

            <Sidebar
                activeSection={activeSection}

                onNavigate={(section) => {
                    setActiveSection(section);
                    setSearchText("");
                    setError("");
                }}

                onLogout={() => {

                    if (
                        window.confirm(
                            "آیا می‌خواهید از سامانه خارج شوید؟"
                        )
                    ) {
                        localStorage.removeItem("token");
                        setCurrentUserId(null);
                        window.location.href = "/login";
                    }
                }}

                personSearchType={personSearchType}
                setPersonSearchType={setPersonSearchType}
                personSearchValue={personSearchValue}
                setPersonSearchValue={setPersonSearchValue}
                onPersonSearch={handlePersonSearch}
                personSearchLoading={personSearchLoading}
                personSearchError={personSearchError}
                personSearchResults={personSearchResults}
                onOpenSearchPerson={openSearchPerson}
                onClearPersonSearch={clearPersonSearch}
            />

            <main className="mr-72 min-h-screen p-6 lg:p-8">

                {/* PAGE HEADER */}

                <div className="
                    flex flex-col md:flex-row
                    md:items-center md:justify-between
                    gap-4 mb-8
                ">

                    <div>

                        <h1 className="text-2xl lg:text-3xl font-black text-slate-800">
                            {currentPage.title}
                        </h1>

                        <p className="text-slate-500 mt-2 text-sm">
                            {currentPage.subtitle}
                        </p>

                    </div>

                    <div className="flex items-center gap-3 flex-wrap">

                        <button
                            type="button"
                            onClick={loadAllData}
                            disabled={loading}
                            className="
                                flex items-center gap-2
                                bg-white border border-slate-200
                                text-slate-700 px-4 py-3
                                rounded-xl hover:bg-slate-50
                                transition shadow-sm
                                disabled:opacity-50
                            "
                        >
                            <RefreshCw
                                size={17}
                                className={
                                    loading ? "animate-spin" : ""
                                }
                            />

                            <span className="text-sm font-bold">
                                بروزرسانی
                            </span>
                        </button>

                        <div className="
                            flex items-center gap-2
                            px-4 py-3 bg-white rounded-xl
                            border border-slate-200 shadow-sm
                            text-sm text-slate-500
                        ">

                            <CheckCircle2
                                size={18}
                                className="text-green-600"
                            />

                            <span>
                                {lastUpdate
                                    ? formatDate(lastUpdate)
                                    : "در انتظار دریافت اطلاعات"}
                            </span>

                        </div>

                    </div>

                </div>

                {/* ERROR */}

                {error && (
                    <div className="
                        mb-6 flex items-start gap-3
                        p-4 rounded-xl bg-red-50
                        border border-red-200 text-red-700
                    ">

                        <AlertCircle
                            size={21}
                            className="shrink-0 mt-0.5"
                        />

                        <span className="text-sm">
                            {error}
                        </span>

                    </div>
                )}

                {/* LOADING */}

                {loading && (
                    <div className="
                        mb-6 flex items-center gap-3
                        rounded-xl bg-blue-50 border border-blue-100
                        p-4 text-blue-800
                    ">

                        <RefreshCw
                            size={18}
                            className="animate-spin"
                        />

                        <span className="text-sm font-semibold">
                            در حال دریافت اطلاعات از سرور...
                        </span>

                    </div>
                )}

                {/* DASHBOARD */}

                {activeSection === "dashboard" && (
                    <>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">

                            <StatCard
                                title="کل پرسنل"
                                value={persons.length}
                                icon={<Users size={28} />}
                                color="blue"
                            />

                            <StatCard
                                title="کل خودروها"
                                value={vehicles.length}
                                icon={<Car size={28} />}
                                color="green"
                            />

                            <StatCard
                                title="کل تجهیزات"
                                value={equipments.length}
                                icon={<Settings size={28} />}
                                color="orange"
                            />

                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

                            <ActionCard
                                title="ثبت مشخصات شخص"
                                description="ثبت و مدیریت اشخاص و گروه‌های پرسنلی"
                                icon={<UserPlus size={38} />}
                                color="blue"
                                onClick={() => openModal("person")}
                            />

                            <ActionCard
                                title="ثبت خودرو"
                                description="ثبت خودروهای متعلق به گروه‌های پرسنلی"
                                icon={<Car size={38} />}
                                color="green"
                                onClick={() => openModal("vehicle")}
                            />

                            <ActionCard
                                title="ثبت تجهیزات"
                                description="ثبت تجهیزات و تصاویر آن‌ها"
                                icon={<Settings size={38} />}
                                color="orange"
                                onClick={() => openModal("equipment")}
                            />

                        </div>

                        <div className="
                            mt-8 bg-white rounded-2xl
                            border border-slate-200 shadow-sm p-6
                        ">

                            <h2 className="font-black text-slate-800 mb-2">
                                وضعیت سامانه
                            </h2>

                            <p className="text-sm text-slate-500">
                                اطلاعات داشبورد از API دریافت می‌شوند.
                                برای مشاهده جزئیات، یکی از بخش‌های منوی سمت راست را انتخاب کنید.
                            </p>

                        </div>

                    </>
                )}

                {/* SEARCH BAR */}

                {[
                    "persons",
                    "vehicles",
                    "equipments",
                    "documents"
                ].includes(activeSection) && (

                    <div className="
                        bg-white rounded-2xl
                        border border-slate-200
                        shadow-sm p-4 mb-6
                        flex flex-col md:flex-row
                        md:items-center md:justify-between gap-4
                    ">

                        <div className="
                            flex items-center gap-3
                            bg-slate-50 border border-slate-200
                            rounded-xl px-4 py-3
                            w-full md:max-w-md
                        ">

                            <Search
                                size={19}
                                className="text-slate-400"
                            />

                            <input
                                type="text"
                                value={searchText}
                                onChange={e =>
                                    setSearchText(e.target.value)
                                }
                                placeholder="جست‌وجو در اطلاعات..."
                                className="
                                    bg-transparent outline-none
                                    w-full text-sm text-slate-700
                                "
                            />

                        </div>

                        <div className="
                            flex items-center gap-2
                            text-sm text-slate-500
                        ">

                            <span>تعداد نتایج:</span>

                            <strong className="text-blue-900">

                                {activeSection === "persons"
                                    ? filteredPersons.length
                                    : activeSection === "vehicles"
                                        ? filteredVehicles.length
                                        : activeSection === "equipments"
                                            ? filteredEquipments.length
                                            : filteredDocuments.length}

                            </strong>

                        </div>

                    </div>

                )}

                {/* PERSONS */}

                {activeSection === "persons" && (

                    <div className="
                        bg-white rounded-2xl shadow-sm
                        border border-slate-200 overflow-hidden
                    ">

                        <div className="
                            p-5 border-b border-slate-100
                            flex items-center justify-between
                        ">

                            <div>

                                <h2 className="font-black text-slate-800">
                                    فهرست تمام پرسنل
                                </h2>

                                <p className="text-xs text-slate-500 mt-1">
                                    اطلاعات دریافت‌شده از پایگاه داده
                                </p>

                            </div>

                            <button
                                type="button"
                                onClick={() => openModal("person")}
                                className="
                                    flex items-center gap-2
                                    bg-blue-700 text-white
                                    rounded-xl px-4 py-3
                                    hover:bg-blue-800 transition
                                    text-sm font-bold
                                "
                            >

                                <UserPlus size={17} />
                                ثبت شخص

                            </button>

                        </div>

                        <div className="p-5">

                            {filteredPersons.length === 0 ? (

                                <EmptyState
                                    icon={<Users size={42} />}
                                    title="پرسنلی یافت نشد"
                                    description="اطلاعاتی مطابق جست‌وجوی شما وجود ندارد."
                                />

                            ) : (

                                <PersonTable
                                    persons={filteredPersons}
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

                )}

                {/* VEHICLES */}

                {activeSection === "vehicles" && (

                    <div className="
                        bg-white rounded-2xl shadow-sm
                        border border-slate-200 overflow-hidden
                    ">

                        <div className="
                            p-5 border-b border-slate-100
                            flex items-center justify-between
                        ">

                            <div>

                                <h2 className="font-black text-slate-800">
                                    فهرست تمام خودروها
                                </h2>

                                <p className="text-xs text-slate-500 mt-1">
                                    خودروهای ثبت‌شده در پایگاه داده
                                </p>

                            </div>

                            <button
                                type="button"
                                onClick={() => openModal("vehicle")}
                                className="
                                    flex items-center gap-2
                                    bg-green-700 text-white
                                    rounded-xl px-4 py-3
                                    hover:bg-green-800 transition
                                    text-sm font-bold
                                "
                            >

                                <Car size={17} />
                                ثبت خودرو

                            </button>

                        </div>

                        <div className="overflow-x-auto">

                            <table className="w-full text-sm text-right">

                                <thead className="bg-slate-50 text-slate-600">

                                    <tr>
                                        <th className="p-4">ردیف</th>
                                        <th className="p-4">نوع خودرو</th>
                                        <th className="p-4">پلاک</th>
                                        <th className="p-4">مدل</th>
                                        <th className="p-4">رنگ</th>
                                        <th className="p-4">گروه</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {filteredVehicles.map((vehicle, index) => (

                                        <tr
                                            key={vehicle.id ?? index}
                                            className="border-b border-slate-100 hover:bg-slate-50"
                                        >

                                            <td className="p-4">
                                                {index + 1}
                                            </td>

                                            <td className="p-4 font-bold">
                                                {vehicle.car_type || vehicle.type || "-"}
                                            </td>

                                            <td className="p-4 font-bold text-blue-900">
                                                {vehicle.plate || "-"}
                                            </td>

                                            <td className="p-4">
                                                {vehicle.model || "-"}
                                            </td>

                                            <td className="p-4">
                                                {vehicle.color || "-"}
                                            </td>

                                            <td className="p-4 text-xs">
                                                {vehicle.group_uuid || "-"}
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                            {filteredVehicles.length === 0 && (

                                <EmptyState
                                    icon={<Car size={42} />}
                                    title="خودرویی یافت نشد"
                                    description="هنوز خودرویی ثبت نشده یا نتیجه‌ای برای جست‌وجو وجود ندارد."
                                />

                            )}

                        </div>

                    </div>

                )}

                {/* EQUIPMENTS */}

                {activeSection === "equipments" && (

                    <div className="
                        bg-white rounded-2xl shadow-sm
                        border border-slate-200 overflow-hidden
                    ">

                        <div className="
                            p-5 border-b border-slate-100
                            flex items-center justify-between
                        ">

                            <div>

                                <h2 className="font-black text-slate-800">
                                    فهرست تمام تجهیزات
                                </h2>

                                <p className="text-xs text-slate-500 mt-1">
                                    تجهیزات ثبت‌شده در پایگاه داده
                                </p>

                            </div>

                            <button
                                type="button"
                                onClick={() => openModal("equipment")}
                                className="
                                    flex items-center gap-2
                                    bg-orange-600 text-white
                                    rounded-xl px-4 py-3
                                    hover:bg-orange-700 transition
                                    text-sm font-bold
                                "
                            >

                                <Settings size={17} />
                                ثبت تجهیز

                            </button>

                        </div>

                        <div className="overflow-x-auto">

                            <table className="w-full text-sm text-right">

                                <thead className="bg-slate-50 text-slate-600">

                                    <tr>
                                        <th className="p-4">ردیف</th>
                                        <th className="p-4">عنوان تجهیز</th>
                                        <th className="p-4">تعداد</th>
                                        <th className="p-4">توضیحات</th>
                                        <th className="p-4">گروه</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {filteredEquipments.map((item, index) => (

                                        <tr
                                            key={item.id ?? index}
                                            className="border-b border-slate-100 hover:bg-slate-50"
                                        >

                                            <td className="p-4">
                                                {index + 1}
                                            </td>

                                            <td className="p-4 font-bold">
                                                {item.title || item.name || "-"}
                                            </td>

                                            <td className="p-4">
                                                {item.quantity ?? "-"}
                                            </td>

                                            <td className="p-4">
                                                {item.description || "-"}
                                            </td>

                                            <td className="p-4 text-xs">
                                                {item.group_uuid || "-"}
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                            {filteredEquipments.length === 0 && (

                                <EmptyState
                                    icon={<Settings size={42} />}
                                    title="تجهیزی یافت نشد"
                                    description="هنوز تجهیزی ثبت نشده یا نتیجه‌ای برای جست‌وجو وجود ندارد."
                                />

                            )}

                        </div>

                    </div>

                )}

                {/* DOCUMENTS */}

                {activeSection === "documents" && (

                    <div className="
                        bg-white rounded-2xl shadow-sm
                        border border-slate-200 overflow-hidden
                    ">

                        <div className="p-5 border-b border-slate-100">

                            <h2 className="font-black text-slate-800">
                                فهرست مدارک پرسنل
                            </h2>

                            <p className="text-xs text-slate-500 mt-1">
                                مدارکی که همراه اطلاعات پرسنل دریافت شده‌اند
                            </p>

                        </div>

                        <div className="overflow-x-auto">

                            <table className="w-full text-sm text-right">

                                <thead className="bg-slate-50 text-slate-600">

                                    <tr>
                                        <th className="p-4">ردیف</th>
                                        <th className="p-4">نام پرسنل</th>
                                        <th className="p-4">نام فایل</th>
                                        <th className="p-4">نوع فایل</th>
                                        <th className="p-4">مسیر فایل</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {filteredDocuments.map((document, index) => (

                                        <tr
                                            key={document.id ?? index}
                                            className="border-b border-slate-100"
                                        >

                                            <td className="p-4">
                                                {index + 1}
                                            </td>

                                            <td className="p-4 font-bold">
                                                {document.personName || "-"}
                                            </td>

                                            <td className="p-4">
                                                {document.file_name || "-"}
                                            </td>

                                            <td className="p-4">
                                                {document.file_type || "-"}
                                            </td>

                                            <td className="p-4 text-xs">
                                                {document.file_path || "-"}
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                            {filteredDocuments.length === 0 && (

                                <EmptyState
                                    icon={<FileText size={42} />}
                                    title="مدرکی یافت نشد"
                                    description="مدرکی در اطلاعات پرسنل دریافت‌شده پیدا نشد."
                                />

                            )}

                        </div>

                    </div>

                )}

                {/* REPORTS */}

                {reportSections.includes(activeSection) && (

                <Reports
    activeSection={activeSection}
    persons={persons}
    vehicles={vehicles}
    equipments={equipments}
    documents={allDocuments}
    currentUserId={currentUserId}
/>
                )}

            </main>

            {/* PERSON CREATE */}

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
                        workLocations={workLocations}
                        relatedDepartments={relatedDepartments}
                    />

                </Modal>

            )}

            {/* PERSON EDIT */}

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
                        workLocations={workLocations}
                        relatedDepartments={relatedDepartments}
                    />

                </Modal>

            )}

            {/* VEHICLE */}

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

            {/* EQUIPMENT */}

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

// =====================================================
// STAT CARD
// =====================================================

function StatCard({ title, value, icon, color }) {

    const colors = {
        blue: "bg-blue-50 text-blue-700",
        green: "bg-green-50 text-green-700",
        orange: "bg-orange-50 text-orange-700"
    };

    return (

        <div className="
            bg-white rounded-2xl border border-slate-200
            shadow-sm p-6 flex items-center justify-between
        ">

            <div>

                <p className="text-sm text-slate-500">
                    {title}
                </p>

                <p className="text-3xl font-black text-slate-800 mt-2">
                    {value}
                </p>

            </div>

            <div className={`
                w-14 h-14 rounded-2xl
                flex items-center justify-center
                ${colors[color]}
            `}>
                {icon}
            </div>

        </div>

    );
}

// =====================================================
// ACTION CARD
// =====================================================

function ActionCard({
    title,
    description,
    icon,
    color,
    onClick
}) {

    const colors = {
        blue: "from-blue-900 to-cyan-600",
        green: "from-green-800 to-emerald-500",
        orange: "from-orange-700 to-amber-400"
    };

    return (

        <button
            type="button"
            onClick={onClick}
            className={`
                min-h-52 rounded-2xl p-6
                bg-gradient-to-l ${colors[color]}
                text-white shadow-lg
                flex flex-col items-center justify-center gap-4
                hover:-translate-y-1 hover:shadow-xl
                transition duration-200
            `}
        >

            {icon}

            <span className="text-xl font-black">
                {title}
            </span>

            <span className="text-xs text-white/80">
                {description}
            </span>

        </button>

    );

}

// =====================================================
// EMPTY STATE
// =====================================================

function EmptyState({
    icon,
    title,
    description
}) {

    return (

        <div className="py-16 text-center text-slate-500">

            <div className="flex justify-center mb-4 opacity-40">
                {icon}
            </div>

            <p className="font-bold text-slate-700">
                {title}
            </p>

            <p className="text-sm mt-2">
                {description}
            </p>

        </div>

    );

}
