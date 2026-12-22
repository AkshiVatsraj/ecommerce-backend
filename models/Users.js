const { DataTypes } = require("sequelize");
const sequelize = require('../config/eCommercedb')

const Users = sequelize.define("users", {
    id: {
        // type: DataTypes.INTEGER,
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        //autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(100)
    },
    email: {
        type: DataTypes.STRING(100),
        unique: true
    },
    password: {
        type: DataTypes.STRING
    }
},
    {
        tableName: 'users',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: false,
    })

module.exports = Users;
