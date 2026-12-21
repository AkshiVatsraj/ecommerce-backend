const User = require("../models/Users")
const Category = require("../models/Categories")
const Product = require("../models/Products")
const Cart = require("../models/Cart")
const Address = require("../models/Addresses")
const Order = require("../models/Orders")

Category.hasMany(Product,{
    foreignKey: "category_id",
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE'
});

Product.belongsTo(Category,{
    foreignKey: "category_id",
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE'
});

User.hasMany(Cart,{
    foreignKey: "user_id",
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE'
});

Cart.belongsTo(User,{
    foreignKey: "user_id",
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE'
});

Product.hasMany(Cart,{
    foreignKey: "product_id",
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE'
});

Cart.belongsTo(Product,{
    foreignKey: "product_id",
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE'
});

//address
User.hasMany(Address,{
    foreignKey: "user_id",
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE'
});

Address.belongsTo(User,{
    foreignKey: "user_id",
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE'
});

//orders
User.hasMany(Order,{
    foreignKey: "user_id",
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE'
});

Order.belongsTo(User,{
    foreignKey: "user_id",
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE'
});

Address.hasMany(Order,{
    foreignKey: "address_id",
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE'
});

Order.belongsTo(Address,{
    foreignKey: "address_id",
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE'
});
module.exports = {User, Category, Product, Cart, Address, Order};