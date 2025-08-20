const express = require("express");
const router = express();
const LoginAdmin  = require("../controllers/admin.conrollers");
const adminController = require("../controllers/admin.conrollers");

const Upload=require("../middlewares/fileUpload");


router.post("/login-admin", LoginAdmin.loginAdmin);
router.get("/logout-admin", adminController.logoutAdmin);


module.exports = router;