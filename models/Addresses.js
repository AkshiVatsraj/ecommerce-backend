const { DataTypes } = require("sequelize");
const sequelize = require('../config/eCommercedb')

const Addresses = sequelize.define("Addresses",{
    id:{
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    address:{
        type: DataTypes.TEXT
    },
    city:{
        type: DataTypes.STRING(100)
    },
    pincode:{
        type: DataTypes.STRING(10)
    }
},
{
  tableName: 'Addresses',
  timestamps: false
})

module.exports = Addresses;