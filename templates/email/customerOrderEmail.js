const emailLayout = require('./emailLayout');

const { customerOrderTable } = require('./components/orderTable');

const customerOrderEmail = (order, users) => {
    console.log(users.name);        
    const body = customerOrderTable(order, users);
    return emailLayout(body);
};

module.exports = customerOrderEmail;