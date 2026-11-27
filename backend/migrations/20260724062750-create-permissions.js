'use strict';

module.exports = {

  async up(queryInterface, Sequelize) {

    await queryInterface.createTable("permissions", {

      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true
      },

      username: {
        type: Sequelize.STRING,
        allowNull: false
      },

      password: {
        type: Sequelize.STRING,
        allowNull: false
      },

      role: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: "user"
      },

      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },

      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },

      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }

    });

  },

  async down(queryInterface) {

    await queryInterface.dropTable("permissions");

  }

};