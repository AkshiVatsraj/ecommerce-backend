const express = require('express');
const userController = require('../controllers/usersController')
const categoryController = require('../controllers/categoryController')
const productController = require('../controllers/productController');
const userMiddleware = require('../middleware/authMiddleware/authMiddleware.js')
const addressController = require('../controllers/addressController.js')
const cartController = require('../controllers/cartController.js')
const orderController = require('../controllers/orderController.js')
const invoiceController = require('../controllers/invoiceController.js')

const router = express.Router();

router.post("/userData/login", userController.login);
router.post("/userData/registerUser", userController.registerUser);

//address
router.get("/userData/getAddress/:id", userMiddleware.validateToken, addressController.getAddress);
router.post("/userData/addAddress", userMiddleware.validateToken, addressController.addAddress);

//categories & products
router.get("/userData/getCategories", categoryController.getCategories);
router.get("/userData/getproducts",productController.getProducts);

//cart
router.get("/userData/getCart/:id", userMiddleware.validateToken, cartController.getCart);
router.post("/userData/addCart", userMiddleware.validateToken, cartController.addCart);
router.put("/userData/editCart/:id", userMiddleware.validateToken, cartController.updateCart);
router.put("/userData/deleteCart/:id", userMiddleware.validateToken, cartController.deleteCart);

//orders
router.get("/userData/getOrder/:id", userMiddleware.validateToken, orderController.getOrders);
router.post("/userData/addOrder", userMiddleware.validateToken, orderController.addOrders);
router.put("/userData/deleteOrder/:id", userMiddleware.validateToken, orderController.deleteOrder);
router.post("/userData/sendInvoiceMail/:id", userMiddleware.validateToken, orderController.sendEmailPDF);
router.get("/userData/downloadInvoice/:id", userMiddleware.validateToken, orderController.downloadInvoice);

//filter products
router.get("/userData/filterProducts", productController.getFilteredProducts);

//order invoice
router.get("/userData/downloadInvoice/:id", userMiddleware.validateToken, invoiceController.downloadInvoice);

module.exports = router;