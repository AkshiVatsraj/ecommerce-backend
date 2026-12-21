const { DataTypes } = require("sequelize");
const sequelize = require('../config/eCommercedb')

const Orders = sequelize.define("Orders",{
    id:{
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    address_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    products:{
        type: DataTypes.JSON
    },
    total_amount:{
        type: DataTypes.DECIMAL(10,2)
    },
    status:{
        type: DataTypes.STRING(30)
    },
    created_at:{
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    is_active:{
        type: DataTypes.BOOLEAN
    }
},
{
  tableName: 'Orders',
  timestamps: false
//   createdAt: 'created_at',
//   updatedAt: false,
})

module.exports = Orders;