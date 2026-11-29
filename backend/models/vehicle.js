
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {

    class Vehicle extends Model {

        static associate(models) {

            // خودرو در صورت تخصیص فردی به یک شخص متصل می‌شود
            Vehicle.belongsTo(models.Person, {
                foreignKey: 'assigned_person_id',
                as: 'assignedPerson',
                constraints: false
            });

        }

    }

    Vehicle.init({

        group_uuid: {
            type: DataTypes.UUID,
            allowNull: false
        },

        car_type: {
            type: DataTypes.STRING,
            allowNull: false
        },

        plate: {
            type: DataTypes.STRING,
            allowNull: false
        },

        chassis: {
            type: DataTypes.STRING,
            allowNull: true
        },

        color: {
            type: DataTypes.STRING,
            allowNull: true
        },

        model: {
            type: DataTypes.STRING,
            allowNull: true
        },

        photo: {
            type: DataTypes.STRING,
            allowNull: true
        },

        assignment_type: {
            type: DataTypes.ENUM('group', 'person'),
            allowNull: false,
            defaultValue: 'group'
        },

        assigned_person_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        }

    }, {

        sequelize,
        modelName: 'Vehicle',
        tableName: 'vehicles',
        timestamps: true

    });

    return Vehicle;

};
