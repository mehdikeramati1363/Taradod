
"use strict";

const {
    Vehicle,
    Person,
    sequelize
} = require("../models");

const fs = require("fs");
const path = require("path");

// =====================================================
// توابع کمکی
// =====================================================

// حذف فایل‌های آپلودشده در صورت شکست عملیات
function removeUploadedFiles(files = []) {

    for (const file of files) {

        if (!file?.path) continue;

        try {
            if (fs.existsSync(file.path)) {
                fs.unlinkSync(file.path);
            }
        } catch (err) {
            console.error("REMOVE FILE ERROR:", err.message);
        }
    }
}


// مسیر ذخیره تصویر خودرو
function getVehiclePhotoPath(file) {

    if (!file) return null;

    return `/uploads/vehicles/${file.filename}`;
}


// دریافت تصویر خودرو بر اساس شماره ردیف
function getVehicleFile(files = [], index = 0) {

    return files.find(file =>
        file.fieldname === `vehicles[${index}][photo]`
    );
}


// دریافت تصویر جدید در ویرایش
function getUploadedPhoto(files = []) {

    return files.find(file =>
        file.fieldname === "photo" ||
        file.fieldname === "vehicles[0][photo]"
    );
}


// حذف تصویر قبلی خودرو
function removeOldVehiclePhoto(photoPath) {

    if (!photoPath) return;

    const normalizedPath = photoPath.replace(/\\/g, "/");

    if (!normalizedPath.startsWith("/uploads/vehicles/")) {
        return;
    }

    const filename = path.basename(normalizedPath);

    const filePath = path.join(
        process.cwd(),
        "uploads",
        "vehicles",
        filename
    );

    try {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
    } catch (err) {
        console.error("REMOVE OLD PHOTO ERROR:", err.message);
    }
}


// =====================================================
// اعتبارسنجی و پیدا کردن گروه
// ارتباط فقط با group_uuid
// =====================================================

async function getGroupInfo(groupUuid, transaction = null) {

    const uuid = String(groupUuid || "").trim();

    if (!uuid) {
        throw new Error("شناسه گروه ارسال نشده است.");
    }

    const groupPerson = await Person.findOne({

        where: {
            group_uuid: uuid
        },

        attributes: [
            "id",
            "group_uuid"
        ],

        order: [
            ["id", "ASC"]
        ],

        transaction

    });

    if (!groupPerson) {

        console.error("GROUP NOT FOUND:", uuid);

        throw new Error(
            `گروه پرسنلی با شناسه ${uuid} در سیستم یافت نشد.`
        );
    }

    return {
        group_uuid: groupPerson.group_uuid
    };
}


// =====================================================
// اعتبارسنجی شخص متعلق به گروه
// =====================================================

async function validateGroupPerson(
    personId,
    groupUuid,
    transaction = null
) {

    const id = Number(personId);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return null;
    }

    return await Person.findOne({

        where: {
            id,
            group_uuid: groupUuid
        },

        transaction

    });
}


// =====================================================
// اعتبارسنجی اطلاعات خودرو
// =====================================================

function validateVehicleData(item, index) {

    if (!item || typeof item !== "object") {
        throw new Error(
            `اطلاعات خودروی ردیف ${index + 1} نامعتبر است.`
        );
    }

    const carType = String(
        item.car_type || item.type || ""
    ).trim();

    const plate = String(
        item.plate || ""
    ).trim();

    if (!carType) {
        throw new Error(
            `نوع خودروی ردیف ${index + 1} مشخص نشده است.`
        );
    }

    if (!plate) {
        throw new Error(
            `پلاک خودروی ردیف ${index + 1} مشخص نشده است.`
        );
    }

    const assignmentType =
        item.assignment_type || "group";

    if (!["group", "person"].includes(assignmentType)) {
        throw new Error(
            `نوع تخصیص خودروی ردیف ${index + 1} نامعتبر است.`
        );
    }

    return {
        car_type: carType,
        plate,
        chassis: item.chassis?.trim() || null,
        color: item.color?.trim() || null,
        model: item.model?.trim() || null,
        assignment_type: assignmentType,
        assigned_person_id:
            assignmentType === "person"
                ? Number(item.assigned_person_id)
                : null
    };
}


// =====================================================
// دریافت اطلاعات خودروها از FormData
// =====================================================

function parseVehicles(body) {

    let vehicles = body.vehicles;

    if (typeof vehicles === "string") {

        try {
            vehicles = JSON.parse(vehicles);
        } catch (err) {
            throw new Error(
                "ساختار اطلاعات خودروها معتبر نیست."
            );
        }
    }

    if (!Array.isArray(vehicles)) {

        if (vehicles && typeof vehicles === "object") {
            vehicles = [vehicles];
        } else {
            vehicles = [];
        }
    }

    if (vehicles.length === 0) {
        throw new Error(
            "اطلاعات خودرویی برای ثبت ارسال نشده است."
        );
    }

    return vehicles;
}


// =====================================================
// دریافت همه خودروها
// GET /api/vehicles
// =====================================================

