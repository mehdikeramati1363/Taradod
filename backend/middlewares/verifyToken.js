
const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    console.log("AUTHORIZATION HEADER:", authHeader);

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "توکن ارسال نشده است."
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is not configured");

            return res.status(500).json({
                success: false,
                message: "تنظیمات احراز هویت سرور ناقص است."
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        console.log("DECODED JWT:", decoded);
        console.log("USER ROLE:", decoded.role);

        if (!decoded.id) {
            return res.status(401).json({
                success: false,
                message: "شناسه کاربر در توکن وجود ندارد."
            });
        }

        req.user = decoded;

        console.log("AUTHENTICATED USER ID:", req.user.id);

        next();

    } catch (error) {
        console.error("JWT ERROR:", error.message);

        return res.status(401).json({
            success: false,
            message: "توکن نامعتبر یا منقضی شده است."
        });
    }
};

module.exports = verifyToken;
