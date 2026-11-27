
"use strict";

const {
    Vehicle,
    Person,
    sequelize
} = require("../models");

const fs = require("fs");
const path = require("path");


// ======================================
// توابع کمکی
// ======================================

// حذف فایل‌های آپلودشده در صورت شکست عملیات
function removeUploadedFiles(files = []) {

    for (const file of files) {

        if (file && file.path && fs.existsSync(file.path)) {

            try {

                fs.unlinkSync(file.path);

            } catch (err) {

                console.error(
                    "خطا در حذف فایل:",
                    err.message
                );

            }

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

    return files.find(
        file =>
            file.fieldname === `vehicles[${index}][photo]`
    );

}


// حذف امن تصویر قبلی خودرو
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

        console.error(
            "خطا در حذف تصویر قبلی:",
            err.message
        );

    }

}


// ======================================
// استخراج و اعتبارسنجی اطلاعات گروه
// ======================================

async function getGroupRequest(
    groupUuid,
    submittedRequestId,
    transaction
) {

    if (!groupUuid) {

        throw new Error(
            "شناسه گروه ارسال نشده است."
        );

    }

    // پیدا کردن یکی از اعضای گروه
    const groupPerson = await Person.findOne({

        where: {
            group_uuid: groupUuid
        },

        attributes: [
            "id",
            "group_uuid",
            "request_id"
        ],

        order: [
            ["id", "ASC"]
        ],

        transaction

    });


    if (!groupPerson) {

        throw new Error(
            "گروه پرسنلی موردنظر در سیستم یافت نشد."
        );

    }


    const requestId = Number(groupPerson.request_id);


    if (
        !Number.isInteger(requestId) ||
        requestId <= 0
    ) {

        throw new Error(
            "شناسه درخواست گروه در اطلاعات اشخاص معتبر نیست."
        );

    }


    // اگر Frontend شناسه درخواست فرستاده باشد،
    // باید با شناسه واقعی گروه مطابقت داشته باشد.
    if (
        submittedRequestId !== undefined &&
        submittedRequestId !== null &&
        submittedRequestId !== ""
    ) {

        const submittedId = Number(submittedRequestId);

        if (
            !Number.isInteger(submittedId) ||
            submittedId !== requestId
        ) {

            throw new Error(
                "شناسه درخواست ارسال‌شده با گروه انتخاب‌شده مطابقت ندارد."
            );

        }

    }


    return {

        group_uuid: groupUuid,

        request_id: requestId

    };

}


// ======================================
// اعتبارسنجی تعلق شخص به گروه
// ======================================

async function validateGroupPerson(
    personId,
    groupUuid,
    requestId,
    transaction
) {

    return await Person.findOne({

        where: {

            id: personId,

            group_uuid: groupUuid,

            request_id: requestId

        },

        transaction

    });

}


// ======================================
// دریافت همه خودروها
// GET /api/vehicles
// ======================================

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

        console.error(
            "Vehicle index error:",
            err
        );

        return res.status(500).json({

            success: false,

            message: "خطا در دریافت اطلاعات خودروها.",

            error: err.message

        });

    }

};


// ======================================
// دریافت خودروهای یک گروه
// GET /api/vehicles/group/:groupUuid
// ======================================

exports.groupVehicles = async (req, res) => {

    try {

        const { groupUuid } = req.params;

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

            data: vehicles

        });

    } catch (err) {

        console.error(
            "Vehicle group error:",
            err
        );

        return res.status(500).json({

            success: false,

            message: "خطا در دریافت خودروهای گروه.",

            error: err.message

        });

    }

};


// ======================================
// دریافت یک خودرو
// GET /api/vehicles/:id
// ======================================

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

        console.error(
            "Vehicle show error:",
            err
        );

        return res.status(500).json({

            success: false,

            message: "خطا در دریافت اطلاعات خودرو.",

            error: err.message

        });

    }

};


// ======================================
// ثبت خودرو
// POST /api/vehicles
//
// ثبت یک یا چند خودرو برای یک گروه
// استخراج request_id از جدول persons
// ======================================