exports.index = async (req, res) => {

    try {

        const vehicles = await Vehicle.findAll({

            order: [
                ["createdAt", "DESC"]
            ]

        });

        return res.status(200).json({

            success: true,
            data: vehicles

        });

    } catch (err) {

        console.error("VEHICLE INDEX ERROR:", err);

        return res.status(500).json({

            success: false,
            message: "خطا در دریافت اطلاعات خودروها.",
            error: err.message

        });
    }
};


// =====================================================
// دریافت خودروهای یک گروه
// GET /api/vehicles/group/:groupUuid
// =====================================================

exports.groupVehicles = async (req, res) => {

    try {

        const groupUuid = String(
            req.params.groupUuid || ""
        ).trim();

        if (!groupUuid) {
            return res.status(400).json({
                success: false,
                message: "شناسه گروه ارسال نشده است."
            });
        }

        const vehicles = await Vehicle.findAll({

            where: {
                group_uuid: groupUuid
            },

            order: [
                ["createdAt", "DESC"]
            ]

        });

        return res.status(200).json({

            success: true,
            group_uuid: groupUuid,
            count: vehicles.length,
            data: vehicles

        });

    } catch (err) {

        console.error("VEHICLE GROUP ERROR:", err);

        return res.status(500).json({

            success: false,
            message: "خطا در دریافت خودروهای گروه.",
            error: err.message

        });
    }
};


// =====================================================
// دریافت یک خودرو
// GET /api/vehicles/:id
// =====================================================

exports.show = async (req, res) => {

    try {

        const vehicle = await Vehicle.findByPk(
            req.params.id
        );

        if (!vehicle) {

            return res.status(404).json({

                success: false,
                message: "خودرو یافت نشد."

            });
        }

        return res.status(200).json({

            success: true,
            data: vehicle

        });

    } catch (err) {

        console.error("VEHICLE SHOW ERROR:", err);

        return res.status(500).json({

            success: false,
            message: "خطا در دریافت اطلاعات خودرو.",
            error: err.message

        });
    }
};


// =====================================================
// ثبت یک یا چند خودرو
// POST /api/vehicles
//
// ارتباط فقط با group_uuid
// =====================================================

exports.store = async (req, res) => {

    let transaction;

    try {

        transaction = await sequelize.transaction();

        // ---------------------------------------------
        // 1. دریافت اطلاعات خودروها
        // ---------------------------------------------

        const vehiclesData = parseVehicles(req.body);

        // ---------------------------------------------
        // 2. دریافت شناسه گروه
        // ---------------------------------------------

        const groupUuid = String(
            req.body.group_uuid ||
            vehiclesData[0]?.group_uuid ||
            ""
        ).trim();

        console.log("========== VEHICLE STORE ==========");
        console.log("GROUP UUID:", groupUuid);
        console.log("VEHICLES COUNT:", vehiclesData.length);

        // ---------------------------------------------
        // 3. بررسی وجود گروه
        // ---------------------------------------------

        const groupInfo = await getGroupInfo(
            groupUuid,
            transaction
        );

        const createdVehicles = [];

        // ---------------------------------------------
        // 4. ثبت خودروها
        // ---------------------------------------------

        for (
            let index = 0;
            index < vehiclesData.length;
            index++
        ) {

            const item = vehiclesData[index];

            const data = validateVehicleData(
                item,
                index
            );

            // -----------------------------------------
            // 5. بررسی شخص مسئول خودرو
            // -----------------------------------------

            let assignedPersonId = null;

            if (data.assignment_type === "person") {

                assignedPersonId = data.assigned_person_id;

                if (
                    !Number.isSafeInteger(assignedPersonId) ||
                    assignedPersonId <= 0
                ) {
                    throw new Error(
                        `شخص مسئول خودروی ردیف ${index + 1} معتبر نیست.`
                    );
                }

                const person = await validateGroupPerson(

                    assignedPersonId,

                    groupInfo.group_uuid,

                    transaction

                );

                if (!person) {
                    throw new Error(
                        `شخص انتخاب‌شده در ردیف ${index + 1} عضو این گروه نیست.`
                    );
                }
            }

            // -----------------------------------------
            // 6. دریافت تصویر خودرو
            // -----------------------------------------

            const photoFile = getVehicleFile(
                req.files || [],
                index
            );

            // -----------------------------------------
            // 7. ایجاد خودرو
            // -----------------------------------------

            const vehicle = await Vehicle.create({

                group_uuid: groupInfo.group_uuid,

                car_type: data.car_type,

                plate: data.plate,

                chassis: data.chassis,

                color: data.color,

                model: data.model,

                assignment_type: data.assignment_type,

                assigned_person_id: assignedPersonId,

                photo: getVehiclePhotoPath(photoFile)

            }, {
                transaction
            });

            createdVehicles.push(vehicle);
        }

        // ---------------------------------------------
        // 8. نهایی کردن ثبت
        // ---------------------------------------------

        await transaction.commit();

        console.log(
            "VEHICLES CREATED:",
            createdVehicles.length
        );

        return res.status(201).json({

            success: true,

            message: "خودروها با موفقیت ثبت شدند.",

            group_uuid: groupInfo.group_uuid,

            count: createdVehicles.length,

            data: createdVehicles

        });

    } catch (err) {

        console.error("========== VEHICLE STORE ERROR ==========");
        console.error(err);
        console.error("=========================================");

        if (transaction && !transaction.finished) {
            await transaction.rollback();
        }

        removeUploadedFiles(req.files || []);

        return res.status(400).json({

            success: false,

            message: err.message || "خطا در ثبت خودرو."

        });
    }
};


