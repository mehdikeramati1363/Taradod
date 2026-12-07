const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "توکن ارسال نشده است."
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        console.log("DECODED JWT:", decoded);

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