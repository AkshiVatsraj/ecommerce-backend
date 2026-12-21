const category = require('../models/Categories')

const getCategories = async (req, res) => {
    try {
        const rows = await category.findAll();
        if (rows.length === 0) {
            return res.status(404).json({
                message: "categories not found"
            });
        }
        else {
            res.status(200).json(rows);
        }
    } catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({
            message: 'Failed to fetch categories'
        });
    }
}

module.exports = { getCategories }