exports.store = async (req, res) => {

    let transaction;

    try {

        transaction = await sequelize.transaction();


        // --------------------------------------
        // 1. دریافت شناسه گروه
        // --------------------------------------

        const groupUuid = req.body.group_uuid;


        // --------------------------------------
        // 2. استخراج request_id از دیتابیس
        // --------------------------------------

        const groupInfo = await getGroupRequest(

            groupUuid,

            req.body.request_id,

            transaction

        );

        const requestId = groupInfo.request_id;


        // --------------------------------------
        // 3. دریافت اطلاعات خودروها
        // --------------------------------------

        let vehiclesData = req.body.vehicles;


        if (typeof vehiclesData === "string") {

            vehiclesData = JSON.parse(vehiclesData);

        }


        // پشتیبانی از ثبت یک خودرو
        if (!Array.isArray(vehiclesData)) {

            vehiclesData = [req.body];

        }


        if (!vehiclesData.length) {

            throw new Error(
                "اطلاعات خودرویی برای ثبت ارسال نشده است."
            );

        }


        // --------------------------------------
        // 4. ثبت خودروها
        // --------------------------------------

        const createdVehicles = [];


        for (
            let index = 0;
            index < vehiclesData.length;
            index++
        ) {

            const item = vehiclesData[index];


            // نوع خودرو
            const carType =
                item.car_type ||
                item.type;


            // پلاک
            const plate = item.plate;


            if (!carType || !plate) {

                throw new Error(
                    `نوع خودرو و پلاک در ردیف ${index + 1} الزامی است.`
                );

            }


            // ----------------------------------
            // نوع تخصیص خودرو
            // group = خودرو متعلق به گروه
            // person = خودرو متعلق به شخص
            // ----------------------------------

            const assignmentType =
                item.assignment_type || "group";


            if (
                !["group", "person"].includes(assignmentType)
            ) {

                throw new Error(
                    `نوع تخصیص خودرو در ردیف ${index + 1} معتبر نیست.`
                );

            }


            let assignedPersonId = null;


            // ----------------------------------
            // اگر خودرو به شخص تخصیص داده شده
            // ----------------------------------

            if (assignmentType === "person") {

                assignedPersonId = Number(
                    item.assigned_person_id
                );


                if (
                    !Number.isInteger(assignedPersonId) ||
                    assignedPersonId <= 0
                ) {

                    throw new Error(
                        `انتخاب شخص برای خودروی ردیف ${index + 1} الزامی است.`
                    );

                }


                const person = await validateGroupPerson(

                    assignedPersonId,

                    groupUuid,

                    requestId,

                    transaction

                );


                if (!person) {

                    throw new Error(
                        `شخص انتخاب‌شده در ردیف ${index + 1} عضو این گروه نیست.`
                    );

                }

            }


            // ----------------------------------
            // دریافت تصویر خودرو
            // ----------------------------------

            const photoFile = getVehicleFile(
                req.files || [],
                index
            );


            // ----------------------------------
            // ایجاد رکورد خودرو
            // ----------------------------------

            const vehicle = await Vehicle.create({

                group_uuid: groupUuid,

                request_id: requestId,

                car_type: carType,

                plate: plate,

                chassis: item.chassis || null,

                color: item.color || null,

                model: item.model || null,

                assignment_type: assignmentType,

                assigned_person_id: assignedPersonId,

                photo: getVehiclePhotoPath(photoFile)

            }, {

                transaction

            });


            createdVehicles.push(vehicle);

        }


        // --------------------------------------
        // 5. نهایی‌سازی تراکنش
        // --------------------------------------

        await transaction.commit();


        return res.status(201).json({

            success: true,

            message: "خودروها با موفقیت ثبت شدند.",

            group_uuid: groupUuid,

            request_id: requestId,

            count: createdVehicles.length,

            data: createdVehicles

        });


    } catch (err) {

        console.error(
            "Vehicle store error:",
            err
        );


        if (
            transaction &&
            !transaction.finished
        ) {

            await transaction.rollback();

        }


        // حذف تصاویر در صورت شکست ثبت
        removeUploadedFiles(req.files || []);


        return res.status(400).json({

            success: false,

            message: err.message || "خطا در ثبت خودرو."

        });

    }

};


// ======================================
// ویرایش خودرو
// PUT /api/vehicles/:id
// ======================================

exports.update = async (req, res) => {

    try {

        const vehicle = await Vehicle.findByPk(
            req.params.id
        );


        if (!vehicle) {

            removeUploadedFiles(req.files || []);

            return res.status(404).json({

                success: false,

                message: "خودرو یافت نشد."

            });

        }


        const groupUuid =
            req.body.group_uuid ||
            vehicle.group_uuid;


        // استخراج شناسه درخواست معتبر از دیتابیس
        const groupInfo = await getGroupRequest(

            groupUuid,

            req.body.request_id,

            null

        );

        const requestId = groupInfo.request_id;


        const assignmentType =
            req.body.assignment_type ||
            vehicle.assignment_type ||
            "group";


        if (
            !["group", "person"].includes(assignmentType)
        ) {

            throw new Error(
                "نوع تخصیص خودرو معتبر نیست."
            );

        }


        let assignedPersonId = null;


        if (assignmentType === "person") {

            assignedPersonId =
                req.body.assigned_person_id !== undefined
                    ? Number(req.body.assigned_person_id)
                    : Number(vehicle.assigned_person_id);


            if (
                !Number.isInteger(assignedPersonId) ||
                assignedPersonId <= 0
            ) {

                throw new Error(
                    "شخص دریافت‌کننده خودرو مشخص نشده است."
                );

            }


            const person = await validateGroupPerson(

                assignedPersonId,

                groupUuid,

                requestId,

                null

            );


            if (!person) {

                throw new Error(
                    "شخص انتخاب‌شده عضو گروه پرسنلی این خودرو نیست."
                );

            }

        }


        // --------------------------------------
        // دریافت تصویر جدید
        // --------------------------------------

        const uploadedPhoto = (req.files || []).find(

            file =>
                file.fieldname === "photo" ||
                file.fieldname === "vehicles[0][photo]"

        );


        const oldPhoto = vehicle.photo;


        // --------------------------------------
        // بروزرسانی اطلاعات خودرو
        // --------------------------------------

        await vehicle.update({

            group_uuid: groupUuid,

            request_id: requestId,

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

            assigned_person_id: assignedPersonId,

            photo: uploadedPhoto
                ? getVehiclePhotoPath(uploadedPhoto)
                : vehicle.photo

        });


        // حذف تصویر قبلی پس از موفقیت بروزرسانی
        if (uploadedPhoto && oldPhoto) {

            removeOldVehiclePhoto(oldPhoto);

        }


        return res.status(200).json({

            success: true,

            message: "اطلاعات خودرو با موفقیت بروزرسانی شد.",

            data: vehicle

        });


    } catch (err) {

        console.error(
            "Vehicle update error:",
            err
        );


        removeUploadedFiles(req.files || []);


        return res.status(400).json({

            success: false,

            message: err.message || "خطا در ویرایش خودرو."

        });

    }

};


// ======================================
// حذف خودرو
// DELETE /api/vehicles/:id
// ======================================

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

        console.error(
            "Vehicle destroy error:",
            err
        );


        return res.status(500).json({

            success: false,

            message: "خطا در حذف خودرو.",

            error: err.message

        });

    }

};
