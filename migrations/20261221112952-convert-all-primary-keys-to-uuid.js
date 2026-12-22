'use strict';

/** @type {import('sequelize-cli').Migration} */

console.log('migration file');

const TABLES = [
    'users',
    'categories',
    'products',
    'orders',
    'addresses',
    'cart'
];

const RELATIONS = [
  { table: 'orders', column: 'user_id', parent: 'users' },
  { table: 'products', column: 'category_id', parent: 'categories' },
  { table: 'orders', column: 'address_id', parent: 'addresses' },
  { table: 'addresses', column: 'user_id', parent: 'users' },
  { table: 'cart', column: 'user_id', parent: 'users' },
  { table: 'cart', column: 'product_id', parent: 'products' }
];

const q = name => `\`${name.replace(/`/g, '``')}\``;

module.exports = {
  async up(queryInterface, Sequelize) {
    const sequelize = queryInterface.sequelize;

    // 1. Validate tables and columns exist and no temporary columns remain
    for (const table of TABLES) {
      const description = await queryInterface.describeTable(table);
      if (!description.id) {
        throw new Error(`Missing primary key id in ${table}`);
      }
      if (description.__new_uuid_id || description.legacy_id) {
        throw new Error(`Temporary or legacy column already exists in ${table}`);
      }
    }

    for (const relation of RELATIONS) {
      const description = await queryInterface.describeTable(relation.table);
      if (!description[relation.column]) {
        throw new Error(`Missing ${relation.column} in ${relation.table}`);
      }
      if (description[`__new_uuid_${relation.column}`] || description[`legacy_${relation.column}`]) {
        throw new Error(`Temporary or legacy FK column already exists: ${relation.table}.${relation.column}`);
      }
    }

    // 2. Add temporary UUID primary-key columns
    for (const table of TABLES) {
      await queryInterface.addColumn(table, '__new_uuid_id', {
        type: Sequelize.UUID,
        allowNull: true
      });
    }

    // 3. Add temporary UUID foreign-key columns
    for (const relation of RELATIONS) {
      await queryInterface.addColumn(relation.table, `__new_uuid_${relation.column}`, {
        type: Sequelize.UUID,
        allowNull: true
      });
    }

    // 4. Generate UUIDs for existing primary-key records
    for (const table of TABLES) {
      await sequelize.query(`UPDATE ${q(table)} SET __new_uuid_id = UUID()`);
    }

    // 5. Map existing integer foreign keys to UUID foreign keys
    for (const relation of RELATIONS) {
      await sequelize.query(`
        UPDATE ${q(relation.table)} AS child
        INNER JOIN ${q(relation.parent)} AS parent
          ON child.${q(relation.column)} = parent.${q('id')}
        SET child.${q(`__new_uuid_${relation.column}`)} = parent.${q('__new_uuid_id')}
      `);

      const [invalid] = await sequelize.query(`
        SELECT COUNT(*) AS total
        FROM ${q(relation.table)}
        WHERE ${q(relation.column)} IS NOT NULL
          AND ${q(`__new_uuid_${relation.column}`)} IS NULL
      `);
      if (Number(invalid[0].total) !== 0) {
        throw new Error(`Invalid foreign-key mapping: ${relation.table}.${relation.column}`);
      }
    }

    // 6. Verify UUID generation & uniqueness
    for (const table of TABLES) {
      const [invalid] = await sequelize.query(`
        SELECT COUNT(*) AS total FROM ${q(table)} WHERE ${q('__new_uuid_id')} IS NULL
      `);
      if (Number(invalid[0].total) !== 0) {
        throw new Error(`UUID generation failed for ${table}`);
      }

      const [duplicates] = await sequelize.query(`
        SELECT COUNT(*) AS total FROM (
          SELECT ${q('__new_uuid_id')}
          FROM ${q(table)}
          GROUP BY ${q('__new_uuid_id')}
          HAVING COUNT(*) > 1
        ) AS duplicate_ids
      `);
      if (Number(duplicates[0].total) !== 0) {
        throw new Error(`Duplicate UUID found in ${table}`);
      }
    }

    // 7. Discover and remove existing FK constraints
    const [constraints] = await sequelize.query(`
      SELECT TABLE_NAME, COLUMN_NAME, CONSTRAINT_NAME
      FROM information_schema.KEY_COLUMN_USAGE
      WHERE TABLE_SCHEMA = DATABASE()
        AND REFERENCED_TABLE_NAME IS NOT NULL
    `);

    const targetRelations = RELATIONS.map(r => `${r.table}.${r.column}`);
    for (const fk of constraints) {
      if (targetRelations.includes(`${fk.TABLE_NAME}.${fk.COLUMN_NAME}`)) {
        await sequelize.query(`
          ALTER TABLE ${q(fk.TABLE_NAME)} DROP FOREIGN KEY ${q(fk.CONSTRAINT_NAME)}
        `);
      }
    }

    // 8. Replace existing primary keys (FIX: strip AUTO_INCREMENT before DROP PRIMARY KEY)
    for (const table of TABLES) {
      await queryInterface.changeColumn(table, 'id', {
        type: Sequelize.INTEGER,
        allowNull: false,
        autoIncrement: false
      });

      await sequelize.query(`ALTER TABLE ${q(table)} DROP PRIMARY KEY`);

      await queryInterface.renameColumn(table, 'id', 'legacy_id');
      await queryInterface.renameColumn(table, '__new_uuid_id', 'id');

      await queryInterface.changeColumn(table, 'id', {
        type: Sequelize.UUID,
        allowNull: false
      });

      await queryInterface.addConstraint(table, {
        fields: ['id'],
        type: 'primary key',
        name: `pk_${table.toLowerCase()}_uuid`
      });
    }

    // 9. Replace foreign-key columns
    for (const relation of RELATIONS) {
      // Drop old integer FK index if one was left behind by MySQL
      await queryInterface.renameColumn(relation.table, relation.column, `legacy_${relation.column}`);
      await queryInterface.renameColumn(relation.table, `__new_uuid_${relation.column}`, relation.column);

      await queryInterface.changeColumn(relation.table, relation.column, {
        type: Sequelize.UUID,
        allowNull: relation.allowNull
      });
    }

    // 10. Create new UUID foreign-key constraints
    for (let i = 0; i < RELATIONS.length; i++) {
      const relation = RELATIONS[i];
      await queryInterface.addConstraint(relation.table, {
        fields: [relation.column],
        type: 'foreign key',
        name: `fk_uuid_${relation.table.toLowerCase()}_${relation.column}_${i}`,
        references: {
          table: relation.parent,
          field: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: relation.onDelete
      });
    }

    console.log('UUID migration completed.');
  },

  async down(queryInterface, Sequelize) {
    const sequelize = queryInterface.sequelize;

    // 1. Ensure rollback is safe (no new rows added without legacy_id)
    for (const table of TABLES) {
      const [rows] = await sequelize.query(`
        SELECT COUNT(*) AS total FROM ${q(table)} WHERE ${q('legacy_id')} IS NULL
      `);
      if (Number(rows[0].total) !== 0) {
        throw new Error(`Cannot rollback: new records exist in ${table}.`);
      }
    }

    // 2. Remove UUID foreign-key constraints
    const [constraints] = await sequelize.query(`
      SELECT TABLE_NAME, CONSTRAINT_NAME
      FROM information_schema.KEY_COLUMN_USAGE
      WHERE TABLE_SCHEMA = DATABASE()
        AND REFERENCED_TABLE_NAME IS NOT NULL
    `);

    for (const fk of constraints) {
      if (
        RELATIONS.some(r => r.table === fk.TABLE_NAME) &&
        fk.CONSTRAINT_NAME.startsWith('fk_uuid_')
      ) {
        await sequelize.query(`
          ALTER TABLE ${q(fk.TABLE_NAME)} DROP FOREIGN KEY ${q(fk.CONSTRAINT_NAME)}
        `);
      }
    }

    // 3. Ensure no new FK associations were created post-migration
    for (const relation of RELATIONS) {
      const [rows] = await sequelize.query(`
        SELECT COUNT(*) AS total
        FROM ${q(relation.table)}
        WHERE ${q(`legacy_${relation.column}`)} IS NULL
          AND ${q(relation.column)} IS NOT NULL
      `);
      if (Number(rows[0].total) !== 0) {
        throw new Error(`Cannot rollback: new FK values in ${relation.table}.${relation.column}`);
      }
    }

    // 4. Restore integer primary keys (FIX: add PRIMARY KEY before AUTO_INCREMENT)
    for (const table of TABLES) {
      await sequelize.query(`ALTER TABLE ${q(table)} DROP PRIMARY KEY`);

      await queryInterface.renameColumn(table, 'id', 'uuid_id');
      await queryInterface.renameColumn(table, 'legacy_id', 'id');

      await queryInterface.changeColumn(table, 'id', {
        type: Sequelize.INTEGER,
        allowNull: false
      });

      await queryInterface.addConstraint(table, {
        fields: ['id'],
        type: 'primary key'
      });

      await queryInterface.changeColumn(table, 'id', {
        type: Sequelize.INTEGER,
        allowNull: false,
        autoIncrement: true
      });

      await queryInterface.removeColumn(table, 'uuid_id');
      console.log('rename column datatype');
    }

    // 5. Restore integer foreign keys
    for (const relation of RELATIONS) {
      await queryInterface.renameColumn(relation.table, relation.column, `uuid_${relation.column}`);
      await queryInterface.renameColumn(relation.table, `legacy_${relation.column}`, relation.column);

      await queryInterface.changeColumn(relation.table, relation.column, {
        type: Sequelize.INTEGER,
        allowNull: relation.allowNull
      });
    }

    // 6. Restore integer foreign-key constraints
    for (let i = 0; i < RELATIONS.length; i++) {
      const relation = RELATIONS[i];
      await queryInterface.addConstraint(relation.table, {
        fields: [relation.column],
        type: 'foreign key',
        name: `fk_rollback_${i}`,
        references: {
          table: relation.parent,
          field: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: relation.onDelete
      });
    }

    // 7. Remove temporary UUID foreign-key columns
    for (const relation of RELATIONS) {
      await queryInterface.removeColumn(relation.table, `uuid_${relation.column}`);
    }

    console.log('UUID rollback completed.');
  }
};
