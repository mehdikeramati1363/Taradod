
"use strict";

const { Equipment } = require("../models");
const fs = require("fs");
const path = require("path");

// =====================================================
// EQUIPMENT UPLOAD CONFIGURATION
// =====================================================

const uploadDir = path.join(__dirname, "../uploads/equipments");

fs.mkdirSync(uploadDir, { recursive: true });

// مسیر نسبی ذخیره در دیتابیس
const getPhotoPath = (file) => {
    if (!file) return null;
    return `uploads/equipments/${file.filename}`;
};

// =====================================================
// DELETE PHOTO
// =====================================================

const deletePhoto = async (photo) => {
    if (!photo) return;

    const filename = path.basename(photo);
    const filePath = path.join(uploadDir, filename);

    try {
        await fs.promises.unlink(filePath);
        console.log("[EQUIPMENT PHOTO DELETED]", filename);
    } catch (error) {
        if (error.code !== "ENOENT") {
            console.error("DELETE EQUIPMENT PHOTO ERROR:", error);
        }
    }
};

// =====================================================
// CLEANUP UPLOADED FILES
// =====================================================

const cleanupUploadedFiles = async (files = []) => {
    await Promise.all(
        files.map(file => deletePhoto(getPhotoPath(file)))
    );
};

// =====================================================
// EQUIPMENT CONTROLLER
// =====================================================

