
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {

    class Equipment extends Model {

        static associate(models) {
            // ارتباط تجهیزات با گروه از طریق group_uuid
        }

    }

    Equipment.init({

        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        group_uuid: {
            type: DataTypes.UUID,
            allowNull: true
        },

        applicant_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },

        person_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        },

        title: {
            type: DataTypes.STRING(255),
            allowNull: true
        },

        quantity: {
            type: DataTypes.INTEGER,
            allowNull: true,
            defaultValue: 1,
            validate: {
                min: 1
            }
        },

        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },

        // مسیر تصویر تجهیزات
        photo: {
            type: DataTypes.STRING(255),
            allowNull: true,
            defaultValue: null
        }

    }, {

        sequelize,
        modelName: 'Equipment',
        tableName: 'equipments',
        freezeTableName: true,
        timestamps: true

    });

    return Equipment;

};
