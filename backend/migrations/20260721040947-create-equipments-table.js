'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {

  async up(queryInterface, Sequelize) {

    await queryInterface.createTable('equipments', {

      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true
      },

      applicant_id: {
        type: Sequelize.INTEGER,
        references: {
          model: 'applicants',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },

      title: Sequelize.STRING,

      quantity: Sequelize.INTEGER,

      description: Sequelize.TEXT,

      createdAt: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },

      updatedAt: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }

    });

  },

  async down(queryInterface) {

    await queryInterface.dropTable('equipments');

  }

};