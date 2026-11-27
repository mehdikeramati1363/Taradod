const express = require("express");

const router = express.Router();

const PermissionController = require("../controllers/PermissionController");

router.get("/",PermissionController.index);

router.get("/:id",PermissionController.show);

router.post("/",PermissionController.store);

router.put("/:id",PermissionController.update);

router.delete("/:id",PermissionController.destroy);

module.exports = router;