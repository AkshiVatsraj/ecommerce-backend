const express = require("express");
const userController = require("../controllers/userController.js")

const router = express.Router();

router.post("/users/addUser", userController.createUser);
router.get("/users/getUser", userController.getUsers);
router.put("/users/updateUser/:id", userController.updateUsers);
router.delete("/users/deleteUser/:id", userController.deleteUsers);
router.get("/users/getUserByID/:id", userController.getUserById);

//filter 
//router.get("/users/getUser", userController.getUsers);


module.exports = router;
