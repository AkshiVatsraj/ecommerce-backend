//const sequelize = require('./config/database');
//const User = require("./models/UserModel");
const express = require("express");
//const userRoutes = require('./routes/userRoutes');
//const attendanceRoutes = require('./routes/attendanceRoutes')
//const {User, Attendance} = require('./associations/assoications.js')

//ecommerce db
const sequelize = require('./config/eCommercedb.js');
const { User, Category, Product, Cart, Address, Order } = require("./associations/associations.js")
const eComRoutes = require('./routes/ecommerceRoutes.js')
const cors = require('cors')
const path = require('path');
const dotenv = require('dotenv');
const sendEmail = require('./services/emailService.js')

const app = express();
const port = 8082;

dotenv.config();

app.use(cors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true // Include this if you send cookies or auth headers
}));

app.use('/public', express.static(path.join(__dirname, 'public')));

app.use(express.json());
//app.use('/api', userRoutes);
//app.use('/api', attendanceRoutes);

app.use('/api', eComRoutes);

const startServer = async () => {
    try {
        await sequelize.authenticate();

        console.log("Database connected successfully");

        app.listen(port, () => {
            console.log(`Server running on port ${port}`);
        });

    } catch (error) {
        console.error("Database connection failed:", error);
        process.exit(1);
    }
};

startServer();

// async function testEmail() {

//     await sendEmail(
//         "abc.com",
//         "Welcome!",
//         "<h2>Welcome to our E-commerce website!</h2><p>Your registration was successful.</p>"
//     );

// }

// testEmail();
// async function connectDb() {
//     try {
//         await sequelize.authenticate();
//         console.log('db connected successfully!');

//         //console.log('Registered models:', Object.keys(sequelize.models));

//         await sequelize.sync();
//         console.log('all tables created');

// app.listen(port, () => {
//     console.log(`Server running on port ${port}`);
// });
//     } catch (error) {
//         console.error("db connection failed: ", error);
//     }
// }



//console.log('app loaded');
//connectDb();
