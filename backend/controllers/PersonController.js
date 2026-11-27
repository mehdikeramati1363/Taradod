
'use strict';

console.log(">>> PERSON CONTROLLER LOADED <<<");

const { randomUUID } = require("crypto");
const fs = require("fs");
const path = require("path");

const {
    Person,
    Equipment,
    Document,
    sequelize
} = require("../models");


// =====================================================
// ابزارهای کمکی
// =====================================================

function parseJson(value, defaultValue, message) {

    if (value === undefined || value === null || value === "") {
        return defaultValue;
    }

    if (typeof value !== "string") {
        return value;
    }

    try {
        return JSON.parse(value);
    } catch {
        const error = new Error(message);
        error.statusCode = 400;
        throw error;
    }
}


// =====================================================
// دریافت فایل‌های آپلودشده
// =====================================================

function getUploadedFiles(req) {

    if (Array.isArray(req.files)) {
        return req.files;
    }

    if (req.files && typeof req.files === "object") {
        return Object.values(req.files).flat();
    }

    if (req.file) {
        return [req.file];
    }

    return [];
}


// =====================================================
// حذف فایل‌های آپلودشده در صورت شکست عملیات
// =====================================================

async function removeUploadedFiles(files) {

    for (const file of files) {

        if (!file.path) continue;

        try {
            await fs.promises.unlink(file.path);

            console.log("فایل حذف شد:", file.path);

        } catch (error) {

            if (error.code !== "ENOENT") {
                console.error(
                    "خطا در حذف فایل:",
                    error.message
                );
            }
        }
    }
}


// =====================================================
// ساخت مسیر قابل استفاده برای فایل
// =====================================================

function getStoredFilePath(file) {

    return path
        .relative(process.cwd(), file.path)
        .split(path.sep)
        .join("/");
}


// =====================================================
// دریافت تجهیزات یک گروه
// =====================================================

async function getGroupEquipments(groupUuid, transaction = null) {

    if (!groupUuid) return [];

    return Equipment.findAll({

        where: {
            group_uuid: groupUuid
        },

        ...(transaction ? { transaction } : {})

    });
}


// =====================================================
// دریافت مدارک یک شخص
// =====================================================

async function getPersonDocuments(personId, transaction = null) {

    return Document.findAll({

        where: {
            person_id: personId
        },

        ...(transaction ? { transaction } : {})

    });
}


// =====================================================
// دریافت یک شخص
// GET /api/persons/:id
// =====================================================

exports.show = async (req, res) => {

    try {

        const person = await Person.findByPk(req.params.id);

        if (!person) {

            return res.status(404).json({
                success: false,
                message: "شخص یافت نشد."
            });
        }

        const item = person.toJSON();

        // مدارک متعلق به شخص
        item.documents = await getPersonDocuments(person.id);

        // تجهیزات متعلق به گروه
        item.equipments = await getGroupEquipments(person.group_uuid);

        // تصویر شخص
        const photo = item.documents.find(doc =>
            (
                doc.file_type ||
                doc.mimetype ||
                ""
            ).startsWith("image/")
        );

        item.personal_image = photo
            ? `/${photo.file_path.replace(/^\/+/, "")}`
            : null;

        return res.status(200).json({

            success: true,

            data: item

        });

    } catch (err) {

        console.error("خطا در دریافت شخص:", err);

        return res.status(500).json({

            success: false,

            message: "خطا در دریافت اطلاعات شخص.",

            error: err.message

        });
    }
};


// =====================================================
// دریافت فهرست اشخاص
// GET /api/persons
// =====================================================

exports.index = async (req, res) => {

    try {

        const persons = await Person.findAll({

            include: [

                {
                    model: Document,
                    as: "documents",
                    required: false
                }

            ],

            order: [["id", "DESC"]]

        });

        const data = persons.map(person => {

            const item = person.toJSON();

            const photo = item.documents?.find(doc =>
                (
                    doc.file_type ||
                    doc.mimetype ||
                    ""
                ).startsWith("image/")
            );

            item.personal_image = photo
                ? `/${photo.file_path.replace(/^\/+/, "")}`
                : null;

            return item;

        });

        return res.status(200).json({

            success: true,

            count: data.length,

            data

        });

    } catch (err) {

        console.error(
            "خطا در دریافت فهرست اشخاص:",
            err
        );

        return res.status(500).json({

            success: false,

            message: "خطا در دریافت فهرست اشخاص.",

            error: err.message

        });
    }
};


