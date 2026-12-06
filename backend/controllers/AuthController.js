
"use strict";

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User } = require("../models");

// ==================================================
// JWT TOKEN
// ==================================================

function generateToken(user) {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured.");
    }

    return jwt.sign(
        {
            id: user.id,
            username: user.username,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d"
        }
    );
}

// ==================================================
// REGISTER
// ==================================================

exports.register = async (req, res) => {
    try {
        const {
            firstname,
            lastname,
            username,
            password,
            confirm_password
        } = req.body;

        // Validate required fields
        if (
            !firstname?.trim() ||
            !lastname?.trim() ||
            !username?.trim() ||
            !password ||
            !confirm_password
        ) {
            return res.status(400).json({
                success: false,
                message: "تمام فیلدهای ضروری را وارد کنید."
            });
        }

        // Password validation
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "رمز عبور باید حداقل ۸ کاراکتر باشد."
            });
        }

        if (password !== confirm_password) {
            return res.status(400).json({
                success: false,
                message: "رمز عبور و تکرار آن یکسان نیستند."
            });
        }

        const cleanUsername = username.trim();

        // Check duplicate username
        const existingUser = await User.findOne({
            where: {
                username: cleanUsername
            }
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "این نام کاربری قبلاً ثبت شده است."
            });
        }

        // Hash password using bcrypt
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create user in Users table
        const user = await User.create({
            fullname: `${firstname.trim()} ${lastname.trim()}`,
            username: cleanUsername,
            password: hashedPassword,
            role: "user",
            status: true
        });

        // Generate JWT
        const token = generateToken(user);

        return res.status(201).json({
            success: true,
            message: "ثبت‌نام با موفقیت انجام شد.",
            token,
            user: {
                id: user.id,
                fullname: user.fullname,
                username: user.username,
                role: user.role
            }
        });

    } catch (error) {
        console.error("REGISTER ERROR:", error);

        // Handle duplicate username at database level
        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({
                success: false,
                message: "این نام کاربری قبلاً ثبت شده است."
            });
        }

        return res.status(500).json({
            success: false,
            message: "خطا در ثبت‌نام کاربر."
        });
    }
};

// ==================================================
// LOGIN
// ==================================================

exports.login = async (req, res) => {
    try {
        const {
            username,
            password
        } = req.body;

        if (!username?.trim() || !password) {
            return res.status(400).json({
                success: false,
                message: "نام کاربری و رمز عبور را وارد کنید."
            });
        }

        // Find user in Users table
        const user = await User.findOne({
            where: {
                username: username.trim()
            }
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "نام کاربری یا رمز عبور اشتباه است."
            });
        }

        // Check account status
        if (!user.status) {
            return res.status(403).json({
                success: false,
                message: "حساب کاربری غیرفعال است."
            });
        }

        // Compare password with bcrypt hash
        const passwordValid = await bcrypt.compare(
            password,
            user.password || ""
        );

        if (!passwordValid) {
            return res.status(401).json({
                success: false,
                message: "نام کاربری یا رمز عبور اشتباه است."
            });
        }

        // Update last login
        await user.update({
            last_login: new Date()
        });

        // Generate JWT
        const token = generateToken(user);

        return res.status(200).json({
            success: true,
            message: "ورود موفقیت‌آمیز بود.",
            token,
            user: {
                id: user.id,
                fullname: user.fullname,
                username: user.username,
                role: user.role
            }
        });

    } catch (error) {
        console.error("LOGIN ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "خطا در ورود به سامانه."
        });
    }
};
