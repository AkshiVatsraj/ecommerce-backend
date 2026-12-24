//const createInvoice = require('./invoiceService')
const sendEmail = require('./emailService')

const sendInvoiceEmail = async (orderId, customerEmail, invoicePath) => {
    try {
        // Generate invoice PDF
        //const invoicePath = await createInvoice(orderId);
        console.log('customerEmail', customerEmail)
        // Send email with invoice attachment
        const response = await sendEmail(
            customerEmail,
            `Invoice for Order #${orderId}`,
            `
                <h2>Thank you for your order!</h2>

                <p>Your invoice has been generated successfully.</p>

                <p>Order ID: ${orderId}</p>

                <p>Please find your invoice attached.</p>

                <p>Thank you for shopping with Urban Threads!</p>
            `,
            [
                {
                    filename: `Invoice-${orderId}.pdf`,
                    path: invoicePath,
                    contentType: "application/pdf"
                }
            ]
        );

        return response;
    } catch (error) {

    }
}

module.exports = sendInvoiceEmail;
