'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {

  async up(queryInterface, Sequelize) {

    await queryInterface.createTable('documents', {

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

      file_name: Sequelize.STRING,

      file_path: Sequelize.STRING,

      file_type: Sequelize.STRING,

      file_size: Sequelize.INTEGER,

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

    await queryInterface.dropTable('documents');

  }

};
