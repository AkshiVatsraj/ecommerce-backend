const {DataTypes} = require("sequelize");
const sequelize = require("../config/database")

const Attendance = sequelize.define("Attendance",{
    id:{
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    date:{
        type: DataTypes.DATEONLY,
    },
    in_time:{
        type: DataTypes.STRING,
    },
    out_time:{
        type: DataTypes.STRING,
    }
},
{
    tableName: 'Attendance'
})

module.exports = Attendance;