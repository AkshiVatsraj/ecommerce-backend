// Customer order table
const customerOrderTable = (order, users) => {
    console.log(users.name)
    return `
        <h2>Order Confirmation</h2>

        <p>Hello ${users.name},</p>

        <p>Your order has been placed successfully.</p>

        <table width="100%" cellpadding="10"
            cellspacing="0" border="1"
            style="border-collapse: collapse;">

            <tr>
                <th>Product</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Total</th>
            </tr>

            ${order.products.map(product => `
                <tr>
                    <td>${product.name}</td>
                    <td>${product.quantity}</td>
                    <td>$${product.price}</td>
                    <td>$${product.quantity * product.price}</td>
                </tr>
            `).join('')}

        </table>

        <h3>Order Total: $${order.total_amount}</h3>
    `;
};


// Admin order table
const adminOrderTable = (order, users) => {

    return `
        <h2>New Order Received</h2>

        <h3>Customer Details</h3>

        <p>Name: ${users.name}</p>
        <p>Email: ${users.email}</p>

        <p>Order ID: ${order.id}</p>

        <h3>Order Details</h3>

        <table width="100%" cellpadding="10"
            cellspacing="0" border="1"
            style="border-collapse: collapse;">

            <tr>
                <th>Product</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Total</th>
            </tr>

            ${order.products.map(product => `
                <tr>
                    <td>${product.name}</td>
                    <td>${product.quantity}</td>
                    <td>$${product.price}</td>
                    <td>$${product.quantity * product.price}</td>
                </tr>
            `).join('')}

        </table>

        <h3>Total Revenue: $${order.total_amount}</h3>
    `;
};

module.exports = { customerOrderTable, adminOrderTable };