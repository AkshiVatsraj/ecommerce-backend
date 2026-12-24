const transporter = require('../config/emailConfig')
const path = require('path');
const fs = require('fs');

const customerOrderEmail = require('../templates/email/customerOrderEmail')
const adminOrderEmail = require('../templates/email/adminOrderEmail')

const sendOrderEmail = async (to, order, users) => {
    try {
        const invoicePath = path.join(process.cwd(),
            order.invoice
        );
        console.log('file path', invoicePath);
        console.log(users.name);
        if (!fs.existsSync(invoicePath)) {
            return res.status(404).json({
                message: "Invoice PDF file not found"
            });
        }
        //customer email
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: to,
            subject: `Order confirmation #${order.id}`,
            html: customerOrderEmail(order, users),
            attachments: [
                {
                    filename: 'Logo.png',
                    path: path.join(
                        process.cwd(),
                        'public',
                        'images',
                        'Logo.png'
                    ),
                    cid: 'companyLogo'
                },
                {
                    filename: `Invoice-${order.id}.pdf`,
                    path: invoicePath,
                    contentType: "application/pdf"
                }
            ]
        });

        //admin email
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: to,
            subject: `New order received #${order.id}`,
            html: adminOrderEmail(order, users),
            attachments: [
                {
                    filename: 'Logo.png',
                    path: path.join(
                        process.cwd(),
                        'public',
                        'images',
                        'Logo.png'
                    ),
                    cid: 'companyLogo'
                }]
        });
        console.log("order emails sent successfully");

    } catch (error) {
        console.log('email sending failed', error);
        throw error;
    }
}

module.exports = sendOrderEmail