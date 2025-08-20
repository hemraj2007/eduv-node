const express = require("express");
const router = express();
const Front = require('../routes/frontend.routes')
const Admin = require('./adminrouters')

router.use("/admin", Admin)
router.use("/", Front)


module.exports = router;