// =====================================================
// ثبت گروه پرسنلی
// POST /api/persons
//
// اشخاص: PersonController
// مدارک: PersonController
// تجهیزات: PersonController
// خودروها: VehicleController
// =====================================================

exports.store = async (req, res) => {

    let transaction = null;

    let uploadedFiles = [];

    try {

        console.log("\n====================================");
        console.log("درخواست ثبت گروه پرسنلی دریافت شد");
        console.log("زمان:", new Date().toISOString());

        console.log("BODY:", req.body);

        uploadedFiles = getUploadedFiles(req);

        console.log(
            "تعداد فایل‌های دریافت‌شده:",
            uploadedFiles.length
        );


        // =================================================
        // 1. دریافت اطلاعات اشخاص
        // =================================================

        const personsData = parseJson(
            req.body.persons,
            [],
            "ساختار اطلاعات اشخاص معتبر نیست."
        );

        if (
            !Array.isArray(personsData) ||
            personsData.length === 0
        ) {

            const error = new Error(
                "حداقل یک شخص باید ثبت شود."
            );

            error.statusCode = 400;
            throw error;
        }


        // =================================================
        // 2. دریافت تجهیزات
        // =================================================

        const equipments = parseJson(
            req.body.equipment,
            [],
            "ساختار اطلاعات تجهیزات معتبر نیست."
        );

        if (!Array.isArray(equipments)) {

            const error = new Error(
                "ساختار اطلاعات تجهیزات معتبر نیست."
            );

            error.statusCode = 400;
            throw error;
        }


        // =================================================
        // 3. اعتبارسنجی اشخاص
        // =================================================

        for (let i = 0; i < personsData.length; i++) {

            const person = personsData[i];

            if (
                !person ||
                typeof person !== "object" ||
                Array.isArray(person) ||
                typeof person.firstname !== "string" ||
                !person.firstname.trim() ||
                typeof person.lastname !== "string" ||
                !person.lastname.trim()
            ) {

                const error = new Error(
                    `نام و نام خانوادگی شخص شماره ${i + 1} الزامی است.`
                );

                error.statusCode = 400;
                throw error;
            }
        }


        // =================================================
        // 4. اعتبارسنجی تجهیزات
        // =================================================

        for (let i = 0; i < equipments.length; i++) {

            const item = equipments[i];

            if (
                !item ||
                typeof item !== "object" ||
                Array.isArray(item) ||
                typeof item.title !== "string" ||
                !item.title.trim()
            ) {

                const error = new Error(
                    `عنوان تجهیزات شماره ${i + 1} الزامی است.`
                );

                error.statusCode = 400;
                throw error;
            }

            const quantity = Number(item.quantity ?? 1);

            if (
                !Number.isSafeInteger(quantity) ||
                quantity < 1
            ) {

                const error = new Error(
                    `تعداد تجهیزات شماره ${i + 1} معتبر نیست.`
                );

                error.statusCode = 400;
                throw error;
            }
        }


        // =================================================
        // 5. تعیین request_id
        // =================================================

        const rawRequestId =
            req.body.request_id ??
            personsData[0].request_id;

        const requestId = Number(rawRequestId);

        if (
            !Number.isSafeInteger(requestId) ||
            requestId < 1
        ) {

            const error = new Error(
                "شناسه درخواست معتبر نیست. ابتدا باید درخواست گروه ایجاد یا انتخاب شود."
            );

            error.statusCode = 400;
            throw error;
        }


        // =================================================
        // 6. تولید شناسه گروه
        // یک UUID برای تمام اشخاص این درخواست
        // =================================================

        const groupUuid = randomUUID();

        console.log("GROUP UUID:", groupUuid);
        console.log("REQUEST ID:", requestId);


        // =================================================
        // 7. بررسی فایل‌های آپلودشده
        // =================================================

        for (const file of uploadedFiles) {

            if (!file.path) {

                const error = new Error(
                    `مسیر فایل ${file.originalname || ""} مشخص نیست.`
                );

                error.statusCode = 400;
                throw error;
            }
        }


        // =================================================
        // 8. شروع تراکنش
        // =================================================

        transaction = await sequelize.transaction();


        // =================================================
        // 9. ثبت تمام اشخاص گروه
        // =================================================

        const savedPersons = [];

        for (let i = 0; i < personsData.length; i++) {

            const data = personsData[i];

            const person = await Person.create({

                request_id: requestId,

                group_uuid: groupUuid,

                is_leader: i === 0,

                firstname: data.firstname.trim(),

                lastname: data.lastname.trim(),

                fathername: data.fathername || null,

                national_code: data.national_code || null,

                nationality: data.nationality || null,

                religion: data.religion || null,

                education: data.education || null,

                birth_date: data.birth_date || null,

                residence: data.residence || null,

                workplace: data.workplace || null,

                postal_code: data.postal_code || null,

                photo: data.photo || null

            }, {
                transaction
            });

            savedPersons.push(person);

            console.log(
                "شخص ثبت شد:",
                person.id,
                person.firstname,
                person.lastname
            );
        }


        const leader = savedPersons[0];


        // =================================================
        // 10. ثبت تجهیزات گروه
        // =================================================

        let savedEquipments = [];

        if (equipments.length > 0) {

            const equipmentRecords = equipments.map(item => ({

                request_id: requestId,

                group_uuid: groupUuid,

                title: item.title.trim(),

                quantity: Number(item.quantity ?? 1),

                description: item.description || null

            }));

            savedEquipments = await Equipment.bulkCreate(
                equipmentRecords,
                {
                    transaction,
                    validate: true
                }
            );
        }


        // =================================================
        // 11. ثبت مدارک
        // مدارک به سرگروه متصل می‌شوند
        // =================================================

        for (const file of uploadedFiles) {

            const filePath = getStoredFilePath(file);

            await Document.create({

                person_id: leader.id,

                file_name: file.originalname,

                file_path: filePath,

                file_type: file.mimetype,

                file_size: file.size

            }, {
                transaction
            });
        }


        // =================================================
        // 12. ثبت نهایی تراکنش
        // =================================================

        await transaction.commit();

        transaction = null;

        console.log("ثبت گروه موفق بود:", groupUuid);


        // =================================================
        // 13. پاسخ نهایی
        // =================================================

        return res.status(201).json({

            success: true,

            message: "گروه پرسنلی با موفقیت ثبت شد.",

            group_uuid: groupUuid,

            request_id: requestId,

            leader_id: leader.id,

            leader: {

                id: leader.id,

                firstname: leader.firstname,

                lastname: leader.lastname

            },

            persons: savedPersons.map(person => ({

                id: person.id,

                firstname: person.firstname,

                lastname: person.lastname,

                group_uuid: person.group_uuid,

                is_leader: person.is_leader

            })),

            persons_count: savedPersons.length,

            equipments_count: savedEquipments.length,

            documents_count: uploadedFiles.length

        });


    } catch (err) {

        console.error("\n========== PERSON STORE ERROR ==========");
        console.error(err);
        console.error("MESSAGE:", err.message);
        console.error("SQL:", err.sql || null);
        console.error("========================================");


        // =================================================
        // بازگردانی تراکنش
        // =================================================

        if (transaction) {

            try {

                await transaction.rollback();

                transaction = null;

            } catch (rollbackError) {

                console.error(
                    "خطای rollback:",
                    rollbackError.message
                );
            }
        }


        // =================================================
        // حذف فایل‌های آپلودشده
        // =================================================

        await removeUploadedFiles(uploadedFiles);


        const statusCode = err.statusCode || 500;

        return res.status(statusCode).json({

            success: false,

            message: statusCode === 400
                ? err.message
                : "ثبت اطلاعات گروه ناموفق بود.",

            error: err.message

        });

    } finally {

        console.log("====================================\n");

    }
};


