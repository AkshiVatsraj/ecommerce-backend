const { DataTypes } = require("sequelize");
const sequelize = require('../config/eCommercedb')

const Products = sequelize.define("Products",{
    id:{
        //type: DataTypes.INTEGER,
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        //autoIncrement: true
    },
    category_id: {
        //type: DataTypes.INTEGER,
        type: DataTypes.UUID,
        references: {
        model: 'categories',
        key: 'id'
    },
        allowNull: false
    },
    name:{
        type: DataTypes.STRING(50)
    },
    description:{
        type: DataTypes.TEXT
    },
    price:{
        type: DataTypes.DECIMAL(10,2)
    },
    image:{
        type: DataTypes.STRING
    }
},
{
  tableName: 'products',
  timestamps: false
})

module.exports = Products;