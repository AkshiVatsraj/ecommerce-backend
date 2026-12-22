const cartModel = require('../models/Cart');
const Products = require('../models/Products');
const {Sequelize} = require('sequelize')
const { validate: uuidValidate } = require ('uuid');

const getCart = async (req, res) => {
    try {
        // const user_id = Number(req.params.id);
        const user_id = req.params.id;
        if (!uuidValidate(user_id)) {
            return res.status(400).json({
                message: 'Invalid user ID'
            });
        }

        const rows = await cartModel.findAll({
            attributes: [["id", "cart_id"], "product_id", "quantity",
            [Sequelize.col("category_id"), "category_id"],
            [Sequelize.col("name"), "name"],
            [Sequelize.col("description"), "description"],
            [Sequelize.col("price"), "price"],
            [Sequelize.col("image"), "image"]
        ],
            where: { user_id: user_id, isActive: 1 },
            include: {
                model: Products,
                //attributes: ["date", "in_time", "out_time"],
                attributes: [],
            }
        });
        if (rows.length === 0) {
            return res.status(404).json({
                message: "cart not found"
            });
        }
        else {
            res.status(200).json(rows);
        }
    } catch (error) {
        console.error('Error fetching cart:', error);
        res.status(500).json({
            message: 'Failed to fetch cart'
        });
    }
}

const addCart = async (req, res) => {
    try {
        const { user_id, product_id, quantity } = req.body;
        const result = await cartModel.create({
            user_id, product_id,
            quantity, isActive: 1
        });
        return res.status(201).json({
            message: "cart added successfully",
            cartId: result.id
        });
    } catch (error) {
        console.error('error adding cart: ', error);
        return res.status(500).json({
            message: "Failed to add cart"
        });
    }
}

const updateCart = async (req, res) => {
    try {
        //const id = Number(req.params.id);
        // if (!Number.isInteger(id) || id <= 0) {
        //     return res.status(400).json({
        //         message: 'Invalid cart ID'
        //     });
        // }
        const id = req.params.id;
        if (!uuidValidate(id)) {
            return res.status(400).json({
                message: 'Invalid cart ID'
            });
        }

        const { quantity } = req.body;
        const result = await cartModel.update({ quantity },
            { where: { id: id } });
        return res.status(201).json({
            message: "cart updated successfully",
            cartId: result.id
        });
    } catch (error) {
        console.error('error updating cart: ', error);
        return res.status(500).json({
            message: "Failed to update cart"
        });
    }
}

const deleteCart = async (req, res) => {
    try {
        // const id = Number(req.params.id);
        // if (!Number.isInteger(id) || id <= 0) {
        //     return res.status(400).json({
        //         message: 'Invalid cart ID'
        //     });
        // }

        //UUID
        const id = req.params.id;
        if (!uuidValidate(id)) {
            return res.status(400).json({
                message: 'Invalid cart ID'
            });
        }
        
        const result = cartModel.update({ isActive: 0 },
            {
                where: { id: id }
            });

        return res.status(200).json({
            message: 'cart deleted successfully'
        });
    } catch (error) {
        console.error('error deleting cart: ', error);
        return res.status(500).json({
            message: "Failed to delete cart"
        });
    }

}

module.exports = { getCart, addCart, updateCart, deleteCart }