// =====================================================
// ویرایش شخص
// PUT /api/persons/:id
// =====================================================

exports.update = async (req, res) => {

    try {

        const person = await Person.findByPk(req.params.id);

        if (!person) {

            return res.status(404).json({

                success: false,

                message: "شخص یافت نشد."

            });
        }

        const fields = [

            "firstname",
            "lastname",
            "fathername",
            "national_code",
            "nationality",
            "religion",
            "education",
            "birth_date",
            "residence",
            "workplace",
            "postal_code"

        ];

        const updates = {};

        for (const field of fields) {

            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (
            updates.firstname !== undefined &&
            (
                typeof updates.firstname !== "string" ||
                !updates.firstname.trim()
            )
        ) {

            return res.status(400).json({

                success: false,

                message: "نام معتبر نیست."

            });
        }

        if (
            updates.lastname !== undefined &&
            (
                typeof updates.lastname !== "string" ||
                !updates.lastname.trim()
            )
        ) {

            return res.status(400).json({

                success: false,

                message: "نام خانوادگی معتبر نیست."

            });
        }

        if (updates.firstname !== undefined) {
            updates.firstname = updates.firstname.trim();
        }

        if (updates.lastname !== undefined) {
            updates.lastname = updates.lastname.trim();
        }

        await person.update(updates);

        return res.status(200).json({

            success: true,

            message: "اطلاعات شخص با موفقیت ویرایش شد.",

            data: person

        });

    } catch (err) {

        console.error("خطا در ویرایش شخص:", err);

        return res.status(500).json({

            success: false,

            message: "ویرایش اطلاعات شخص ناموفق بود.",

            error: err.message

        });
    }
};


// =====================================================
// حذف شخص
// DELETE /api/persons/:id
//
// حذف شخص فقط مدارک خودش را حذف می‌کند.
// خودروها و تجهیزات گروه حذف نمی‌شوند.
// =====================================================

exports.destroy = async (req, res) => {

    let transaction = null;

    let personFiles = [];

    try {

        transaction = await sequelize.transaction();

        const person = await Person.findByPk(req.params.id, {
            transaction
        });

        if (!person) {

            await transaction.rollback();

            transaction = null;

            return res.status(404).json({

                success: false,

                message: "شخص یافت نشد."

            });
        }


        // دریافت مدارک شخص
        const documents = await getPersonDocuments(
            person.id,
            transaction
        );

        personFiles = documents
            .map(document => document.file_path)
            .filter(Boolean);


        // حذف مدارک شخص
        await Document.destroy({

            where: {
                person_id: person.id
            },

            transaction

        });


        // حذف شخص
        // خودروها و تجهیزات گروه حذف نمی‌شوند
        await person.destroy({
            transaction
        });


        // ثبت نهایی
        await transaction.commit();

        transaction = null;


        // حذف فیزیکی فایل‌ها
        for (const storedPath of personFiles) {

            const absolutePath = path.resolve(
                process.cwd(),
                storedPath
            );

            const uploadRoot = path.resolve(
                process.cwd(),
                "uploads",
                "personnel"
            );

            if (
                absolutePath === uploadRoot ||
                !absolutePath.startsWith(uploadRoot + path.sep)
            ) {

                console.error(
                    "مسیر فایل خارج از پوشه مجاز است:",
                    storedPath
                );

                continue;
            }

            try {

                await fs.promises.unlink(absolutePath);

            } catch (fileError) {

                if (fileError.code !== "ENOENT") {

                    console.error(
                        "خطا در حذف فایل:",
                        absolutePath,
                        fileError.message
                    );
                }
            }
        }


        return res.status(200).json({

            success: true,

            message: "شخص و مدارک اختصاصی او حذف شدند. خودروها و تجهیزات گروه حفظ شدند."

        });

    } catch (err) {

        if (transaction) {

            try {

                await transaction.rollback();

            } catch (rollbackError) {

                console.error(
                    "خطای rollback:",
                    rollbackError.message
                );
            }
        }

        console.error("خطا در حذف شخص:", err);

        return res.status(500).json({

            success: false,

            message: "حذف شخص ناموفق بود.",

            error: err.message

        });
    }
};
