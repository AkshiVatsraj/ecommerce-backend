const products = require('../models/Products')
const { Sequelize } = require('sequelize')
const { Op } = require('sequelize');
const { validate: uuidValidate } = require('uuid');

const getProducts = async (req, res) => {
    try {
        const rows = await products.findAll();
        if (rows.length === 0) {
            return res.status(404).json({
                message: "Products not found"
            });
        }
        else {
            res.status(200).json(rows);
        }
    } catch (error) {
        console.error('Error fetching Products:', error);
        res.status(500).json({
            message: 'Failed to fetch Products'
        });
    }
}

const getFilteredProducts = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 9));
        const offset = (page - 1) * limit;
        // const sortBy = req.query.sortBy || 'id';
        // //const order = (req.query.order || 'ASC').toUpperCase();

        // const rawOrder = typeof req.query.order === 'string'
        //     ? req.query.order.toUpperCase()
        //     : 'ASC';
        // const order = ['ASC', 'DESC'].includes(rawOrder) ? rawOrder : 'ASC';

        // if (!['ASC', 'DESC'].includes(order)) {
        //     return res.status(400).json({
        //         message: 'Order must be ASC or DESC'
        //     });
        // }

        const allowedSortColumns = ['id', 'name', 'price', 'createdAt']; // Whitelist columns to prevent SQL injection/errors
        const sortBy = allowedSortColumns.includes(req.query.sortBy) ? req.query.sortBy : 'id';

        const rawOrder = typeof req.query.order === 'string' ? req.query.order.toUpperCase() : 'ASC';

        // Validate before falling back so the 400 error actually triggers on invalid input
        if (req.query.order && !['ASC', 'DESC'].includes(rawOrder)) {
            return res.status(400).json({ message: 'Order must be ASC or DESC' });
        }
        const order = rawOrder;
        //console.log(order);

        const { name, category_id, price, startPrice, endPrice } = req.query;
        //console.log(status);
        //console.log(priority);
        // const [rows] = await userDatamodel.getFilteredProducts(limit, offset, sortBy, order, name, category_id, price, startPrice, endPrice);

        //const productsWhere = {};
        const conditions = [];
        if (name !== undefined && name !== null && name !== '') {
            //productsWhere.name = name;
            conditions.push({ name });
        }
        // if (category_id !== undefined && category_id !== null && category_id !== '') {
        //     //productsWhere.category_id = category_id;
        //     conditions.push({ category_id });
        // }

        if (category_id !== undefined && category_id !== null && category_id !== '') {
            if (!uuidValidate(category_id)) {
                return res.status(400).json({
                    message: "Invalid Category ID"
                });
            }
            conditions.push({
                category_id: category_id
            });
        }
        
        if (price !== undefined && price !== null && price !== '') {
            // productsWhere.price = price;
            conditions.push({ price: Number(price) });
        }
        if (startPrice !== undefined && startPrice !== null && startPrice !== '') {
            // const parsedPrice = Number(startPrice);
            // //console.log(parsedPrice);
            // productsWhere.price = { [Op.gte] : parsedPrice };
            conditions.push({ price: { [Op.gte]: Number(startPrice) } });
        }
        if (endPrice !== undefined && endPrice !== null && endPrice !== '') {
            //productsWhere.endPrice = endPrice
            // const parsedPrice = Number(endPrice);
            // productsWhere.price = { [Op.lte] : parsedPrice };
            conditions.push({ price: { [Op.lte]: Number(endPrice) } });
        }
        //console.log('productsWhere', productsWhere);
        //console.log('price', price);
        const { count, rows } = await products.findAndCountAll(
            {
                //where: productsWhere
                where: conditions.length > 0 ? { [Op.and]: conditions } : {},
                // limit: limit,
                // offset: offset
                // sortBy: sortBy,
                // order: order
                limit: limit,
                offset: offset,
                order: [[sortBy, order]]
            }
        );
        //const { count, rows } = await products.findAndCountAll();

        const filters = await products.findOne({
            attributes: [
                [Sequelize.fn('MIN', Sequelize.col('price')), 'minPrice'],
                [Sequelize.fn('MAX', Sequelize.col('price')), 'maxPrice']
            ],
            raw: true
        });
        //console.log('filters',filters);

        // return res.status(200).json({
        //     message: 'data received',
        //     rows
        // });
        const totalCount = count;
        const totalPages = Math.ceil(totalCount / limit);
        const hasNextPage = page < totalPages;
        const hasPrevPage = page > 1;
        const isEmpty = rows.products?.length === 0;
        res.status(isEmpty ? 404 : 200).json({
            success: true,
            message: rows.products?.length === 0 ? "No product found" : "Products fetched successfully",
            pagination: {
                total: totalCount,
                page,
                limit,
                totalPages,
                hasNextPage,
                hasPrevPage,
                nextPage: hasNextPage ? page + 1 : null,
                prevPage: hasPrevPage ? page - 1 : null
            },
            data: rows,
            filters: filters
        });
    } catch (error) {
        console.error('Error fetching product:', error);
        res.status(500).json({
            message: 'Failed to fetch product'
        });
    }
}

module.exports = { getProducts, getFilteredProducts }