const addressModel = require("../models/Addresses")
const { validate: uuidValidate } = require ('uuid');

const addAddress = async (req, res) => {
    try {
        const { user_id, address, city, pincode } = req.body;
        const result = await addressModel.create
        ({user_id, address, city, pincode});
        return res.status(201).json({
            message: 'address added successfully',
            addressId: result.id,
        });
    } catch (error) {
        console.error('Error adding address:', error);
        res.status(500).json({
            message: 'Failed to add address'
        });
    }
}

const getAddress = async (req, res) => {
    try {
        // const user_id = Number(req.params.id);
        const user_id = req.params.id;
        if (!uuidValidate(user_id)) {
            return res.status(400).json({
                message: 'Invalid user ID'
            });
        }

        const rows = await addressModel.findOne(
            { where: { user_id : user_id }
    });
        if (rows.length === 0) {
            return res.status(404).json({
                message: "address not found"
            });
        }
        else {
            res.status(200).json(rows);
        }
    } catch (error) {
        console.error('Error fetching addresses:', error);
        res.status(500).json({
            message: 'Failed to fetch addresses'
        });
    }
}

module.exports = { addAddress, getAddress}