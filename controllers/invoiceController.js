const createInvoice = require('../services/invoiceService')
const sendInvoiceEmail = require("../services/invoiceEmailService");

const downloadInvoice = async (req, res) => {
    try {
        const orderId = req.params.id;
        const result = await sendInvoiceEmail(orderId, 'amvatsraj304@gmail.com');
        //return res.download(invoicePath);
        return res.status(200).json({
            success: true,
            message: "Invoice email sent successfully",
            messageId: result.messageId
        });
    } catch (error) {
        console.error("Invoice Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to generate invoice"
        });
    }
}

module.exports = { downloadInvoice };