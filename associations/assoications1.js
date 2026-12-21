const User = require("../models/UserModel")
const Attendance = require("../models/AttendanceModel")

User.hasMany(Attendance,{
    foreignKey: "user_Id",
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE'
});

Attendance.belongsTo(User,{
    foreignKey: "user_Id",
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE'
});

module.exports = {User, Attendance};