const express = require("express");
const router = express.Router();

const authController = require("../controllers/AuthController");

console.log("✅ auth.js loaded");

// Login
router.post("/login", authController.login);

module.exports = router;



 

