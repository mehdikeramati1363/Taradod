
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class WorkLocation extends Model {
        static associate(models) {
            WorkLocation.hasMany(models.Person, {
                foreignKey: 'work_location_id',
                as: 'persons'
            });
        }
    }

    WorkLocation.init({
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false
        },

        title: {
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true
        },

        is_active: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
        }
    }, {
        sequelize,
        modelName: 'WorkLocation',
        tableName: 'work_locations',
        timestamps: true,
        underscored: true
    });

    return WorkLocation;
};
