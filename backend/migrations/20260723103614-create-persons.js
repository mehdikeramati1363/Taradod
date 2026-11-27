'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('persons', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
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
        type: Sequelize.STRING
      },
group_uuid: {
    type: Sequelize.STRING(36),
    allowNull: false
},
      national_code: {
        type: Sequelize.STRING,
        unique: true
      },

      nationality: Sequelize.STRING,

      religion: Sequelize.STRING,

      education: Sequelize.STRING,

      birth_date: Sequelize.STRING,

      residence: Sequelize.STRING,

      photo: Sequelize.STRING,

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

  async down(queryInterface) {
    await queryInterface.dropTable('persons');
  }
};