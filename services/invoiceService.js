const { Order, Product, User } = require("../associations/associations");
const { Sequelize } = require('sequelize')

// const generateInvoice = require('./generateInvoice');
const generateInvoice = require('./updatedgenerateInvoice');
const updatedgenerateInvoice = require("./updatedgenerateInvoice");

const createInvoice = async (orderId) => {
    const order = await Order.findOne({
        where: {
            id: orderId,

        },
        attributes: ["id", "products", "total_amount",
            "created_at", "status",
            // [Sequelize.col("User.name"), "userName"],
            [Sequelize.col("name"), "name"],
            [Sequelize.col("email"), "email"],
            // [Sequelize.col("name"), "name"],
            // [Sequelize.col("description"), "description"]
        ],
        include: [
            {
                model: User,
                attributes: []
            },
            // {
            //     include: [
            //         {
            //             model: Product
            //         }
            //     ]
            // }
        ]
    });
    //console.log(order)
    if (!order) {
        throw new Error("Order not found");
    }

    //const invoicePath = await generateInvoice(order);
    const invoicePath = await updatedgenerateInvoice(order);

    return invoicePath;
}

module.exports = createInvoice;