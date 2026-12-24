const emailHeader = require('./components/header');
const emailFooter = require('./components/footer');

const emailLayout = (body) => {
    return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport"
                content="width=device-width, initial-scale=1.0">
        </head>

        <body style="
            margin: 0;
            padding: 20px;
            font-family: Arial, sans-serif;
        ">

            <div style="
                max-width: 700px;
                margin: auto;
                background-color: white;
            ">

                ${emailHeader()}

                <div style="padding: 25px;">
                    ${body}
                </div>

                ${emailFooter()}

            </div>

        </body>
        </html>
    `;
}

module.exports = emailLayout;