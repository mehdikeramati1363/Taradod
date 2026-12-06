
"use strict";

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const sequelize = require("./config/database");

const app = express();

// ==================================================
// 1. SERVER CONFIGURATION
// ==================================================

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";

const SERVER_DIR = __dirname;
const UPLOAD_DIR = path.join(SERVER_DIR, "uploads");

// ==================================================
// 2. ENVIRONMENT CHECK
// ==================================================

console.log("JWT SECRET CONFIGURED:", Boolean(process.env.JWT_SECRET));

console.log("\n========================================");
console.log("AIRPORT ACCESS CONTROL SYSTEM");
console.log("SERVER DIRECTORY:", SERVER_DIR);
console.log("UPLOAD DIRECTORY:", UPLOAD_DIR);
console.log("PORT:", PORT);
console.log("HOST:", HOST);
console.log("========================================\n");

// ==================================================
// 3. CREATE UPLOAD DIRECTORIES
// ==================================================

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

        console.log("[UPLOAD] DIRECTORY CREATED:", directory);
    }
}

// ==================================================
// 4. GLOBAL MIDDLEWARE
// ==================================================

// CORS
app.use(cors());

// Request Logger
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

// JSON Parser
app.use(express.json({
    limit: "20mb"
}));

// URL Encoded Parser
app.use(express.urlencoded({
    extended: true,
    limit: "20mb"
}));

// Static Files
app.use(
    "/uploads",
    express.static(UPLOAD_DIR)
);

// ==================================================
// 5. LOAD ROUTERS
// ==================================================

const groupRoutes = require("./routes/groupRoutes");
const personRoutes = require("./routes/persons");
const applicantRoutes = require("./routes/applicant");
const vehicleRoutes = require("./routes/vehicle");
const equipmentRoutes = require("./routes/equipmentRoutes");
const permissionRoutes = require("./routes/permission");
const authRoutes = require("./routes/auth");

const workLocationRoutes = require("./routes/workLocationRoutes");
const relatedDepartmentRoutes = require("./routes/relatedDepartmentRoutes");

// ==================================================
// 6. ROUTER VALIDATION
// ==================================================

function validateRouter(name, router) {
    if (!router || !Array.isArray(router.stack)) {
        throw new Error(
            `${name} Router is invalid or not exported correctly.`
        );
    }

    console.log(`[ROUTER LOADED] ${name}`);
}

validateRouter("AUTH", authRoutes);
validateRouter("GROUP", groupRoutes);
validateRouter("PERSON", personRoutes);
validateRouter("APPLICANT", applicantRoutes);
validateRouter("VEHICLE", vehicleRoutes);
validateRouter("EQUIPMENT", equipmentRoutes);
validateRouter("PERMISSION", permissionRoutes);
validateRouter("WORK LOCATION", workLocationRoutes);
validateRouter("RELATED DEPARTMENT", relatedDepartmentRoutes);

// ==================================================
// 7. ROUTE DEBUG FUNCTION
// ==================================================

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

    console.log(`TOTAL ${name} ROUTES:`, routes.length);

    return routes;
}

// ==================================================
// 8. MOUNT API ROUTES
// ==================================================

// AUTH
app.use("/api/auth", authRoutes);

// GROUPS
app.use("/api/groups", groupRoutes);

// PERSONS
app.use("/api/persons", personRoutes);

// APPLICANTS
app.use("/api/applicants", applicantRoutes);

// VEHICLES
app.use("/api/vehicles", vehicleRoutes);

// EQUIPMENTS
app.use("/api/equipments", equipmentRoutes);

// PERMISSIONS
app.use("/api/permissions", permissionRoutes);

// WORK LOCATIONS
app.use("/api/work-locations", workLocationRoutes);

// RELATED DEPARTMENTS
app.use("/api/related-departments", relatedDepartmentRoutes);

// ==================================================
// 9. PRINT ROUTES
// ==================================================

printRoutes("AUTH", authRoutes);
printRoutes("GROUP", groupRoutes);
printRoutes("PERSON", personRoutes);
printRoutes("APPLICANT", applicantRoutes);
printRoutes("VEHICLE", vehicleRoutes);
printRoutes("EQUIPMENT", equipmentRoutes);
printRoutes("PERMISSION", permissionRoutes);
printRoutes("WORK LOCATION", workLocationRoutes);
printRoutes("RELATED DEPARTMENT", relatedDepartmentRoutes);

// ==================================================
// 10. HEALTH CHECK
// ==================================================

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

// ==================================================
// 11. AUTH TEST
// ==================================================

app.get("/api/auth-test", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Authentication API is reachable",
        registerEndpoint: "POST /api/auth/register",
        loginEndpoint: "POST /api/auth/login"
    });
});

// ==================================================
// 12. EQUIPMENT DEBUG
// ==================================================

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

// ==================================================
// 13. 404 HANDLER
// ==================================================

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

// ==================================================
// 14. GLOBAL ERROR HANDLER
// ==================================================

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

// ==================================================
// 15. START SERVER
// ==================================================

async function startServer() {
    try {
        // Database Connection
        await sequelize.authenticate();

        console.log("[DATABASE] MySQL Connected Successfully");

        // Start HTTP Server
        const server = app.listen(PORT, HOST, () => {
            console.log("\n========================================");
            console.log("SERVER STARTED SUCCESSFULLY");
            console.log("ACTIVE SERVER FILE:", __filename);
            console.log(`HOST: ${HOST}`);
            console.log(`PORT: ${PORT}`);
            console.log(`BASE URL: http://localhost:${PORT}`);
            console.log(`TEST API: http://localhost:${PORT}/testapi`);
            console.log(`AUTH TEST: http://localhost:${PORT}/api/auth-test`);
            console.log(`REGISTER: POST http://localhost:${PORT}/api/auth/register`);
            console.log(`LOGIN: POST http://localhost:${PORT}/api/auth/login`);
            console.log("========================================\n");
        });

        server.on("error", (error) => {
            console.error("[HTTP SERVER ERROR]", error);

            if (error.code === "EADDRINUSE") {
                console.error(`PORT ${PORT} IS ALREADY IN USE`);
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

// ==================================================
// 16. RUN APPLICATION
// ==================================================

startServer();

// ==================================================
// 17. EXPORT APP
// ==================================================

module.exports = app;
