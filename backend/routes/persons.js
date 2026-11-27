// const express = require("express");
// const router = express.Router();

// const multer = require("multer");

// const upload = multer({
//     storage: multer.memoryStorage()
// });

// const PersonController = require("../controllers/PersonController");

// // دریافت همه پرسنل
// router.get(
//     "/",
//     PersonController.index
// );

// // دریافت یک پرسنل بر اساس شناسه
// router.get(
//     "/:id",
//     PersonController.show
// );

// // ثبت پرسنل جدید
// router.post(
//     "/",
//     upload.any(),
//     PersonController.store
// );

// // ویرایش اطلاعات پرسنل
// router.put(
//     "/:id",
//     upload.any(),
//     PersonController.update
// );



// // حذف پرسنل
// router.delete(
//     "/:id",
//     PersonController.destroy
// );

// module.exports = router;


const express = require("express");
const router = express.Router();

const upload = require("../middlewares/upload");
const PersonController = require("../controllers/PersonController");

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