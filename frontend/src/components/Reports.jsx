import { useMemo, useState } from "react";
import * as XLSX from "xlsx";
import "../styles/reports.css";

// تبدیل اعداد فارسی و عربی و نرمال‌سازی متن
const normalize = (value) =>
    String(value ?? "")
        .replace(/[۰-۹]/g, d => "0123456789"["۰۱۲۳۴۵۶۷۸۹".indexOf(d)])
        .replace(/[٠-٩]/g, d => "0123456789"["٠١٢٣٤٥٦٧٨٩".indexOf(d)])
        .toLowerCase()
        .trim();

// مقایسه شناسه کاربر
const normalizeId = (value) => {
    if (value === null || value === undefined || value === "") return "";
    return String(value).trim();
};

const personName = (person) =>
    [
        person.firstname || person.first_name,
        person.lastname || person.last_name
    ].filter(Boolean).join(" ");

const getGroup = (item) => item?.group_uuid || "";

const safeValue = (value) => {
    if (value === null || value === undefined || value === "") {
        return "-";
    }

    if (typeof value === "object") {
        return JSON.stringify(value);
    }

    return value;
};

export default function Reports({
    activeSection,
    persons = [],
    vehicles = [],
    equipments = [],
    documents = [],
    currentUserId
}) {
    const [query, setQuery] = useState("");
    const [selectedGroup, setSelectedGroup] = useState("all");
    const [selectedType, setSelectedType] = useState("all");

    // شناسه کاربر واردشده
    const loggedInUserId = normalizeId(currentUserId);

    // تا زمانی که شناسه کاربر مشخص نباشد، هیچ اطلاعاتی نمایش داده نمی‌شود
    const hasValidUser = Boolean(loggedInUserId);

    // ==========================================
    // فیلتر اصلی اطلاعات بر اساس user_id
    // ==========================================

    const userPersons = useMemo(() => {
        if (!hasValidUser) return [];

        return persons.filter(person =>
            normalizeId(
                person.user_id ??
                person.userId ??
                person.created_by ??
                person.createdBy
            ) === loggedInUserId
        );
    }, [persons, loggedInUserId, hasValidUser]);

    // شناسه اشخاص و گروه‌های متعلق به کاربر جاری
    // خودروها و تجهیزات در این سامانه از طریق group_uuid به گروه پرسنلی متصل‌اند؛
    // بنابراین نباید وجود user_id در جدول خودرو/تجهیزات را فرض کنیم.
    const ownPersonIds = useMemo(() => {
        return new Set(
            userPersons
                .map(person => normalizeId(person.id))
                .filter(Boolean)
        );
    }, [userPersons]);

    const ownGroupUuids = useMemo(() => {
        return new Set(
            userPersons
                .map(person => String(getGroup(person) || "").trim())
                .filter(Boolean)
        );
    }, [userPersons]);

    // خودروها و تجهیزات متعلق به گروه‌های پرسنلی همین کاربر
    const userVehicles = useMemo(() => {
        if (!hasValidUser || ownGroupUuids.size === 0) return [];

        return vehicles.filter(vehicle =>
            ownGroupUuids.has(String(getGroup(vehicle) || "").trim())
        );
    }, [vehicles, ownGroupUuids, hasValidUser]);

    const userEquipments = useMemo(() => {
        if (!hasValidUser || ownGroupUuids.size === 0) return [];

        return equipments.filter(equipment =>
            ownGroupUuids.has(String(getGroup(equipment) || "").trim())
        );
    }, [equipments, ownGroupUuids, hasValidUser]);

    // مدارک فقط از اشخاص متعلق به کاربر فعلی
    const userDocuments = useMemo(() => {
        if (!hasValidUser) return [];

        return documents.filter(document => {
            // اگر سند user_id دارد، باید دقیقاً متعلق به کاربر باشد
            if (
                document.user_id !== undefined &&
                document.user_id !== null
            ) {
                return normalizeId(document.user_id) === loggedInUserId;
            }

            // در غیر این صورت ارتباط سند با شخص بررسی می‌شود
            const documentPersonId = normalizeId(
                document.person_id ??
                document.personId ??
                document.person?.id
            );

            if (documentPersonId && ownPersonIds.has(documentPersonId)) {
                return true;
            }

            // اگر سند شناسه شخص نداشت، ارتباط آن با گروه پرسنلی بررسی می‌شود.
            const documentGroup = String(
                document.group_uuid ||
                document.personGroupUuid ||
                document.person?.group_uuid ||
                ""
            ).trim();

            return documentGroup !== "" && ownGroupUuids.has(documentGroup);
        });
    }, [
        documents,
        hasValidUser,
        loggedInUserId,
        ownPersonIds,
        ownGroupUuids
    ]);

    // ==========================================
    // گروه‌های متعلق به کاربر فعلی
    // ==========================================

    const groups = useMemo(() => {
        const values = [
            ...userPersons,
            ...userVehicles,
            ...userEquipments
        ]
            .map(getGroup)
            .filter(Boolean);

        return [...new Set(values.map(String))];
    }, [userPersons, userVehicles, userEquipments]);

    // ==========================================
    // جست‌وجو و فیلتر گروه
    // ==========================================

    const matches = (item, fields) => {
        const text = normalize(query);

        const matchesText = !text || fields.some(
            value => normalize(value).includes(text)
        );

        const matchesGroup =
            selectedGroup === "all" ||
            String(getGroup(item)) === selectedGroup;

        return matchesText && matchesGroup;
    };

    const filteredPersons = useMemo(() =>
        userPersons.filter(person =>
            matches(person, [
                person.firstname,
                person.lastname,
                person.first_name,
                person.last_name,
                person.national_code,
                person.mobile,
                person.group_uuid
            ])
        ),
        [userPersons, query, selectedGroup]
    );

    const filteredVehicles = useMemo(() =>
        userVehicles.filter(vehicle =>
            matches(vehicle, [
                vehicle.car_type,
                vehicle.type,
                vehicle.plate,
                vehicle.model,
                vehicle.color,
                vehicle.group_uuid
            ])
        ),
        [userVehicles, query, selectedGroup]
    );

    const filteredEquipments = useMemo(() =>
        userEquipments.filter(item =>
            matches(item, [
                item.title,
                item.name,
                item.description,
                item.group_uuid
            ])
        ),
        [userEquipments, query, selectedGroup]
    );

    const filteredDocuments = useMemo(() => {
        const text = normalize(query);

        return userDocuments.filter(document => {
            const matchesText = !text || [
                document.personName,
                document.file_name,
                document.file_type,
                document.file_path
            ].some(value => normalize(value).includes(text));

            const documentGroup = String(
                document.group_uuid ||
                document.personGroupUuid ||
                ""
            );

            const matchesDocumentGroup =
                selectedGroup === "all" ||
                documentGroup === selectedGroup;

            return matchesText && matchesDocumentGroup;
        });
    }, [userDocuments, query, selectedGroup]);

    // ==========================================
    // ساخت اطلاعات گزارش
    // ==========================================

    const reportData = useMemo(() => {
        const result = [];

        if (selectedType === "all" || selectedType === "persons") {
            result.push({
                title: "پرسنل",
                count: filteredPersons.length,
                rows: filteredPersons
            });
        }

        if (selectedType === "all" || selectedType === "vehicles") {
            result.push({
                title: "خودروها",
                count: filteredVehicles.length,
                rows: filteredVehicles
            });
        }

        if (selectedType === "all" || selectedType === "equipments") {
            result.push({
                title: "تجهیزات",
                count: filteredEquipments.length,
                rows: filteredEquipments
            });
        }

        if (selectedType === "all" || selectedType === "documents") {
            result.push({
                title: "مدارک",
                count: filteredDocuments.length,
                rows: filteredDocuments
            });
        }

        return result;
    }, [
        selectedType,
        filteredPersons,
        filteredVehicles,
        filteredEquipments,
        filteredDocuments
    ]);

    const totalCount = reportData.reduce(
        (sum, section) => sum + section.count,
        0
    );

    // ==========================================
    // خروجی Excel
    // ==========================================

    const exportExcel = () => {
        if (!hasValidUser) {
            alert("شناسه کاربر واردشده مشخص نیست.");
            return;
        }

        const workbook = XLSX.utils.book_new();
        const sheets = [];

        if (selectedType === "all" || selectedType === "persons") {
            sheets.push({
                name: "پرسنل",
                rows: filteredPersons.map((item, index) => ({
                    "ردیف": index + 1,
                    "نام": personName(item),
                    "کد ملی": safeValue(item.national_code),
                    "موبایل": safeValue(item.mobile),
                    "شناسه گروه": safeValue(item.group_uuid)
                }))
            });
        }

        if (selectedType === "all" || selectedType === "vehicles") {
            sheets.push({
                name: "خودروها",
                rows: filteredVehicles.map((item, index) => ({
                    "ردیف": index + 1,
                    "نوع خودرو": safeValue(item.car_type || item.type),
                    "پلاک": safeValue(item.plate),
                    "مدل": safeValue(item.model),
                    "رنگ": safeValue(item.color),
                    "شناسه گروه": safeValue(item.group_uuid)
                }))
            });
        }

        if (selectedType === "all" || selectedType === "equipments") {
            sheets.push({
                name: "تجهیزات",
                rows: filteredEquipments.map((item, index) => ({
                    "ردیف": index + 1,
                    "عنوان": safeValue(item.title || item.name),
                    "تعداد": safeValue(item.quantity),
                    "توضیحات": safeValue(item.description),
                    "شناسه گروه": safeValue(item.group_uuid)
                }))
            });
        }

        if (selectedType === "all" || selectedType === "documents") {
            sheets.push({
                name: "مدارک",
                rows: filteredDocuments.map((item, index) => ({
                    "ردیف": index + 1,
                    "نام پرسنل": safeValue(item.personName),
                    "نام فایل": safeValue(item.file_name),
                    "نوع فایل": safeValue(item.file_type),
                    "مسیر فایل": safeValue(item.file_path),
                    "شناسه گروه": safeValue(
                        item.group_uuid || item.personGroupUuid
                    )
                }))
            });
        }

        sheets.forEach(sheet => {
            const worksheet = XLSX.utils.json_to_sheet(sheet.rows);

            worksheet["!cols"] = Object.keys(sheet.rows[0] || {}).map(
                key => ({
                    wch: Math.max(
                        16,
                        Math.min(35, key.length + 12)
                    )
                })
            );

            XLSX.utils.book_append_sheet(
                workbook,
                worksheet,
                sheet.name
            );
        });

        const groupsSheet = XLSX.utils.json_to_sheet(
            groups
                .filter(group =>
                    selectedGroup === "all" || group === selectedGroup
                )
                .map((group, index) => ({
                    "ردیف": index + 1,
                    "شناسه گروه": group
                }))
        );

        XLSX.utils.book_append_sheet(
            workbook,
            groupsSheet,
            "گروه ها"
        );

        XLSX.writeFile(
            workbook,
            `Airport-Reports-${new Date().toISOString().slice(0, 10)}.xlsx`
        );
    };

    // ==========================================
    // چاپ گزارش
    // ==========================================

    const printReport = () => {
        if (!hasValidUser) {
            alert("شناسه کاربر واردشده مشخص نیست.");
            return;
        }

        window.print();
    };

    const pageTitle = {
        personsReport: "گزارش رسمی سامانه",
        searchReports: "جست‌وجو و گزارش اطلاعات",
        printPreview: "پیش‌نمایش چاپ گزارش",
        reportsExport: "خروجی گزارش‌ها"
    }[activeSection] || "گزارش‌های سامانه";

    // ==========================================
    // نمایش گزارش
    // ==========================================

    return (
        <div className="reports-page" dir="rtl">

            {!hasValidUser && (
                <div className="report-empty">
                    شناسه کاربر واردشده مشخص نیست.
                    لطفاً اطلاعات کاربر را به بخش گزارش ارسال کنید.
                </div>
            )}

            <div className="report-toolbar no-print">
                <div>
                    <h2>{pageTitle}</h2>
                    <p>گزارش اطلاعات مربوط به کاربر واردشده</p>
                </div>

                <div className="report-actions">
                    <button
                        type="button"
                        onClick={printReport}
                        className="report-btn print-btn"
                        disabled={!hasValidUser}
                    >
                        چاپ / ذخیره PDF
                    </button>

                    <button
                        type="button"
                        onClick={exportExcel}
                        className="report-btn excel-btn"
                        disabled={!hasValidUser}
                    >
                        دریافت فایل Excel
                    </button>
                </div>
            </div>

            <div className="report-filters no-print">

                <div className="report-filter">
                    <label>جست‌وجو</label>
                    <input
                        value={query}
                        onChange={event => setQuery(event.target.value)}
                        placeholder="نام، پلاک، کد ملی، عنوان تجهیز..."
                    />
                </div>

                <div className="report-filter">
                    <label>گروه پرسنلی</label>
                    <select
                        value={selectedGroup}
                        onChange={event => setSelectedGroup(event.target.value)}
                    >
                        <option value="all">تمام گروه‌های من</option>

                        {groups.map(group => (
                            <option key={group} value={group}>
                                {group}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="report-filter">
                    <label>نوع اطلاعات</label>
                    <select
                        value={selectedType}
                        onChange={event => setSelectedType(event.target.value)}
                    >
                        <option value="all">تمام اطلاعات</option>
                        <option value="persons">پرسنل</option>
                        <option value="vehicles">خودروها</option>
                        <option value="equipments">تجهیزات</option>
                        <option value="documents">مدارک</option>
                    </select>
                </div>

            </div>

            <div className="report-summary">
                <div>
                    <span>مجموع رکوردها</span>
                    <strong>{totalCount.toLocaleString("fa-IR")}</strong>
                </div>

                <div>
                    <span>تعداد پرسنل</span>
                    <strong>{filteredPersons.length.toLocaleString("fa-IR")}</strong>
                </div>

                <div>
                    <span>تعداد خودرو</span>
                    <strong>{filteredVehicles.length.toLocaleString("fa-IR")}</strong>
                </div>

                <div>
                    <span>تعداد تجهیزات</span>
                    <strong>{filteredEquipments.length.toLocaleString("fa-IR")}</strong>
                </div>

                <div>
                    <span>تعداد مدارک</span>
                    <strong>{filteredDocuments.length.toLocaleString("fa-IR")}</strong>
                </div>
            </div>

            <div className="report-document">

                <div className="report-heading">
                    <h1>گزارش جامع اطلاعات سامانه</h1>
                    <p>سامانه مدیریت پرسنل و تردد فرودگاه</p>
                    <span>
                        تاریخ تهیه گزارش: {new Date().toLocaleDateString("fa-IR")}
                    </span>
                </div>

                {reportData.map(section => (
                    <section
                        className="report-section"
                        key={section.title}
                    >
                        <h3>
                            {section.title}
                            <span>
                                {section.count.toLocaleString("fa-IR")} رکورد
                            </span>
                        </h3>

                        {section.rows.length === 0 ? (
                            <p className="report-empty">
                                اطلاعاتی برای نمایش وجود ندارد.
                            </p>
                        ) : (
                            <div className="report-table-wrapper">
                                <table className="report-table">
                                    <thead>
                                        <tr>
                                            <th>ردیف</th>

                                            {section.title === "پرسنل" && (
                                                <>
                                                    <th>نام و نام خانوادگی</th>
                                                    <th>کد ملی</th>
                                                    <th>موبایل</th>
                                                    <th>شناسه گروه</th>
                                                </>
                                            )}

                                            {section.title === "خودروها" && (
                                                <>
                                                    <th>نوع خودرو</th>
                                                    <th>پلاک</th>
                                                    <th>مدل</th>
                                                    <th>رنگ</th>
                                                    <th>شناسه گروه</th>
                                                </>
                                            )}

                                            {section.title === "تجهیزات" && (
                                                <>
                                                    <th>عنوان</th>
                                                    <th>تعداد</th>
                                                    <th>توضیحات</th>
                                                    <th>شناسه گروه</th>
                                                </>
                                            )}

                                            {section.title === "مدارک" && (
                                                <>
                                                    <th>نام پرسنل</th>
                                                    <th>نام فایل</th>
                                                    <th>نوع فایل</th>
                                                    <th>مسیر فایل</th>
                                                </>
                                            )}
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {section.rows.map((item, index) => (
                                            <tr key={item.id ?? index}>
                                                <td>{index + 1}</td>

                                                {section.title === "پرسنل" && (
                                                    <>
                                                        <td>{personName(item) || "-"}</td>
                                                        <td>{safeValue(item.national_code)}</td>
                                                        <td>{safeValue(item.mobile)}</td>
                                                        <td>{safeValue(item.group_uuid)}</td>
                                                    </>
                                                )}

                                                {section.title === "خودروها" && (
                                                    <>
                                                        <td>{safeValue(item.car_type || item.type)}</td>
                                                        <td>{safeValue(item.plate)}</td>
                                                        <td>{safeValue(item.model)}</td>
                                                        <td>{safeValue(item.color)}</td>
                                                        <td>{safeValue(item.group_uuid)}</td>
                                                    </>
                                                )}

                                                {section.title === "تجهیزات" && (
                                                    <>
                                                        <td>{safeValue(item.title || item.name)}</td>
                                                        <td>{safeValue(item.quantity)}</td>
                                                        <td>{safeValue(item.description)}</td>
                                                        <td>{safeValue(item.group_uuid)}</td>
                                                    </>
                                                )}

                                                {section.title === "مدارک" && (
                                                    <>
                                                        <td>{safeValue(item.personName)}</td>
                                                        <td>{safeValue(item.file_name)}</td>
                                                        <td>{safeValue(item.file_type)}</td>
                                                        <td>{safeValue(item.file_path)}</td>
                                                    </>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                ))}

                <div className="report-footer">
                    این گزارش توسط سامانه مدیریت پرسنل و تردد تهیه شده است.
                </div>

            </div>
        </div>
    );
}