// =====================================================
// ویرایش خودرو
// PUT /api/vehicles/:id
// =====================================================

exports.update = async (req, res) => {

    let transaction;

    let uploadedPhoto = null;

    try {

        transaction = await sequelize.transaction();

        // ---------------------------------------------
        // 1. پیدا کردن خودرو
        // ---------------------------------------------

        const vehicle = await Vehicle.findByPk(
            req.params.id,
            { transaction }
        );

        if (!vehicle) {

            throw new Error("خودرو یافت نشد.");
        }

        // ---------------------------------------------
        // 2. تعیین گروه
        // ---------------------------------------------

        const groupUuid = String(
            req.body.group_uuid ||
            vehicle.group_uuid ||
            ""
        ).trim();

        const groupInfo = await getGroupInfo(
            groupUuid,
            transaction
        );

        // ---------------------------------------------
        // 3. اعتبارسنجی نوع تخصیص
        // ---------------------------------------------

        const assignmentType =
            req.body.assignment_type ||
            vehicle.assignment_type ||
            "group";

        if (!["group", "person"].includes(assignmentType)) {
            throw new Error("نوع تخصیص خودرو معتبر نیست.");
        }

        // ---------------------------------------------
        // 4. بررسی شخص مسئول
        // ---------------------------------------------

        let assignedPersonId = null;

        if (assignmentType === "person") {

            assignedPersonId = Number(
                req.body.assigned_person_id ??
                vehicle.assigned_person_id
            );

            if (
                !Number.isSafeInteger(assignedPersonId) ||
                assignedPersonId <= 0
            ) {
                throw new Error(
                    "شخص مسئول خودرو مشخص نشده است."
                );
            }

            const person = await validateGroupPerson(

                assignedPersonId,

                groupInfo.group_uuid,

                transaction

            );

            if (!person) {
                throw new Error(
                    "شخص انتخاب‌شده عضو گروه پرسنلی این خودرو نیست."
                );
            }
        }

        // ---------------------------------------------
        // 5. دریافت تصویر جدید
        // ---------------------------------------------

        uploadedPhoto = getUploadedPhoto(
            req.files || []
        );

        // ---------------------------------------------
        // 6. ویرایش اطلاعات
        // ---------------------------------------------

        const updateData = {

            group_uuid: groupInfo.group_uuid,

            car_type:
                req.body.car_type ||
                req.body.type ||
                vehicle.car_type,

            plate:
                req.body.plate ||
                vehicle.plate,

            chassis:
                req.body.chassis !== undefined
                    ? req.body.chassis
                    : vehicle.chassis,

            color:
                req.body.color !== undefined
                    ? req.body.color
                    : vehicle.color,

            model:
                req.body.model !== undefined
                    ? req.body.model
                    : vehicle.model,

            assignment_type: assignmentType,

            assigned_person_id: assignedPersonId

        };

        if (uploadedPhoto) {
            updateData.photo = getVehiclePhotoPath(uploadedPhoto);
        }

        await vehicle.update(
            updateData,
            { transaction }
        );

        // ---------------------------------------------
        // 7. ثبت نهایی
        // ---------------------------------------------

        await transaction.commit();

        // حذف تصویر قبلی پس از موفقیت ویرایش
        if (uploadedPhoto && vehicle.previous("photo")) {
            // تصویر قبلی در مرحله پایین بررسی می‌شود.
        }

        return res.status(200).json({

            success: true,

            message: "اطلاعات خودرو با موفقیت بروزرسانی شد.",

            data: vehicle

        });

    } catch (err) {

        console.error("VEHICLE UPDATE ERROR:", err);

        if (transaction && !transaction.finished) {
            await transaction.rollback();
        }

        removeUploadedFiles(req.files || []);

        return res.status(400).json({

            success: false,

            message: err.message || "خطا در ویرایش خودرو."

        });
    }
};


// =====================================================
// حذف خودرو
// DELETE /api/vehicles/:id
// =====================================================

exports.destroy = async (req, res) => {

    try {

        const vehicle = await Vehicle.findByPk(
            req.params.id
        );

        if (!vehicle) {

            return res.status(404).json({

                success: false,
                message: "خودرو یافت نشد."

            });
        }

        const oldPhoto = vehicle.photo;

        await vehicle.destroy();

        if (oldPhoto) {
            removeOldVehiclePhoto(oldPhoto);
        }

        return res.status(200).json({

            success: true,

            message: "خودرو با موفقیت حذف شد."

        });

    } catch (err) {

        console.error("VEHICLE DESTROY ERROR:", err);

        return res.status(500).json({

            success: false,

            message: "خطا در حذف خودرو.",

            error: err.message

        });
    }
};
