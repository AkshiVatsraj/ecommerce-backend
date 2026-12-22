'use strict';

const TABLES = [
    'users',
    'categories',
    'products',
    'orders',
    'addresses',
    'cart'
];

const RELATIONS = [
    {
        table: 'products',
        column: 'category_id',
        parent: 'categories'
    },
    {
        table: 'orders',
        column: 'user_id',
        parent: 'users'
    },
    {
        table: 'orders',
        column: 'address_id',
        parent: 'addresses'
    },
    {
        table: 'addresses',
        column: 'user_id',
        parent: 'users'
    },
    {
        table: 'cart',
        column: 'user_id',
        parent: 'users'
    },
    {
        table: 'cart',
        column: 'product_id',
        parent: 'products'
    }
];

const q = name => `\`${name}\``;

module.exports = {

    async up(queryInterface, Sequelize) {

        const db = queryInterface.sequelize;

        // 1. Validate existing schema
        for (const table of TABLES) {

            const description =
                await queryInterface.describeTable(table);

            if (!description.id) {
                throw new Error(`Missing id in ${table}`);
            }

            if (
                description.__new_uuid_id ||
                description.legacy_id
            ) {
                throw new Error(
                    `Migration columns already exist in ${table}`
                );
            }

            if (
                !String(description.id.type).toLowerCase().includes('int')
            ) {
                throw new Error(
                    `${table}.id is not an INT column`
                );
            }
        }

        // 2. Add temporary UUID primary-key columns
        for (const table of TABLES) {

            await queryInterface.addColumn(
                table,
                '__new_uuid_id',
                {
                    type: Sequelize.UUID,
                    allowNull: true
                }
            );
        }

        // 3. Add temporary UUID foreign-key columns
        for (const relation of RELATIONS) {

            await queryInterface.addColumn(
                relation.table,
                `__new_uuid_${relation.column}`,
                {
                    type: Sequelize.UUID,
                    allowNull: true
                }
            );
        }

        // 4. Generate UUIDs for existing records
        for (const table of TABLES) {

            await db.query(`
                UPDATE ${q(table)}
                SET ${q('__new_uuid_id')} = UUID()
            `);
        }

        // 5. Map old integer foreign keys to new UUIDs
        for (const relation of RELATIONS) {

            await db.query(`
                UPDATE ${q(relation.table)} AS child

                INNER JOIN ${q(relation.parent)} AS parent

                ON child.${q(relation.column)}
                   = parent.${q('id')}

                SET child.${q(
                    `__new_uuid_${relation.column}`
                )}
                = parent.${q('__new_uuid_id')}
            `);

            // Verify mapping
            const [result] = await db.query(`
                SELECT COUNT(*) AS total
                FROM ${q(relation.table)}
                WHERE ${q(relation.column)} IS NOT NULL
                AND ${q(
                    `__new_uuid_${relation.column}`
                )} IS NULL
            `);

            if (Number(result[0].total) !== 0) {
                throw new Error(
                    `Invalid FK mapping: ${relation.table}.${relation.column}`
                );
            }
        }

        // 6. Verify UUID primary keys
        for (const table of TABLES) {

            const [result] = await db.query(`
                SELECT COUNT(*) AS total
                FROM ${q(table)}
                WHERE ${q('__new_uuid_id')} IS NULL
            `);

            if (Number(result[0].total) !== 0) {
                throw new Error(
                    `UUID generation failed for ${table}`
                );
            }
        }

        // 7. Drop existing foreign-key constraints
        const oldConstraints = [
            ['products', 'products_ibfk_1'],
            ['orders', 'orders_ibfk_1'],
            ['orders', 'orders_ibfk_2'],
            ['addresses', 'addresses_ibfk_1'],
            ['cart', 'cart_ibfk_1'],
            ['cart', 'cart_ibfk_2']
        ];

        for (const [table, constraint] of oldConstraints) {

            await db.query(`
                ALTER TABLE ${q(table)}
                DROP FOREIGN KEY ${q(constraint)}
            `);
        }

        // 8. Replace primary keys
        for (const table of TABLES) {

            // Remove AUTO_INCREMENT before dropping primary key
            await db.query(`
                ALTER TABLE ${q(table)}
                MODIFY COLUMN ${q('id')} INT NOT NULL
            `);

            await db.query(`
                ALTER TABLE ${q(table)}
                DROP PRIMARY KEY
            `);

            // Preserve old integer ID
            await queryInterface.renameColumn(
                table,
                'id',
                'legacy_id'
            );

            // Replace with UUID
            await queryInterface.renameColumn(
                table,
                '__new_uuid_id',
                'id'
            );

            await queryInterface.changeColumn(
                table,
                'id',
                {
                    type: Sequelize.UUID,
                    allowNull: false
                }
            );

            await queryInterface.addConstraint(table, {
                fields: ['id'],
                type: 'primary key',
                name: `pk_${table}_uuid`
            });
        }

        // 9. Replace foreign-key columns
        for (const relation of RELATIONS) {

            await queryInterface.renameColumn(
                relation.table,
                relation.column,
                `legacy_${relation.column}`
            );

            await queryInterface.renameColumn(
                relation.table,
                `__new_uuid_${relation.column}`,
                relation.column
            );

            await queryInterface.changeColumn(
                relation.table,
                relation.column,
                {
                    type: Sequelize.UUID,
                    allowNull: false
                }
            );
        }

        // 10. Create new UUID foreign-key constraints
        for (let i = 0; i < RELATIONS.length; i++) {

            const relation = RELATIONS[i];

            await queryInterface.addConstraint(
                relation.table,
                {
                    fields: [relation.column],
                    type: 'foreign key',
                    name: `fk_uuid_${i}_${relation.table}`,
                    references: {
                        table: relation.parent,
                        field: 'id'
                    },
                    onUpdate: 'CASCADE',
                    onDelete: 'RESTRICT'
                }
            );
        }

        console.log('UUID migration completed successfully.');
    },

    async down(queryInterface, Sequelize) {

        const db = queryInterface.sequelize;

        // 1. Verify rollback is safe
        for (const table of TABLES) {

            const [result] = await db.query(`
                SELECT COUNT(*) AS total
                FROM ${q(table)}
                WHERE ${q('legacy_id')} IS NULL
            `);

            if (Number(result[0].total) !== 0) {
                throw new Error(
                    `Cannot rollback: new records exist in ${table}`
                );
            }
        }

        // 2. Drop UUID foreign-key constraints
        for (let i = 0; i < RELATIONS.length; i++) {

            const relation = RELATIONS[i];

            await db.query(`
                ALTER TABLE ${q(relation.table)}
                DROP FOREIGN KEY ${q(
                    `fk_uuid_${i}_${relation.table}`
                )}
            `);
        }

        // 3. Verify old FK values exist
        for (const relation of RELATIONS) {

            const [result] = await db.query(`
                SELECT COUNT(*) AS total
                FROM ${q(relation.table)}
                WHERE ${q(`legacy_${relation.column}`)} IS NULL
            `);

            if (Number(result[0].total) !== 0) {
                throw new Error(
                    `Cannot rollback FK: ${relation.table}.${relation.column}`
                );
            }
        }

        // 4. Restore integer primary keys
        for (const table of TABLES) {

            await db.query(`
                ALTER TABLE ${q(table)}
                DROP PRIMARY KEY
            `);

            await queryInterface.renameColumn(
                table,
                'id',
                'uuid_id'
            );

            await queryInterface.renameColumn(
                table,
                'legacy_id',
                'id'
            );

            await queryInterface.changeColumn(
                table,
                'id',
                {
                    type: Sequelize.INTEGER,
                    allowNull: false
                }
            );

            await queryInterface.addConstraint(table, {
                fields: ['id'],
                type: 'primary key'
            });

            await db.query(`
                ALTER TABLE ${q(table)}
                MODIFY COLUMN ${q('id')}
                INT NOT NULL AUTO_INCREMENT
            `);

            await queryInterface.removeColumn(
                table,
                'uuid_id'
            );
        }

        // 5. Restore integer foreign keys
        for (const relation of RELATIONS) {

            await queryInterface.renameColumn(
                relation.table,
                relation.column,
                `uuid_${relation.column}`
            );

            await queryInterface.renameColumn(
                relation.table,
                `legacy_${relation.column}`,
                relation.column
            );

            await queryInterface.changeColumn(
                relation.table,
                relation.column,
                {
                    type: Sequelize.INTEGER,
                    allowNull: false
                }
            );
        }

        // 6. Restore old foreign-key constraints
        for (let i = 0; i < RELATIONS.length; i++) {

            const relation = RELATIONS[i];

            await queryInterface.addConstraint(
                relation.table,
                {
                    fields: [relation.column],
                    type: 'foreign key',
                    name: `fk_rollback_${i}`,
                    references: {
                        table: relation.parent,
                        field: 'id'
                    },
                    onUpdate: 'CASCADE',
                    onDelete: 'RESTRICT'
                }
            );

            await queryInterface.removeColumn(
                relation.table,
                `uuid_${relation.column}`
            );
        }

        console.log('UUID rollback completed.');
    }
};