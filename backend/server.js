
"use strict";

/*
|--------------------------------------------------------------------------
| AIRPORT ACCESS CONTROL SYSTEM
|--------------------------------------------------------------------------
| Application : Airport Access Control System
| Backend     : Node.js + Express
| Database    : MySQL + Sequelize
| Version     : 1.0
|--------------------------------------------------------------------------
*/


/*
|--------------------------------------------------------------------------
| SECTION 1: IMPORT LIBRARIES
|--------------------------------------------------------------------------
|
| express : ایجاد سرور و مدیریت درخواست‌های HTTP
| cors    : اجازه ارتباط Frontend با Backend
| path    : مدیریت مسیر فایل‌ها و پوشه‌ها
| fs      : مدیریت فایل‌ها و پوشه‌های سیستم
|
*/

const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const sequelize = require("./config/database");


/*
|--------------------------------------------------------------------------
| SECTION 2: CREATE EXPRESS APPLICATION
|--------------------------------------------------------------------------
|
| app نمونه اصلی برنامه Express است.
|
| تمام Middlewareها و Routeها به این شیء متصل می‌شوند.
|
*/

const app = express();


/*
|--------------------------------------------------------------------------
| SECTION 3: SERVER CONFIGURATION
|--------------------------------------------------------------------------
*/

const PORT = Number(process.env.PORT) || 3000;

const HOST = process.env.HOST || "0.0.0.0";

const SERVER_DIR = __dirname;

const UPLOAD_DIR = path.join(SERVER_DIR, "uploads");


/*
|--------------------------------------------------------------------------
| SECTION 4: CREATE UPLOAD DIRECTORIES
|--------------------------------------------------------------------------
|
| پوشه‌های مورد نیاز برای ذخیره فایل‌ها ایجاد می‌شوند.
|
| personnel  : تصاویر و مدارک پرسنل
| vehicles   : تصاویر خودروها
| equipments : تصاویر تجهیزات
|
*/

const uploadDirectories = [
    UPLOAD_DIR,
    path.join(UPLOAD_DIR, "personnel"),
    path.join(UPLOAD_DIR, "vehicles"),
    path.join(UPLOAD_DIR, "equipments")
];

for (const directory of uploadDirectories) {

    if (!fs.existsSync(directory)) {

        fs.mkdirSync(directory, {
            recursive: true
        });

        console.log(
            "[UPLOAD] DIRECTORY CREATED:",
            directory
        );

    }

}


/*
|--------------------------------------------------------------------------
| SECTION 5: SERVER INFORMATION
|--------------------------------------------------------------------------
*/

console.log("\n========================================");

console.log("AIRPORT ACCESS CONTROL SYSTEM");

console.log("SERVER DIRECTORY:", SERVER_DIR);

console.log("UPLOAD DIRECTORY:", UPLOAD_DIR);

console.log("UPLOAD EXISTS:", fs.existsSync(UPLOAD_DIR));

console.log("PORT:", PORT);

console.log("HOST:", HOST);

console.log("========================================\n");


/*
|--------------------------------------------------------------------------
| SECTION 6: GLOBAL MIDDLEWARE
|--------------------------------------------------------------------------
|
| Middlewareها قبل از رسیدن درخواست به Route اجرا می‌شوند.
|
*/


// --------------------------------------
// 6-1. CORS
// --------------------------------------

// اجازه ارتباط Frontend با Backend

app.use(cors());


// --------------------------------------
// 6-2. REQUEST LOGGER
// --------------------------------------

// ثبت تمام درخواست‌های ورودی

app.use((req, res, next) => {

    const startTime = Date.now();

    console.log(
        `[REQUEST] ${new Date().toISOString()} | ${req.method} | ${req.originalUrl}`
    );

    res.on("finish", () => {

        console.log(
            `[RESPONSE] ${req.method} ${req.originalUrl} | STATUS: ${res.statusCode} | TIME: ${Date.now() - startTime}ms`
        );

    });

    next();

});


// --------------------------------------
// 6-3. JSON PARSER
// --------------------------------------

// پردازش اطلاعات JSON ارسالی از Frontend

app.use(express.json({
    limit: "20mb"
}));


// --------------------------------------
// 6-4. URL ENCODED PARSER
// --------------------------------------

// پردازش اطلاعات فرم‌های URL Encoded

app.use(express.urlencoded({
    extended: true,
    limit: "20mb"
}));


// --------------------------------------
// 6-5. STATIC FILES
// --------------------------------------

// دسترسی Frontend به تصاویر و فایل‌های آپلودشده

app.use(
    "/uploads",
    express.static(UPLOAD_DIR)
);


/*
|--------------------------------------------------------------------------
| SECTION 7: LOAD ROUTES
|--------------------------------------------------------------------------
|
| در این قسمت فایل‌های Route وارد برنامه می‌شوند.
|
| هر بخش سامانه Route مستقل دارد.
|
*/
app.use("/api/work-locations", require("./routes/workLocationRoutes"));
app.use("/api/related-departments", require("./routes/relatedDepartmentRoutes"));

