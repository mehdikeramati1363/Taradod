// routes/workLocationRoutes.js

const express = require("express");
const router = express.Router();
const { WorkLocation } = require("../models");

router.get("/", async (req, res) => {
    try {
        const data = await WorkLocation.findAll({
            where: { is_active: true },
            order: [["id", "ASC"]]
        });

        res.json({
            success: true,
            data
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "خطا در دریافت محل‌های کار"
        });
    }
});

module.exports = router;