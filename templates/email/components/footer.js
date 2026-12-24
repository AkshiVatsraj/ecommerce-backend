const emailFooter = () => {
    return `
        <div style="
            background-color: #f3f4f6;
            padding: 20px;
            text-align: center;
            color: #6b7280;
        ">
            <p>Thank you for choosing Urban Threads.</p>
            <p>For any queries, contact support@urbanthreads.com</p>
            <p>&copy; ${new Date().getFullYear()} Urban Threads</p>
        </div>
    `;
};

module.exports = emailFooter;