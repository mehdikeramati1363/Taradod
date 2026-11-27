
"use strict";

const express = require("express");
const router = express.Router();

const GroupController = require("../controllers/GroupController");

// جست‌وجوی گروه
router.get("/search", GroupController.search);

module.exports = router;
