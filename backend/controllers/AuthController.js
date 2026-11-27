const { Permission } = require("../models");

exports.login = async (req, res) => {

    try {

        const { username, password } = req.body;

        const user = await Permission.findOne({
            where: {
                username,
                password,
                is_active: true
            }
        });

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

    } catch (err) {

        console.error(err);

        return res.status(500).json({
            success: false,
            message: err.message
        });

    }

};