// --------------------------------------
// 7-1. GROUP ROUTES
// --------------------------------------

const groupRoutes = require("./routes/groupRoutes");


// --------------------------------------
// 7-2. PERSON ROUTES
// --------------------------------------

const personRoutes = require("./routes/persons");


// --------------------------------------
// 7-3. APPLICANT ROUTES
// --------------------------------------

const applicantRoutes = require("./routes/applicant");


// --------------------------------------
// 7-4. VEHICLE ROUTES
// --------------------------------------

const vehicleRoutes = require("./routes/vehicle");


// --------------------------------------
// 7-5. EQUIPMENT ROUTES
// --------------------------------------

const equipmentRoutes = require("./routes/equipmentRoutes");


// --------------------------------------
// 7-6. PERMISSION ROUTES
// --------------------------------------

const permissionRoutes = require("./routes/permission");


// --------------------------------------
// 7-7. AUTH ROUTES
// --------------------------------------

const authRoutes = require("./routes/auth");


/*
|--------------------------------------------------------------------------
| SECTION 8: VALIDATE ROUTERS
|--------------------------------------------------------------------------
|
| بررسی می‌کنیم فایل‌های Route به درستی بارگذاری شده باشند.
|
*/

function validateRouter(name, router) {

    if (
        !router ||
        !Array.isArray(router.stack)
    ) {

        throw new Error(
            `${name} Router is invalid or not exported correctly.`
        );

    }

    console.log(
        `[ROUTER LOADED] ${name}`
    );

}


// بررسی تمام Routerها

validateRouter("GROUP", groupRoutes);

validateRouter("PERSON", personRoutes);

validateRouter("APPLICANT", applicantRoutes);

validateRouter("VEHICLE", vehicleRoutes);

validateRouter("EQUIPMENT", equipmentRoutes);

validateRouter("PERMISSION", permissionRoutes);

validateRouter("AUTH", authRoutes);


/*
|--------------------------------------------------------------------------
| SECTION 9: ROUTE DEBUG FUNCTION
|--------------------------------------------------------------------------
|
| مسیرهای تعریف‌شده در هر Router را نمایش می‌دهد.
|
*/

function printRoutes(name, router) {

    console.log(`\n========== ${name} ROUTES ==========`);

    const routes = router.stack

        .filter(layer => layer.route)

        .map(layer => ({

            path: layer.route.path,

            methods: Object.keys(layer.route.methods)
                .map(method => method.toUpperCase())

        }));

    console.table(routes);

    console.log(
        `TOTAL ${name} ROUTES:`,
        routes.length
    );

    return routes;

}


/*
|--------------------------------------------------------------------------
| SECTION 10: MOUNT API ROUTES
|--------------------------------------------------------------------------
|
| در این قسمت Routerها به آدرس اصلی API متصل می‌شوند.
|
| مثال:
|
| app.use("/api/equipments", equipmentRoutes)
|
| یعنی:
|
| router.post("/")
|
| معادل است با:
|
| POST /api/equipments
|
*/


// --------------------------------------
// 10-1. GROUP API
// --------------------------------------

app.use(
    "/api/groups",
    groupRoutes
);


// --------------------------------------
// 10-2. AUTH API
// --------------------------------------

app.use(
    "/api/auth",
    authRoutes
);


// --------------------------------------
// 10-3. PERSON API
// --------------------------------------

app.use(
    "/api/persons",
    personRoutes
);


// --------------------------------------
// 10-4. APPLICANT API
// --------------------------------------

app.use(
    "/api/applicants",
    applicantRoutes
);


// --------------------------------------
// 10-5. VEHICLE API
// --------------------------------------

app.use(
    "/api/vehicles",
    vehicleRoutes
);


// --------------------------------------
// 10-6. EQUIPMENT API
// --------------------------------------
console.log("========== EQUIPMENT ROUTER CHECK ==========");

console.log(
    "Equipment Router:",
    typeof equipmentRoutes
);

console.log(
    "Equipment Router Stack:",
    equipmentRoutes.stack?.map(route => ({
        path: route.route?.path,
        methods: route.route?.methods
    }))
);

console.log("============================================");
// تمام درخواست‌های /api/equipments به equipmentRoutes می‌روند.

app.use(
    "/api/equipments",
    equipmentRoutes
);
console.log("EQUIPMENT ROUTER MOUNTED");

console.log(
    equipmentRoutes.stack.map(route => ({
        path: route.route?.path,
        methods: route.route?.methods
    }))
);

// --------------------------------------
// 10-7. PERMISSION API
// --------------------------------------

app.use(
    "/api/permissions",
    permissionRoutes
);


/*
|--------------------------------------------------------------------------
| SECTION 11: PRINT ALL ROUTES
|--------------------------------------------------------------------------
*/

printRoutes("GROUP", groupRoutes);

printRoutes("PERSON", personRoutes);

printRoutes("APPLICANT", applicantRoutes);

printRoutes("VEHICLE", vehicleRoutes);

printRoutes("EQUIPMENT", equipmentRoutes);

