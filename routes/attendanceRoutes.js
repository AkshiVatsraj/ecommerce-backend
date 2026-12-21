const express = require("express");
const attendanceController = require("../controllers/AttendanceController.js")

const router = express.Router();

router.post("/attendance/addattendance", attendanceController.createAttendance);
router.get("/attendance/getattendance", attendanceController.getAttendance);
router.put("/attendance/updateattendance/:id", attendanceController.updateAttendance);
router.delete("/attendance/deleteattendance/:id", attendanceController.deleteAttendance);
// router.get("/users/getUserByID/:id", attendanceController.getUserById);

//filter
router.get("/attendance/getattendanceById", attendanceController.getAttendanceByIdDate);
router.get("/attendance/getAllattendance", attendanceController.getAllAttendance);
module.exports = router;
