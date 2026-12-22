const orderModel = require('../models/Orders')
const { validate: uuidValidate } = require ('uuid');

const getOrders = async (req, res) => {
    try {
        // const user_id = Number(req.params.id);
        // if (!Number.isInteger(user_id) || user_id <= 0) {
        //     return res.status(400).json({
        //         message: 'Invalid order ID'
        //     });
        // }
        const user_id = req.params.id;
        if (!uuidValidate(user_id)) {
            return res.status(400).json({
                message: 'Invalid user ID'
            });
        }
        const rows = await orderModel.findAll({
            where: { user_id: user_id, is_active: 1 }
        });
        if (rows.length === 0) {
            return res.status(404).json({
                message: "order not found"
            });
        }
        else {
            res.status(200).json(rows);
        }
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({
            message: 'Failed to fetch order'
        });
    }
}

const addOrders = async (req, res) => {
    try {
        const { user_id, address_id, products, total_amount, status } = req.body;

        const result = await orderModel.create({
            user_id, address_id, products,
            total_amount, status, is_active: 1
        });
        return res.status(201).json({
            message: 'order added successfully',
            orderId: result.id,
        });
    } catch (error) {
        console.error('error adding order: ', error);
        return res.status(500).json({
            message: "Failed to add order"
        });
    }
}

const deleteOrder = async (req, res) => {
    try {
        // const id = Number(req.params.id)
        //UUID
        const id = req.params.id;
        if (!uuidValidate(id)) {
            return res.status(400).json({
                message: 'Invalid order ID'
            });
        }

        const result = await orderModel.update({is_active: 0},
            {where: {id: id}}
        );

        return res.status(200).json({
            message: 'order deleted successfully'
        })
    } catch (error) {
        console.log('error deleting order: ', error);
        return res.status(500).json({
            message: 'Failed to delete order'
        });
    }
}
module.exports = { getOrders, addOrders, deleteOrder }