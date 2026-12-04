
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {

  async up(queryInterface, Sequelize) {

    // جدول محل‌های کار
    await queryInterface.createTable('work_locations', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },

      title: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true
      },

      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },

      created_at: {
        type: Sequelize.DATE,
        allowNull: false
      },

      updated_at: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // جدول اداره‌های مرتبط
    await queryInterface.createTable('related_departments', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },

      title: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true
      },

      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },

      created_at: {
        type: Sequelize.DATE,
        allowNull: false
      },

      updated_at: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // اضافه کردن محل کار به اشخاص
    await queryInterface.addColumn('persons', 'work_location_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'work_locations',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL'
    });

    // اضافه کردن اداره مرتبط به اشخاص
    await queryInterface.addColumn('persons', 'related_department_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'related_departments',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL'
    });

  },

  async down(queryInterface) {

    await queryInterface.removeColumn('persons', 'related_department_id');
    await queryInterface.removeColumn('persons', 'work_location_id');

    await queryInterface.dropTable('related_departments');
    await queryInterface.dropTable('work_locations');

  }

};