const EquipmentController = {

    // =================================================
    // GET ALL EQUIPMENTS
    // GET /api/equipments
    // =================================================

    index: async (req, res) => {
        try {
            const equipments = await Equipment.findAll({
                order: [["id", "DESC"]]
            });

            return res.status(200).json({
                success: true,
                count: equipments.length,
                data: equipments
            });

        } catch (error) {
            console.error("GET EQUIPMENTS ERROR:", error);

            return res.status(500).json({
                success: false,
                message: "خطا در دریافت تجهیزات",
                error: error.message
            });
        }
    },

    // =================================================
    // GET EQUIPMENTS BY GROUP
    // GET /api/equipments/group/:group_uuid
    // =================================================

    getByGroup: async (req, res) => {
        try {
            const { group_uuid } = req.params;

            if (!group_uuid) {
                return res.status(400).json({
                    success: false,
                    message: "شناسه گروه الزامی است."
                });
            }

            const equipments = await Equipment.findAll({
                where: { group_uuid },
                order: [["id", "DESC"]]
            });

            return res.status(200).json({
                success: true,
                group_uuid,
                count: equipments.length,
                data: equipments
            });

        } catch (error) {
            console.error("GET GROUP EQUIPMENTS ERROR:", error);

            return res.status(500).json({
                success: false,
                message: "خطا در دریافت تجهیزات گروه",
                error: error.message
            });
        }
    },

    // =================================================
    // CREATE GROUP EQUIPMENTS
    // POST /api/equipments
    // =================================================

    store: async (req, res) => {

        const uploadedFiles = req.files || [];

        try {
            console.log("========== STORE EQUIPMENTS ==========");

            const group_uuid = req.body.group_uuid;

            if (!group_uuid) {
                throw new Error("شناسه گروه الزامی است.");
            }

            // دریافت اطلاعات تجهیزات
            let items = req.body.equipments;

            if (typeof items === "string") {
                try {
                    items = JSON.parse(items);
                } catch {
                    throw new Error("ساختار اطلاعات تجهیزات معتبر نیست.");
                }
            }

            if (!Array.isArray(items) || items.length === 0) {
                throw new Error("حداقل یک تجهیز باید ارسال شود.");
            }

            if (uploadedFiles.length > items.length) {
                throw new Error("تعداد تصاویر از تعداد تجهیزات بیشتر است.");
            }

            const usedPhotoIndexes = new Set();

            // ساخت رکوردهای تجهیزات
            const records = items.map((item, index) => {

                if (!item || typeof item !== "object") {
                    throw new Error(
                        `اطلاعات تجهیز شماره ${index + 1} معتبر نیست.`
                    );
                }

                const title = String(
                    item.title || item.name || ""
                ).trim();

                const quantity = Number(item.quantity);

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

                let photo = null;

                if (
                    item.photoIndex !== null &&
                    item.photoIndex !== undefined
                ) {
                    const photoIndex = Number(item.photoIndex);

                    if (
                        !Number.isInteger(photoIndex) ||
                        photoIndex < 0 ||
                        photoIndex >= uploadedFiles.length
                    ) {
                        throw new Error(
                            `شماره تصویر تجهیز ${index + 1} معتبر نیست.`
                        );
                    }

                    if (usedPhotoIndexes.has(photoIndex)) {
                        throw new Error(
                            `تصویر شماره ${photoIndex + 1} تکراری است.`
                        );
                    }

                    usedPhotoIndexes.add(photoIndex);

                    const photoFile = uploadedFiles[photoIndex];

                    photo = getPhotoPath(photoFile);
                }

                return {
                    group_uuid,
                    title,
                    quantity,
                    description: item.description || null,
                    applicant_id: item.applicant_id || null,
                    person_id: item.person_id || null,
                    photo
                };
            });

            // بررسی تصاویر بدون رکورد مرتبط
            if (usedPhotoIndexes.size !== uploadedFiles.length) {
                throw new Error(
                    "بعضی از تصاویر به هیچ تجهیزی اختصاص داده نشده‌اند."
                );
            }

            console.log("GROUP UUID:", group_uuid);
            console.log("EQUIPMENT RECORDS:", records);
            console.log("UPLOADED FILES:", uploadedFiles.length);

            // ثبت گروهی در دیتابیس
            const created = await Equipment.bulkCreate(records);

            console.log(
                "[EQUIPMENTS CREATED]",
                created.length
            );

            return res.status(201).json({
                success: true,
                message: "تجهیزات و تصاویر با موفقیت ثبت شدند.",
                count: created.length,
                data: created
            });

        } catch (error) {

            // پاک کردن تمام تصاویر در صورت شکست ثبت
            await cleanupUploadedFiles(uploadedFiles);

            console.error("CREATE EQUIPMENTS ERROR:", error);

            return res.status(400).json({
                success: false,
                message: error.message || "خطا در ثبت تجهیزات"
            });
        }
    },

    // =================================================
    // UPDATE EQUIPMENT
    // PUT /api/equipments/:id
    // =================================================

    update: async (req, res) => {

        let newPhoto = null;

        try {
            const equipment = await Equipment.findByPk(req.params.id);

            if (!equipment) {
                return res.status(404).json({
                    success: false,
                    message: "تجهیز موردنظر پیدا نشد."
                });
            }

            // ذخیره مسیر تصویر قبلی قبل از تغییر
            const oldPhoto = equipment.photo;

            const updateData = {};

            if (req.body.title !== undefined) {

                const title = String(req.body.title).trim();

                if (!title) {
                    throw new Error("عنوان تجهیز الزامی است.");
                }

                updateData.title = title;
            }

            if (req.body.quantity !== undefined) {

                const quantity = Number(req.body.quantity);

                if (
                    !Number.isInteger(quantity) ||
                    quantity < 1
                ) {
                    throw new Error("تعداد تجهیز معتبر نیست.");
                }

                updateData.quantity = quantity;
            }

            if (req.body.description !== undefined) {
                updateData.description = req.body.description || null;
            }

            // دریافت تصویر جدید
            if (req.file) {
                newPhoto = getPhotoPath(req.file);
                updateData.photo = newPhoto;
            }

            // به‌روزرسانی رکورد
            await equipment.update(updateData);

            // حذف تصویر قبلی فقط پس از موفقیت به‌روزرسانی
            if (newPhoto && oldPhoto && oldPhoto !== newPhoto) {
                await deletePhoto(oldPhoto);
            }

            console.log("[EQUIPMENT UPDATED]", equipment.id);

            return res.status(200).json({
                success: true,
                message: "تجهیز با موفقیت ویرایش شد.",
                data: equipment
            });

        } catch (error) {

            // در صورت شکست، تصویر جدید حذف شود
            if (req.file) {
                await cleanupUploadedFiles([req.file]);
            }

            console.error("UPDATE EQUIPMENT ERROR:", error);

            return res.status(400).json({
                success: false,
                message: error.message || "خطا در ویرایش تجهیز"
            });
        }
    },

    // =================================================
    // DELETE EQUIPMENT
    // DELETE /api/equipments/:id
    // =================================================

    destroy: async (req, res) => {
        try {
            const equipment = await Equipment.findByPk(req.params.id);

            if (!equipment) {
                return res.status(404).json({
                    success: false,
                    message: "تجهیز موردنظر پیدا نشد."
                });
            }

            // ذخیره تصویر قبل از حذف رکورد
            const oldPhoto = equipment.photo;

            // ابتدا حذف از دیتابیس
            await equipment.destroy();

            // سپس حذف تصویر از سرور
            if (oldPhoto) {
                await deletePhoto(oldPhoto);
            }

            console.log("[EQUIPMENT DELETED]", req.params.id);

            return res.status(200).json({
                success: true,
                message: "تجهیز و تصویر آن با موفقیت حذف شدند."
            });

        } catch (error) {
            console.error("DELETE EQUIPMENT ERROR:", error);

            return res.status(500).json({
                success: false,
                message: "خطا در حذف تجهیز",
                error: error.message
            });
        }
    }
};

module.exports = EquipmentController;