printRoutes("PERMISSION", permissionRoutes);

printRoutes("AUTH", authRoutes);


/*
|--------------------------------------------------------------------------
| SECTION 12: HEALTH CHECK API
|--------------------------------------------------------------------------
|
| برای بررسی فعال بودن Backend
|
| GET /testapi
|
*/

app.get("/testapi", (req, res) => {

    return res.status(200).json({

        success: true,

        message: "Airport Access Control API is working",

        server: SERVER_DIR,

        uploadDirectory: UPLOAD_DIR,

        uploadExists: fs.existsSync(UPLOAD_DIR),

        timestamp: new Date().toISOString()

    });

});


/*
|--------------------------------------------------------------------------
| SECTION 13: EQUIPMENT DEBUG API
|--------------------------------------------------------------------------
|
| نمایش مسیرهای ثبت‌شده تجهیزات
|
| GET /api/equipments-debug
|
| این مسیر فقط برای عیب‌یابی است.
|
*/

app.get("/api/equipments-debug", (req, res) => {

    const routes = equipmentRoutes.stack

        .filter(layer => layer.route)

        .map(layer => ({

            path: layer.route.path,

            methods: Object.keys(layer.route.methods)

        }));

    return res.status(200).json({

        success: true,

        message: "Equipment router loaded successfully",

        mountedAt: "/api/equipments",

        routes

    });

});


/*
|--------------------------------------------------------------------------
| SECTION 14: 404 HANDLER
|--------------------------------------------------------------------------
|
| این Middleware باید بعد از تمام Routeها قرار بگیرد.
|
| اگر هیچ Routeای درخواست را پاسخ ندهد، این بخش اجرا می‌شود.
|
*/

app.use((req, res) => {

    console.error(
        "[404 NOT FOUND]",
        req.method,
        req.originalUrl
    );

    return res.status(404).json({

        success: false,

        message: "Route not found.",

        method: req.method,

        path: req.originalUrl

    });

});


/*
|--------------------------------------------------------------------------
| SECTION 15: GLOBAL ERROR HANDLER
|--------------------------------------------------------------------------
|
| مدیریت خطاهای عمومی Express
|
*/

app.use((err, req, res, next) => {

    console.error("\n========================================");

    console.error("[GLOBAL SERVER ERROR]");

    console.error("METHOD:", req.method);

    console.error("URL:", req.originalUrl);

    console.error("ERROR:", err);

    console.error("========================================\n");

    if (res.headersSent) {

        return next(err);

    }

    return res.status(err.status || 500).json({

        success: false,

        message: err.message || "Internal Server Error"

    });

});


/*
|--------------------------------------------------------------------------
| SECTION 16: START SERVER
|--------------------------------------------------------------------------
|
| ابتدا اتصال دیتابیس بررسی می‌شود.
| در صورت موفقیت، HTTP Server اجرا خواهد شد.
|
*/

async function startServer() {

    try {

        // ----------------------------------
        // 16-1. DATABASE CONNECTION
        // ----------------------------------

        await sequelize.authenticate();

        console.log(
            "[DATABASE] MySQL Connected Successfully"
        );


        // ----------------------------------
        // 16-2. START HTTP SERVER
        // ----------------------------------

        const server = app.listen(
            PORT,
            HOST,
            () => {

                console.log("\n========================================");

                console.log("SERVER STARTED SUCCESSFULLY");

                console.log("ACTIVE SERVER FILE:", __filename);

                console.log(`HOST: ${HOST}`);

                console.log(`PORT: ${PORT}`);

                console.log(`BASE URL: http://localhost:${PORT}`);

                console.log(`TEST API: http://localhost:${PORT}/testapi`);

                console.log(`GROUP API: http://localhost:${PORT}/api/groups`);

                console.log(`PERSON API: http://localhost:${PORT}/api/persons`);

                console.log(`VEHICLE API: http://localhost:${PORT}/api/vehicles`);

                console.log(`EQUIPMENT API: http://localhost:${PORT}/api/equipments`);

                console.log(`EQUIPMENT DEBUG: http://localhost:${PORT}/api/equipments-debug`);

                console.log("========================================\n");

            }
        );


        // ----------------------------------
        // 16-3. HTTP SERVER ERROR
        // ----------------------------------

        server.on("error", (error) => {

            console.error(
                "[HTTP SERVER ERROR]",
                error
            );

            if (error.code === "EADDRINUSE") {

                console.error(
                    `PORT ${PORT} IS ALREADY IN USE`
                );

            }

        });

        return server;

    } catch (error) {

        console.error("\n========================================");

        console.error("[SERVER STARTUP FAILED]");

        console.error(error);

        console.error("========================================\n");

        process.exit(1);

    }

}


/*
|--------------------------------------------------------------------------
| SECTION 17: RUN APPLICATION
|--------------------------------------------------------------------------
*/

startServer();


/*
|--------------------------------------------------------------------------
| SECTION 18: EXPORT EXPRESS APP
|--------------------------------------------------------------------------
*/

module.exports = app;
