const { DataTypes } = require("sequelize");
const sequelize = require('../config/eCommercedb')

const Categories = sequelize.define("Categories",{
    id:{
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name:{
        type: DataTypes.STRING(100)
    }
},
{
  tableName: 'Categories',
  timestamps: false
})

module.exports = Categories;