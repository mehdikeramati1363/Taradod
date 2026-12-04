
const { Permission } = require("../models");

exports.login = async (req, res) => {
    const start = Date.now();

    try {
        console.log("LOGIN START");

        const { username, password } = req.body;

        // اعتبارسنجی ورودی
        if (
            typeof username !== "string" ||
            typeof password !== "string" ||
            !username.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "نام کاربری و رمز عبور الزامی است."
            });
        }

        // اجرای Query با مدیریت خودکار Pool
        const queryStart = Date.now();

        const user = await Permission.findOne({
            where: {
                username: username.trim(),
                password: password,
                is_active: true
            },
            attributes: ["id", "username", "role"]
        });

        console.log(
            "DATABASE QUERY TIME:",
            Date.now() - queryStart,
            "ms"
        );

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "نام کاربری یا رمز عبور اشتباه است."
            });
        }

        return res.status(200).json({
            success: true,
            message: "ورود موفقیت آمیز",
            token: "123456789",
            user: {
                id: user.id,
                username: user.username,
                role: user.role
            }
        });

    } catch (error) {
        console.error("LOGIN ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "خطا در ورود"
        });

    } finally {
        console.log(
            "TOTAL LOGIN TIME:",
            Date.now() - start,
            "ms"
        );
    }
};
