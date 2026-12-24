const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const generateInvoice = (order) => {
    return new Promise((resolve, reject) => {
        const invoiceDir = path.join(__dirname, "../invoices");

        // Create invoices folder if it doesn't exist
        if (!fs.existsSync(invoiceDir)) {
            fs.mkdirSync(invoiceDir, { recursive: true });
        }

        const invoicePath = path.join(
            invoiceDir,
            `Invoice-${order.id}.pdf`
        );

        const doc = new PDFDocument({
            size: "A4",
            margin: 50
        });

        const stream = fs.createWriteStream(invoicePath);

        doc.pipe(stream);

        // Store details
        doc.fontSize(22)
            .text("URBAN THREADS", { align: "center" });

        doc.moveDown();

        doc.fontSize(18)
            .text("INVOICE", { align: "center" });

        doc.moveDown();

        // Order details
        doc.fontSize(11);

        doc.text(`Invoice Number: INV-${order.id}`);
        doc.text(`Order ID: ${order.id}`);
        doc.text(`Order Date: ${new Date(order.created_at).toLocaleDateString("en-IN")}`);

        doc.moveDown();

        // Customer details
        doc.fontSize(14).text("Customer Details");

        doc.fontSize(11);
        doc.text(`Name: ${order.get('name')}`);
        //console.log(`Name: ${order.userName || "Customer"}`, order);
        doc.text(`Email: ${order.get('email')}`);

        doc.moveDown();

        // Product details
        doc.fontSize(14).text("Order Items");

        doc.moveDown(0.5);

        doc.fontSize(10);

        doc.text("Product", 50, doc.y, { continued: true });
        doc.text("Quantity", 250, doc.y, { continued: true });
        doc.text("Price", 350, doc.y, { continued: true });
        doc.text("Total", 450, doc.y);

        doc.moveDown();

        let subtotal = 0;

        order.products?.forEach((item) => {

            const productName = item.name || "Product";

            const quantity = item.quantity;

            const price = Number(
                 item?.price ?? 0
            );

            const total = price * quantity;

            subtotal += total;

            doc.text(productName, 50, doc.y, { continued: true });
            doc.text(String(quantity), 250, doc.y, { continued: true });
            doc.text(`Rs. ${price.toFixed(2)}`, 350, doc.y, { continued: true });
            doc.text(`Rs. ${total.toFixed(2)}`, 450, doc.y);

            doc.moveDown();
        });

        doc.moveDown();

        // Total
        doc.fontSize(12);

        doc.text(`Subtotal: Rs. ${subtotal.toFixed(2)}`, {
            align: "right"
        });

        doc.text(
            `Grand Total: Rs. ${Number(order.total_amount).toFixed(2)}`,
            { align: "right" }
        );

        doc.moveDown(2);

        doc.fontSize(11)
            .text("Thank you for shopping!", {
                align: "center"
            });

        doc.end();

        stream.on("finish", () => resolve(invoicePath));

        stream.on("error", reject);

        doc.on("error", reject);
    });
};

module.exports = generateInvoice;