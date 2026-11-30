
"use strict";

const express = require("express");
const router = express.Router();
const EquipmentController = require("../controllers/EquipmentController");
const upload = require("../middlewares/equipmentUpload");
// دریافت تجهیزات
router.get("/", EquipmentController.index);

// دریافت تجهیزات یک گروه
router.get("/group/:group_uuid", EquipmentController.getByGroup);

// ثبت گروهی تجهیزات همراه تصاویر
router.post(
    "/",
    upload.array("photos", 20),
    EquipmentController.store
);

// ویرایش تجهیز همراه تصویر جدید
router.put(
    "/:id",
    upload.single("photo"),
    EquipmentController.update
);

// حذف تجهیز
router.delete("/:id", EquipmentController.destroy);

module.exports = router;
