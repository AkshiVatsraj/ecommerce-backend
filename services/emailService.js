const transporter = require('../config/emailConfig')

const sendEmail = async (to, subject, message, attachments) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: to,
            subject: subject,
            html: message, 
            attachments: attachments 
        };

        const result = await transporter.sendMail(mailOptions);
        console.log('Email sent: ', result.messageId);
        return result;
    } catch (error) {
        console.log("Email error:", error);
        // throw error;
    }
};

module.exports = sendEmail;

