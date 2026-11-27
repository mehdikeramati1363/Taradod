'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Vehicles', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      applicant_id: {
        type: Sequelize.INTEGER
      },
      person_id: {
    type: Sequelize.INTEGER,
    allowNull: false,
    references: {
        model: "persons",
        key: "id"
    },
    onUpdate: "CASCADE",
    onDelete: "CASCADE"
},
      car_type: {
        type: Sequelize.STRING
      },
      plate: {
        type: Sequelize.STRING
      },
      chassis: {
        type: Sequelize.STRING
      },
      color: {
        type: Sequelize.STRING
      },
      model: {
        type: Sequelize.STRING
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Vehicles');
  }
};