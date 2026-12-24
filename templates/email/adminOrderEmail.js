const emailLayout = require('./emailLayout');

const { adminOrderTable } = require('./components/orderTable');

const adminOrderEmail = (order, users) => {
    const body = adminOrderTable(order, users);
    return emailLayout(body);
};

module.exports = adminOrderEmail;