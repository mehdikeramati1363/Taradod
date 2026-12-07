
const express = require("express");
const router = express.Router();

const upload = require("../middlewares/upload");
const verifyToken = require("../middlewares/verifyToken");
const PersonController = require("../controllers/PersonController");

// احراز هویت تمام مسیرهای پرسنل
router.use(verifyToken);

// جست‌وجوی پرسنل
router.get("/search", PersonController.search);

// دریافت همه پرسنل
router.get("/", PersonController.index);

// دریافت یک پرسنل
router.get("/:id", PersonController.show);

// ثبت پرسنل جدید
router.post(
    "/",
    upload.any(),
    PersonController.store
);

// ویرایش اطلاعات پرسنل
router.put(
    "/:id",
    upload.any(),
    PersonController.update
);

// حذف پرسنل
router.delete("/:id", PersonController.destroy);

module.exports = router;
