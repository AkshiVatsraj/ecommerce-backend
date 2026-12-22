'use strict';

const legacyColumns = [
    { table: 'addresses', column: 'legacy_user_id' },
    { table: 'cart', column: 'legacy_user_id' },
    { table: 'cart', column: 'legacy_product_id' },
    { table: 'orders', column: 'legacy_user_id' },
    { table: 'orders', column: 'legacy_address_id' },
    { table: 'products', column: 'legacy_category_id' }
];

module.exports = {
    async up(queryInterface, Sequelize) {

        const sequelize = queryInterface.sequelize;

        // Find foreign keys attached to legacy columns
        const constraints = await sequelize.query(`
            SELECT DISTINCT
                TABLE_NAME,
                CONSTRAINT_NAME
            FROM information_schema.KEY_COLUMN_USAGE
            WHERE CONSTRAINT_SCHEMA = DATABASE()
            AND REFERENCED_TABLE_NAME IS NOT NULL
            AND (
                (TABLE_NAME = 'addresses'
                    AND COLUMN_NAME = 'legacy_user_id')
                OR
                (TABLE_NAME = 'cart'
                    AND COLUMN_NAME IN (
                        'legacy_user_id',
                        'legacy_product_id'
                    ))
                OR
                (TABLE_NAME = 'orders'
                    AND COLUMN_NAME IN (
                        'legacy_user_id',
                        'legacy_address_id'
                    ))
                OR
                (TABLE_NAME = 'products'
                    AND COLUMN_NAME = 'legacy_category_id')
            )
        `);

        // Remove only foreign keys using old columns
        for (const fk of constraints[0]) {

            const table = fk.TABLE_NAME;
            const constraint = fk.CONSTRAINT_NAME;

            await sequelize.query(`
                ALTER TABLE \`${table}\`
                DROP FOREIGN KEY \`${constraint}\`
            `);
        }

        // Remove old integer foreign-key columns
        for (const item of legacyColumns) {

            await queryInterface.removeColumn(
                item.table,
                item.column
            );
        }

        console.log('Legacy foreign keys and columns removed.');
    },

    async down(queryInterface, Sequelize) {

        // Recreate old columns (values cannot be recovered)
        for (const item of legacyColumns) {

            await queryInterface.addColumn(
                item.table,
                item.column,
                {
                    type: Sequelize.INTEGER,
                    allowNull: true
                }
            );
        }

        console.log('Legacy columns recreated.');
    }
};