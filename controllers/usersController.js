const users = require("../models/Users")
const { UniqueConstraintError } = require('sequelize');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

dotenv.config();

async function registerUser(req, res) {
    try {
        const { name, email, password } = req.body;
        //const currentDate = new Date();

        if (!name || typeof name !== 'string' || name.trim() === '') {
            return res.status(400).send({ message: 'name is required' });
        }

        if (!password || password.trim() === '') {
            return res.status(400).send({ message: 'pasword is required' });
        }

        if (!email || typeof email !== 'string' || email.trim() === '') {
            return res.status(400).send({ message: 'email is required' });
        }

        const password_hash = await bcrypt.hash(password, 10);
        const result = await users.create({
            name, email,
            password: password_hash
        });
        return res.status(201).json({
            message: 'User added successfully',
            userId: result.id,
        });
    } catch (error) {
        if (error instanceof UniqueConstraintError) {
            return res.status(409).json({ message: 'Email already exists' });
        }
        console.error('Error adding user:', error);
        res.status(500).json({
            message: 'Failed to add user'
        });
    }
}

async function login(req, res) {
    const { email, password } = req.body;
    const rows = await users.findOne({
        //attributes: ["id", "name", "email", "password"],
        where: { email: email }
    });
    //console.log(rows);
    try {
        if (!rows || rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }
        const encryptedPassword = rows.password;
        //console.log('encrypted password', encryptedPassword);
        //console.log('set password', password);
        const isMatch = await bcrypt.compare(password, encryptedPassword);
        if (!isMatch) {
            return res.status(403).json({
                message: "Unauthorized User"
            });
        }
        else {
            let jwtSecretKey = process.env.JWT_SECRET_KEY;
            //const otherData = rows;
            //console.log('otherData', otherData);
            const { password: userPassword, created_at, ...userdata } = rows.toJSON();
            const data = { userdata };
            //console.log('data', data);
            const token = jwt.sign(data, jwtSecretKey, { expiresIn: "24hr" }); //minute -m
            res.status(200).json({ token, data });
        }
    } catch (error) {
        console.log('error', error);
        res.status(500).json({
            message: 'Failed to fetch users'
        });
    }
}

module.exports = { registerUser, login };