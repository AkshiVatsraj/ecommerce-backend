const { DataTypes } = require("sequelize");
const sequelize = require('../config/eCommercedb')

const Cart = sequelize.define("Cart",{
    id:{
        // type: DataTypes.INTEGER,
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        //autoIncrement: true
    },
    user_id: {
        // type: DataTypes.INTEGER,
        type: DataTypes.UUID,
        references: {
        model: 'users',
        key: 'id'
    },
        allowNull: false
    },
    product_id: {
        // type: DataTypes.INTEGER,
        type: DataTypes.UUID,
        references: {
        model: 'products',
        key: 'id'
    },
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