const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const updatedgenerateInvoice = (order) => {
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
            margins: {
                top: 40,
                bottom: 50,
                left: 40,
                right: 40
            }
        });

        const stream = fs.createWriteStream(invoicePath);

        doc.pipe(stream);

        // --------------------------------
        // Common colors and dimensions
        // --------------------------------

        const pageWidth = 515;
        const black = "#111111";
        const grey = "#EDEEEF";
        const borderColor = "#D1D5DB";

        const products = order.products || [];

        const formatPrice = (amount) => {
            return "$" + Number(amount || 0).toFixed(2);
        };

        // --------------------------------
        // HEADER
        // --------------------------------

        doc.font("Helvetica-Bold")
            .fontSize(20)
            .fillColor(black)
            .text("URBAN THREADS", 40, 45);

        // Logo
        const logoPath = path.join(
            __dirname,
            "../public/images/Logo.png"
        );

        if (fs.existsSync(logoPath)) {
            doc.image(logoPath, 510, 40, {
                width: 35,
                height: 35,
                fit: [35, 35]
            });
        }

        doc.moveTo(40, 90)
            .lineTo(555, 90)
            .strokeColor(borderColor)
            .stroke();

        // --------------------------------
        // CUSTOMER AND ORDER DETAILS
        // --------------------------------

        const boxY = 110;
        const boxWidth = 247;
        const boxHeight = 110;

        // Customer card
        doc.roundedRect(40, boxY, boxWidth, boxHeight, 8)
            .fillAndStroke("#F9FAFB", borderColor);

        doc.fillColor(black)
            .font("Helvetica-Bold")
            .fontSize(14)
            .text("Customer Details", 52, boxY + 15);

        doc.font("Helvetica-Bold")
            .fontSize(11)
            .text(order.get("name") || "Customer", 52, boxY + 48, {
                width: 220
            });

        doc.font("Helvetica")
            .fontSize(9)
            .text(order.get("email") || "", 52, boxY + 72, {
                width: 220
            });

        // Order card
        doc.roundedRect(308, boxY, boxWidth, boxHeight, 8)
            .fillAndStroke("#F9FAFB", borderColor);

        doc.fillColor(black)
            .font("Helvetica-Bold")
            .fontSize(14)
            .text("Order Details", 320, boxY + 15);

        doc.font("Helvetica")
            .fontSize(9);

        doc.text(`Order ID: ${order.id}`, 320, boxY + 48, {
            width: 220
        });

        doc.text(
            `Order Date: ${new Date(order.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "2-digit",
                year: "numeric",
                timeZone: "UTC"
            })}`,
            320,
            boxY + 65
        );

        doc.text(
            `Order Status: ${order.status || "N/A"}`,
            320,
            boxY + 82
        );

        // --------------------------------
        // PRODUCTS HEADING
        // --------------------------------

        let currentY = 245;

        doc.fillColor(black)
            .font("Helvetica-Bold")
            .fontSize(16)
            .text("Products", 40, currentY);

        currentY += 30;

        // --------------------------------
        // PRODUCT CARDS
        // Three cards per row
        // --------------------------------

        const gap = 12;
        const cardWidth = (pageWidth - (gap * 2)) / 3;
        const cardHeight = 190;

        // products.forEach((product, index) => {

        //     const column = index % 3;
        //     const row = Math.floor(index / 3);

        //     const x = 40 + column * (cardWidth + gap);
        //     const y = currentY + row * (cardHeight + gap);

        //     // Prevent card from overflowing page
        //     if (column === 0 && y + cardHeight > 740) {
        //         doc.addPage();
        //         currentY = 45;
        //     }

        //     const cardY = currentY + row * (cardHeight + gap);

        //     // Card background
        //     doc.roundedRect(
        //         x,
        //         cardY,
        //         cardWidth,
        //         cardHeight,
        //         8
        //     )
        //     .fillAndStroke("#F9FAFB", borderColor);

        //     // Product image
        //     // product.image should be a local image path.
        //     const imagePath = path.resolve(
        //         process.cwd(),
        //         product.image || ""
        //     );
        //     console.log('image path', imagePath);

        //     if (product.image && fs.existsSync(imagePath)) {

        //         doc.image(imagePath, x + 10, cardY + 10, {
        //             fit: [cardWidth - 20, 85],
        //             align: "center",
        //             valign: "center"
        //         });

        //     } else {
        //         doc.font("Helvetica")
        //             .fontSize(9)
        //             .fillColor("#888888")
        //             .text(
        //                 "Image unavailable",
        //                 x + 10,
        //                 cardY + 45,
        //                 {
        //                     width: cardWidth - 20,
        //                     align: "center"
        //                 }
        //             );
        //     }

        //     // Product information
        //     const infoY = cardY + 105;

        //     doc.fillColor(black)
        //         .font("Helvetica-Bold")
        //         .fontSize(9)
        //         .text(
        //             product.name || "Product",
        //             x + 10,
        //             infoY,
        //             {
        //                 width: cardWidth - 20,
        //                 height: 24,
        //                 ellipsis: true
        //             }
        //         );

        //     doc.font("Helvetica-Bold")
        //         .fontSize(8);

        //     doc.text(
        //         `Quantity: ${product.quantity}`,
        //         x + 10,
        //         infoY + 32
        //     );

        //     doc.text(
        //         `Price: ${formatPrice(product.price)}`,
        //         x + 10,
        //         infoY + 48
        //     );

        //     const total =
        //         Number(product.price || 0) *
        //         Number(product.quantity || 0);

        //     doc.text(
        //         `Total: ${formatPrice(total)}`,
        //         x + 10,
        //         infoY + 64
        //     );

        // });

        // --------------------------------
        // SUMMARY
        // --------------------------------

        let productY = currentY;
        let rowY = 0;

        products.forEach((product, index) => {

            const column = index % 3;

            // Start a new row
            if (column === 0) {

                if (productY + cardHeight > 740) {
                    doc.addPage();
                    productY = 45;
                }

                rowY = productY;
            }

            const x = 40 + column * (cardWidth + gap);
            const cardY = rowY;

            // Card background
            doc.roundedRect(
                x, cardY, cardWidth, cardHeight, 8
            ).fillAndStroke("#F9FAFB", borderColor);

            // Product image
            const imagePath = path.resolve(
                process.cwd(),
                product.image || ""
            );

            if (product.image && fs.existsSync(imagePath)) {
                // doc.image(imagePath, x + 10, cardY + 10, {
                //     cover: [cardWidth - 20, 85],
                //     align: 'center',
                //     valign: 'center'
                // });
                const imageX = x + 10;
                const imageY = cardY + 10;
                const imageWidth = cardWidth - 20;
                const imageHeight = 95;
                const radius = 8;

                doc.save();

                doc.roundedRect(
                    imageX,
                    imageY,
                    imageWidth,
                    imageHeight,
                    radius
                ).clip();

                // Display image across the complete available area
                doc.image(imagePath, imageX, imageY, {
                    cover: [imageWidth, imageHeight],
                    align: "center",
                    valign: "center"
                });

                doc.restore();
                // doc.image(
                //     imagePath,
                //     x + 10,
                //     cardY + 10,
                //     {
                //         width: cardWidth - 20,
                //         height: 85
                //     }
                // );
            }

            const infoY = cardY + 115;

            doc.fillColor(black)
                .font("Helvetica-Bold")
                .fontSize(9)
                .text(product.name || "Product", x + 10, infoY + 16, {
                    width: cardWidth - 20,
                    ellipsis: true
                });

            doc.fontSize(8)
                .text(`Quantity: ${product.quantity}`, x + 10, infoY + 28)
                .text(
                    `Price: ${formatPrice(product.price)}`,
                    x + 10,
                    infoY + 42
                )
                .text(
                    `Total: ${formatPrice(
                        Number(product.price || 0) *
                        Number(product.quantity || 0)
                    )}`,
                    x + 10,
                    infoY + 56
                );

            // Move down after completing a row
            if (column === 2 || index === products.length - 1) {
                productY = rowY + cardHeight + gap;
            }
        });

        // Summary starts after the last product row
        let summaryY = productY + 15;
        const totalRows = [
            ["Tax", 0],
            ["Discount", 40],
            ["Shipping rate", 50],
            ["Total payable amount", Number(order.total_amount || 0)]
        ];

        // Determine position after product cards
        const productRows = Math.ceil(products.length / 3);

        //let summaryY = currentY +
        productRows * (cardHeight + gap) + 15;

        // Ensure summary starts on a new page if required
        if (summaryY + 190 > 770) {
            doc.addPage();
            summaryY = 50;
        }

        totalRows.forEach(([label, amount], index) => {

            const isGrandTotal = index === 3;

            doc.moveTo(40, summaryY + 25)
                .lineTo(555, summaryY + 25)
                .strokeColor(borderColor)
                .stroke();

            doc.fillColor(black)
                .font(isGrandTotal ? "Helvetica-Bold" : "Helvetica")
                .fontSize(10)
                .text(label, 40, summaryY + 8);

            doc.text(
                formatPrice(amount),
                400,
                summaryY + 8,
                {
                    width: 155,
                    align: "right"
                }
            );

            summaryY += 38;
        });

        // --------------------------------
        // FOOTER
        // --------------------------------

        // const footerY = 790;

        // doc.rect(0, footerY, 595, 52)
        //     .fill("#9CA3AF");

        // doc.fillColor(black)
        //     .font("Helvetica")
        //     .fontSize(10)
        //     .text(
        //         "Thank you for shopping.",
        //         40,
        //         footerY + 20,
        //         {
        //             width: 515,
        //             align: "center"
        //         }
        //     );


        const footerY = 760;

        doc.rect(0, footerY, 595, 52)
            .fill("#9CA3AF");

        doc.fillColor("#000000")
            .font("Helvetica")
            .fontSize(10)
            .text(
                "Thank you for shopping.",
                40,
                footerY + 20,
                {
                    width: 515,
                    align: "center",
                    lineBreak: false
                }
            );

        // const footerY = 790;

        // // Draw full-width A4 footer background (790 + 52 = 842pt)
        // doc.rect(0, footerY, 595, 52)
        //     .fill("#9CA3AF");

        // // Render centered footer text without triggering a page break
        // doc.fillColor("#000000")
        //     .font("Helvetica")
        //     .fontSize(10)
        //     .text("Thank you for shopping.", 40, footerY + 20, {
        //         width: 515,
        //         align: "center",
        //         lineBreak: false
        //     });

        // --------------------------------
        // FINISH PDF
        // --------------------------------

        doc.end();

        stream.on("finish", () => resolve(invoicePath));

        stream.on("error", reject);

        doc.on("error", reject);
    });
};

module.exports = updatedgenerateInvoice;