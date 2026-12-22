'use strict';

const { QueryTypes } = require('sequelize');

const tables = [
    'users',
    'categories',
    'products',
    'orders',
    'addresses',
    'cart'
];

module.exports = {
    async up(queryInterface, Sequelize) {

        const sequelize = queryInterface.sequelize;

        // Step 1: Find foreign keys involving legacy_id
        const constraints = await sequelize.query(`
            SELECT DISTINCT
                TABLE_NAME,
                CONSTRAINT_NAME
            FROM information_schema.KEY_COLUMN_USAGE
            WHERE CONSTRAINT_SCHEMA = DATABASE()
            AND REFERENCED_TABLE_NAME IS NOT NULL
            AND (
                (
                    TABLE_NAME IN (
                        'users', 'categories', 'products',
                        'orders', 'addresses', 'cart'
                    )
                    AND COLUMN_NAME = 'legacy_id'
                )
                OR
                (
                    REFERENCED_TABLE_NAME IN (
                        'users', 'categories', 'products',
                        'orders', 'addresses', 'cart'
                    )
                    AND REFERENCED_COLUMN_NAME = 'legacy_id'
                )
            )
        `, {
            type: QueryTypes.SELECT
        });

        // Step 2: Drop only foreign keys involving legacy_id
        for (const fk of constraints) {

            const table = fk.TABLE_NAME.replace(/`/g, '``');
            const constraint = fk.CONSTRAINT_NAME.replace(/`/g, '``');

            await sequelize.query(`
                ALTER TABLE \`${table}\`
                DROP FOREIGN KEY \`${constraint}\`
            `);
        }

        // Step 3: Check which tables have legacy_id
        const columns = await sequelize.query(`
            SELECT TABLE_NAME
            FROM information_schema.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE()
            AND COLUMN_NAME = 'legacy_id'
            AND TABLE_NAME IN (
                'users', 'categories', 'products',
                'orders', 'addresses', 'cart'
            )
        `, {
            type: QueryTypes.SELECT
        });

        // Step 4: Remove legacy_id columns
        for (const item of columns) {

            await queryInterface.removeColumn(
                item.TABLE_NAME,
                'legacy_id'
            );
        }

        console.log('Legacy ID columns removed successfully.');
    },

    async down(queryInterface, Sequelize) {

        // Restore nullable legacy_id columns.
        // Original legacy ID values cannot be recovered by this rollback.

        for (const table of tables) {

            await queryInterface.addColumn(table, 'legacy_id', {
                type: Sequelize.INTEGER,
                allowNull: true
            });
        }

        console.log('Legacy ID columns recreated.');
    }
};