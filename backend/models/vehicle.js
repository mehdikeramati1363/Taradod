
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {

    class Vehicle extends Model {

        static associate(models) {

            // ارتباط با درخواست
            Vehicle.belongsTo(models.Request, {
                foreignKey: "request_id",
                as: "request"
            });

            // ارتباط با شخص مسئول خودرو
          Vehicle.belongsTo(models.Person, {
    foreignKey: "assigned_person_id",
    as: "assignedPerson",
    constraints: false
});

        }

    }

    Vehicle.init({

        // شناسه گروه پرسنلی
        group_uuid: {
            type: DataTypes.UUID,
            allowNull: false
        },

        // شناسه درخواست
        request_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: "requests",
                key: "id"
            }
        },

        // نوع خودرو
        car_type: {
            type: DataTypes.STRING,
            allowNull: false
        },

        // شماره پلاک
        plate: {
            type: DataTypes.STRING,
            allowNull: false
        },

        // شماره شاسی
        chassis: {
            type: DataTypes.STRING,
            allowNull: true
        },

        // رنگ خودرو
        color: {
            type: DataTypes.STRING,
            allowNull: true
        },

        // مدل خودرو
        model: {
            type: DataTypes.STRING,
            allowNull: true
        },

        // تصویر خودرو
        photo: {
            type: DataTypes.STRING,
            allowNull: true
        },

        // نوع تخصیص خودرو
        assignment_type: {
            type: DataTypes.ENUM("group", "person"),
            allowNull: false,
            defaultValue: "group"
        },

        // شخص اختصاص‌یافته به خودرو
        assigned_person_id: {
            type: DataTypes.INTEGER,
            allowNull: true
        }

    }, {

        sequelize,
        modelName: "Vehicle",
        tableName: "vehicles",
        timestamps: true

    });

    return Vehicle;

};
