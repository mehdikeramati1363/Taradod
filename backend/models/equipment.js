
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {

    class Equipment extends Model {

        static associate(models) {

            // هر تجهیز متعلق به یک درخواست است
            Equipment.belongsTo(models.Request, {
                foreignKey: "request_id",
                as: "request"
            });

            // مالکیت تجهیزات بر اساس group_uuid است.
            // فعلاً ارتباط مستقیم با Person تعریف نمی‌شود.

        }

    }

    Equipment.init({

        // شناسه گروه پرسنلی
        group_uuid: {
            type: DataTypes.UUID,
            allowNull: false
        },

        // شناسه درخواست
        request_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

        // عنوان تجهیز
        title: {
            type: DataTypes.STRING,
            allowNull: false
        },

        // تعداد
        quantity: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

        // توضیحات
        description: {
            type: DataTypes.TEXT,
            allowNull: true
        }

    }, {

        sequelize,
        modelName: "Equipment",
        tableName: "equipments",
        freezeTableName: true

    });

    return Equipment;

};
