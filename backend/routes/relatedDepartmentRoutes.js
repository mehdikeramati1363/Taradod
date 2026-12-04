// routes/relatedDepartmentRoutes.js

const express = require("express");
const router = express.Router();
const { RelatedDepartment } = require("../models");

router.get("/", async (req, res) => {
    try {
        const data = await RelatedDepartment.findAll({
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
            message: "خطا در دریافت اداره‌ها"
        });
    }
});

module.exports = router;