
// const multer = require("multer");
// const path = require("path");
// const fs = require("fs");
// const { randomUUID } = require("crypto");

// const uploadDir = path.join(
//     process.cwd(),
//     "uploads",
//     "personnel"
// );

// fs.mkdirSync(uploadDir, { recursive: true });

// const storage = multer.diskStorage({
//     destination: (req, file, cb) => {
//         cb(null, uploadDir);
//     },

//     filename: (req, file, cb) => {
//         const ext = path.extname(file.originalname).toLowerCase();
//         cb(null, randomUUID() + ext);
//     }
// });

// const upload = multer({
//     storage,
//     limits: {
//         fileSize: 10 * 1024 * 1024,
//         files: 21
//     }
// });

// module.exports = upload;

const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { randomUUID } = require("crypto");

// ======================================
// مسیر پوشه‌های ذخیره تصاویر
// ======================================

const personnelDir = path.join(
    process.cwd(),
    "uploads",
    "personnel"
);

const vehicleDir = path.join(
    process.cwd(),
    "uploads",
    "vehicles"
);

// ایجاد خودکار پوشه‌ها
fs.mkdirSync(personnelDir, { recursive: true });
fs.mkdirSync(vehicleDir, { recursive: true });

// ======================================
// تنظیم محل ذخیره فایل‌ها
// ======================================

const storage = multer.diskStorage({

    destination: (req, file, cb) => {

        // تصویر خودرو: vehicles[0][photo]
        const isVehiclePhoto =
            /^vehicles\[\d+\]\[photo\]$/.test(file.fieldname);

        // تصویر پرسنل: persons[0][personal_photo]
        const isPersonnelPhoto =
            /^persons\[\d+\]\[personal_photo\]$/.test(file.fieldname);

        if (isVehiclePhoto) {
            return cb(null, vehicleDir);
        }

        if (
            isPersonnelPhoto ||
            file.fieldname === "personal_photo"
        ) {
            return cb(null, personnelDir);
        }

        return cb(
            new Error(`فیلد فایل نامعتبر است: ${file.fieldname}`)
        );
    },

    filename: (req, file, cb) => {

        const ext = path.extname(file.originalname).toLowerCase();

        cb(null, randomUUID() + ext);
    }
});

// ======================================
// بررسی نوع فایل
// ======================================

const fileFilter = (req, file, cb) => {

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (allowedTypes.includes(file.mimetype)) {
        return cb(null, true);
    }

    cb(new Error("فرمت تصویر مجاز نیست."));
};

// ======================================
// تنظیمات Multer
// ======================================

const upload = multer({

    storage,

    fileFilter,

    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 50
    }
});

module.exports = upload;
