'use strict';

module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn(
      "orders",
      "invoice",
      {
        type: Sequelize.STRING,
        after: "is_active"
      }
    )
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn(
      'orders',
      'invoice'
    )
  }
};
