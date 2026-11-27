'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {

  async up(queryInterface, Sequelize) {

    await queryInterface.createTable('applicants', {

      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true
      },

      firstname: {
        type: Sequelize.STRING,
        allowNull: false
      },

      lastname: {
        type: Sequelize.STRING,
        allowNull: false
      },

      fathername: {
        type: Sequelize.STRING,
        allowNull: true
      },

      national_code: {
        type: Sequelize.STRING,
        allowNull: true
      },

      nationality: {
        type: Sequelize.STRING,
        allowNull: true
      },

      birth_date: {
        type: Sequelize.STRING,
        allowNull: true
      },

      religion: {
        type: Sequelize.STRING,
        allowNull: true
      },

      residence: {
        type: Sequelize.STRING,
        allowNull: true
      },

      car_type: {
        type: Sequelize.STRING,
        allowNull: true
      },

      plate: {
        type: Sequelize.STRING,
        allowNull: true
      },

      chassis: {
        type: Sequelize.STRING,
        allowNull: true
      },

      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },

      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }

    });

  },


  async down(queryInterface, Sequelize) {

    await queryInterface.dropTable('applicants');

  }

};