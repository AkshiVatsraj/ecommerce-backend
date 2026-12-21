const user = require('../models/UserModel');
const { UniqueConstraintError } = require('sequelize');
const bcrypt = require('bcrypt');

const createUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || typeof name !== 'string' || name.trim() === '') {
            return res.status(400).send({ message: 'name is required' });
        }

        if (!password || password.trim() === '') {
            return res.status(400).send({ message: 'pasword is required' });
        }

        if (!email || typeof email !== 'string' || email.trim() === '') {
            return res.status(400).send({ message: 'email is required' });
        }

        // const existingUser = await user.findOne({
        //     where: { email: email.trim() }
        // });

        // if (existingUser) {
        //     return res.status(409).json({
        //         message: 'Email already exists'
        //     });
        // }
        const password_hash = await bcrypt.hash(password, 10);
        const result = await user.create({ name, email, password: password_hash });
        return res.status(201).json({
            message: 'User added successfully',
            userId: result.id,
        });
    } catch (error) {
        console.error('Error adding user:', error);
        if (error instanceof UniqueConstraintError) {
            return res.status(409).json({ message: 'Email already exists' });
        }
        res.status(500).json({
            message: 'Failed to add user'
        });
    }
}

const getUsers = async (req, res) => {
    try {
        // const users = await user.findAll();
        const users = await user.findAll({
            attributes: ['name', 'email']
        });
        res.status(200).json({ data: users });
        //res.status(200).json(users);

    } catch (error) {
        console.error('Error displaying users:', error);
        res.status(500).json({
            message: error.message
        });
    }
}

const updateUsers = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid user ID'
            });
        }

        const { name, email, password } = req.body;
        let password_hash = '';
        if (password) {
            password_hash = await bcrypt.hash(password, 10);
        }

        const getUser = await user.findByPk(id);
        if (!getUser) {
            // Handle the "not found" case
            return res.status(404).json({ message: 'User not found' });
        }
        const newPassword = password ? password_hash : getUser.password;
        const result = await user.update({ name, email, password: newPassword },
            { where: { id: id } }
        );

        return res.status(200).json({
            message: 'User updated successfully'
        });
    } catch (error) {
        console.error('Error updating user:', error);
        if (error instanceof UniqueConstraintError) {
            return res.status(409).json({ message: 'Email already exists' });
        }
        res.status(500).json({
            message: 'Failed to update user'
        });
    }
}

const deleteUsers = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid user ID'
            });
        }
        const getUser = await user.findByPk(id);
        if (!getUser) {
            // Handle the "not found" case
            return res.status(404).json({ message: 'User not found' });
        }
        const result = await user.destroy(
            { where: { id: id } }
        );
        
        return res.status(200).json({
            message: 'User deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({
            message: 'Failed to delete user'
        });
    }
}

const getUserById = async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Invalid user ID'
            });
        }
        const getUser = await user.findByPk(id,{
            attributes:["id", "name", "email"]
        });
        if (!getUser) {
            // Handle the "not found" case
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(200).json(getUser);
    } catch (error) {
        console.error('Error getting user:', error);
        res.status(500).json({
            message: 'Failed to display user'
        });
    }
}

module.exports = { createUser, getUsers, updateUsers, deleteUsers,
    getUserById
 }