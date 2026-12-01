
'use strict';

const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { randomUUID } = require("crypto");

// ======================================
// مسیر پوشه‌های ذخیره فایل‌ها
// ======================================

const uploadRoot = path.join(process.cwd(), "uploads");

const personnelDir = path.join(uploadRoot, "personnel");
const vehicleDir = path.join(uploadRoot, "vehicles");

// ایجاد خودکار پوشه‌ها
fs.mkdirSync(personnelDir, { recursive: true });
fs.mkdirSync(vehicleDir, { recursive: true });

// ======================================
// شناسایی فیلدهای مجاز
// ======================================

const isPersonnelFile = (fieldname) => {
    // مدارک همه اعضای گروه:
    // persons[0][personal_photo]
    // persons[0][national_front]
    // persons[1][birth_page1]
    const match = fieldname.match(
        /^persons\[(\d+)\]\[([a-z_]+)\]$/
    );

    if (!match) return false;

    const allowedFields = [
        "personal_photo",
        "national_front",
        "national_back",
        "birth_page1",
        "birth_page2",
        "birth_description",
        "passport",
        "driving_license"
    ];

    return allowedFields.includes(match[2]);
};

const isVehiclePhoto = (fieldname) => {
    return /^vehicles\[\d+\]\[photo\]$/.test(fieldname);
};

// ======================================
// تنظیم محل ذخیره فایل‌ها
// ======================================

const storage = multer.diskStorage({

    destination: (req, file, cb) => {

        if (isPersonnelFile(file.fieldname)) {
            return cb(null, personnelDir);
        }

        if (
            file.fieldname === "personal_photo" ||
            file.fieldname === "photo"
        ) {
            return cb(null, personnelDir);
        }

        if (isVehiclePhoto(file.fieldname)) {
            return cb(null, vehicleDir);
        }

        return cb(
            new Error(`فیلد فایل نامعتبر است: ${file.fieldname}`)
        );
    },

    filename: (req, file, cb) => {

        const ext = path.extname(file.originalname).toLowerCase();

        cb(null, `${randomUUID()}${ext}`);
    }
});

// ======================================
// بررسی نوع فایل
// ======================================

const fileFilter = (req, file, cb) => {

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "application/pdf"
    ];

    if (allowedTypes.includes(file.mimetype)) {
        return cb(null, true);
    }

    return cb(
        new Error("فرمت فایل مجاز نیست. فقط JPG، PNG، WEBP و PDF قابل قبول هستند.")
    );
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
