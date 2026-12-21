const { DataTypes } = require("sequelize");
const sequelize = require('../config/eCommercedb')

const Cart = sequelize.define("Cart",{
    id:{
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    product_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    quantity:{
        type: DataTypes.INTEGER
    },
    isActive:{
        type: DataTypes.BOOLEAN
    }
},
{
  tableName: 'cart',
  timestamps: false
})

module.exports = Cart;