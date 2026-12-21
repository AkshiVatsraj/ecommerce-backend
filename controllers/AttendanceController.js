const attendance = require("../models/AttendanceModel");
const user = require("../models/UserModel")
const Sequelize = require("sequelize");

const createAttendance = async (req, res) => {
    try {
        const { date, in_time, out_time, user_Id } = req.body;
        if (!date || typeof date !== 'string') {
            return res.status(400).send({
                message: 'Date is required and must be a string'
            });
        }

        // if (!out_time || typeof out_time !== 'string' || out_time.trim() === '') {
        //     return res.status(400).send({ message: 'outTime is required' });
        // }

        const getUser = await user.findByPk(user_Id);
        if (!getUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        const result = await attendance.create({ date, in_time, out_time, user_Id });
        return res.status(201).json({
            message: 'Attendance added successfully',
            attendanceId: result.id,
        });

    } catch (error) {
        console.error('Error adding attendance:', error);
        res.status(500).json({
            message: 'Failed to add attendance'
        });
    }
}

const getAttendance = async (req, res) => {
    try {
        // const users = await user.findAll();
        const attendances = await attendance.findAll();
        res.status(200).json({ data: attendances });
        //res.status(200).json(users);

    } catch (error) {
        console.error('Error displaying attendances:', error);
        res.status(500).json({
            message: error.message
        });
    }
}

const updateAttendance = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid attendance ID'
            });
        }

        const { date, in_time, out_time, user_Id } = req.body;

        const getattendance = await attendance.findByPk(id);
        if (!getattendance) {
            // Handle the "not found" case
            return res.status(404).json({ message: 'Attendance not found' });
        }

        let newUserId = 0
        if (!user_Id) {
            newUserId = getattendance.user_Id;
            //console.log('user id not found in update');
        }
        else {
            newUserId = user_Id;
        }
        //console.log('newUserId', newUserId);
        const getUser = await user.findByPk(newUserId);
        if (!getUser) {
            return res.status(404).json({ message: 'User id not found' });
        }

        const newDate = date ? date : getAttendance.date;
        const newinTime = in_time ? in_time : getAttendance.in_time;
        const newOutTime = out_time ? out_time : getAttendance.out_time;

        const result = await attendance.update({
            date: newDate, in_time: newinTime,
            out_time: newOutTime, user_Id: newUserId
        },
            { where: { id: id } }
        );

        return res.status(200).json({
            message: 'Attendance updated successfully'
        });
    } catch (error) {
        console.error('Error updating Attendance:', error);
        res.status(500).json({
            message: 'Failed to update Attendance'
        });
    }
}

const deleteAttendance = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid attendance ID'
            });
        }
        const getAttendance = await attendance.findByPk(id);
        if (!getAttendance) {
            // Handle the "not found" case
            return res.status(404).json({ message: 'Attendance not found' });
        }
        const result = await attendance.destroy(
            { where: { id: id } }
        );

        return res.status(200).json({
            message: 'Attendance deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting Attendance:', error);
        res.status(500).json({
            message: 'Failed to delete Attendance'
        });
    }
}

const getAttendanceByIdDate = async (req, res) => {
    try {
        const { user_Id, date } = req.query;

        const userWhere = {};
        if(user_Id){
            userWhere.id = user_Id;
        }

        const attendanceWhere = {};
        if(date){
            attendanceWhere.date = date;
        }
        //console.log(date);

        // const result = await user.findAll({
        //     attributes: ["name", ["Id", "user_Id"], "email",
        //         // [Sequelize.col("attendances.date"), "date"],
        //         // [Sequelize.col("attendances.in_time"), "in_time"],
        //         // [Sequelize.col("attendances.out_time"), "out_time"]
        //     ],
        //     where: userWhere,
        //     include: {
        //         model: attendance,
        //         //attributes: ["date", "in_time", "out_time"],
        //         attributes: [],
        //         where: attendanceWhere
        //     },
        //     //raw: true,
        //     // nest: false               
        // });

        const result = await attendance.findAll({
            attributes: [
                [Sequelize.col("User.name"), "name"],
                [Sequelize.col("User.Id"), "user_Id"],
                [Sequelize.col("User.email"), "email"],
                "date", "in_time", "out_time"
            ],
            where: attendanceWhere,
            include: {
                model: user,
                //attributes: ["date", "in_time", "out_time"],
                attributes: [],
                where: userWhere
            },
            //raw: true,
            // nest: false               
        });

        // res.status(200).json({ data: result });
        if (result.length === 0) {
                return res.status(404).json({
                    message: 'User details not found'
                });
            }
        res.status(200).json(result);
    } catch (error) {
        console.error('Error displaying data:', error);
        res.status(500).json({
            message: 'Failed to display details'
        });
    }

}

const getAllAttendance = async (req, res) => {
    try {
        const result = await attendance.findAll({
            attributes: [
                [Sequelize.col("User.name"), "name"],
                [Sequelize.col("User.id"), "user_Id"],
                [Sequelize.col("User.email"), "email"],
                "date", "in_time", "out_time",
            ],
             include: {
                model: user,
                attributes: [],
                //required: false
            },
            //raw: true,
        });
        res.status(200).json(result);
    } catch (error) {
        console.error('Error displaying all data:', error);
        res.status(500).json({
            message: 'Failed to display all details'
        });
    }
}

module.exports = {
    createAttendance, getAttendance, updateAttendance,
    deleteAttendance, getAttendanceByIdDate, getAllAttendance
}
