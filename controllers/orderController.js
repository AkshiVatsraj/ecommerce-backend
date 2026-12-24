const orderModel = require('../models/Orders')
const { validate: uuidValidate } = require('uuid');
//const generatePDF = require('../services/generateInvoice')
const createInvoice = require('../services/invoiceService');
const path = require('path');
const sendInvoiceEmail = require("../services/invoiceEmailService")
const fs = require('fs');
const sendOrderEmail = require("../services/newTemplateEmailService")
const userModel = require('../models/Users')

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

// const addOrders = async (req, res) => {
//     try {
//         const { user_id, address_id, products, total_amount, status } = req.body;

//         const result = await orderModel.create({
//             user_id, address_id, products,
//             total_amount, status, is_active: 1
//         });
//         return res.status(201).json({
//             message: 'order added successfully',
//             orderId: result.id,
//         });
//     } catch (error) {
//         console.error('error adding order: ', error);
//         return res.status(500).json({
//             message: "Failed to add order"
//         });
//     }
// }

//invoice
const addOrders = async (req, res) => {
    try {
        const { user_id, address_id, products, total_amount, status } = req.body;

        // 1. Validate required fields
        if (!user_id || !address_id || !products ||
            total_amount === undefined) {
            return res.status(400).json({
                success: false,
                message: "Required fields are missing"
            });
        }

        // 2. Validate products
        if (!Array.isArray(products) || products.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Products must be a non-empty array"
            });
        }

        // 3. Validate total amount
        // if (
        //     !Number.isFinite(Number(total_amount)) ||
        //     Number(total_amount) <= 0
        // ) {
        //     return res.status(400).json({
        //         success: false,
        //         message: "Invalid total amount"
        //     });
        // }

        const result = await orderModel.create({
            user_id, address_id, products,
            total_amount, status, is_active: 1
        });

        //console.log('order id', result.id);

        //const generateInvoice = generatePDF(result);
        const invoicePath = await createInvoice(result.id);
        if (!invoicePath) {
            throw new Error("Invoice generation failed");
        }
        // console.log('createInvoices', createInvoices);
        // const fileName = path.basename(createInvoices);
        // console.log("Filename:", fileName);

        // const dbPath = path.join(
        //     'invoices',
        //     path.basename(createInvoices)
        // ).replace(/\\/g, '/');

        const dbPath = path.posix.join('invoices',
            path.basename(invoicePath));

        //console.log(dbPath);

        const [addInvoice] = await orderModel.update({ invoice: dbPath },
            { where: { id: result.id } });

        // console.log("Update result:", addInvoice);
        // console.log("Order ID:", result.id);
        // console.log("Invoice path:", dbPath);

        if (addInvoice !== 1) {
            throw new Error("Failed to update invoice path");
        }


        //send email
        // await sendInvoiceEmail
        //     (id, email, invoicePath);
        //new template
        const getUser = await userModel.findOne(
            {where: {id: user_id}}
        );
        //console.log(getUser);
        const getOrder = await orderModel.findOne(
            {where: {id: result.id}}
        );
        await sendOrderEmail('amvatsraj304@gmail.com', getOrder, getUser);

        return res.status(201).json({
            message: 'order added and invoice generated successfully',
            orderId: result.id,
            invoice: dbPath
        });

        //const orderId = req.params.id;
        //const invoiceresult = await sendInvoiceEmail(orderId, 'abc@gmail.com');
        //return res.download(invoicePath);

        // return res.status(200).json({
        //     success: true,
        //     message: "Invoice email sent successfully",
        //     messageId: result.messageId
        // });

    } catch (error) {
        console.error('error adding order: ', error);
        return res.status(500).json({
            // message: "Failed to add order"
            message: "Failed to add order or generate invoice"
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

        const result = await orderModel.update({ is_active: 0 },
            { where: { id: id } }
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

const sendEmailPDF = async (req, res) => {
    try {
        const id = req.params.id;
        if (!uuidValidate(id)) {
            return res.status(400).json({
                message: 'Invalid order ID'
            });
        }

        const { email } = req.body;
        if (!email || typeof email !== 'string' || email.trim() === '') {
            return res.status(400).send({ message: 'email is required' });
        }

        const order = await orderModel.findOne({
            where: { id: id },
            attributes: ["id", "invoice"]
        });
        console.log('order', order.invoice);
        if (!order || !order.invoice) {
            throw new Error("Order or invoice not found");
        }
        const invoicePath = path.join(process.cwd(),
            order.invoice
        );
        console.log('file path', invoicePath);
        if (!fs.existsSync(invoicePath)) {
            return res.status(404).json({
                message: "Invoice PDF file not found"
            });
        }
        console.log('email', email);
        await sendInvoiceEmail
            (id, email, invoicePath);

        return res.status(200).json({
            message: "Invoice email sent successfully"
        });

    } catch (error) {
        console.error('error in sending email', error);

        return res.status(500).json({
            message: "Failed to send invoice email"
        });
    }
}

//download invoice
const downloadInvoice = async (req, res) => {
    try {
        const orderId = req.params.id;
        const order = await orderModel.findOne({
            where: {id: orderId},
            attributes: ["id", "invoice"]
        });
        
        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

         const invoicePath = path.resolve(
            process.cwd(),
            order.invoice
        );

        // Check whether PDF exists
        if (!fs.existsSync(invoicePath)) {
            return res.status(404).json({
                message: "Invoice PDF not found"
            });
        }

        // Download PDF
        return res.download(invoicePath,
            path.basename(invoicePath)
        );

    } catch (error) {
        console.error("Invoice Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to download invoice"
        });
    }
}

module.exports = { getOrders, addOrders, deleteOrder, sendEmailPDF,
    downloadInvoice
 }