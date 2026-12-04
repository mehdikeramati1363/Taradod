
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    class RelatedDepartment extends Model {
        static associate(models) {
            RelatedDepartment.hasMany(models.Person, {
                foreignKey: 'related_department_id',
                as: 'persons'
            });
        }
    }

    RelatedDepartment.init({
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
        modelName: 'RelatedDepartment',
        tableName: 'related_departments',
        timestamps: true,
        underscored: true
    });

    return RelatedDepartment;
};
