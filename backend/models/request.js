'use strict';

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {

    class Request extends Model {

        static associate(models) {

            // هر درخواست متعلق به یک کاربر است
            Request.belongsTo(models.User, {
                foreignKey: "user_id",
                as: "user"
            });

            // هر درخواست چند شخص دارد
            Request.hasMany(models.Person, {
                foreignKey: "request_id",
                as: "persons"
            });

            // هر درخواست چند خودرو دارد
            Request.hasMany(models.Vehicle, {
                foreignKey: "request_id",
                as: "vehicles"
            });

            // هر درخواست چند تجهیز دارد
            Request.hasMany(models.Equipment, {
                foreignKey: "request_id",
                as: "equipments"
            });

        }

    }

    Request.init({

        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

     group_uuid: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    allowNull: false
},

       request_no: {
    type: DataTypes.STRING,
    unique: true
},

       status: {
    type: DataTypes.ENUM(
        "Draft",
        "Pending",
        "Approved",
        "Rejected",
        "Cancelled"
    ),
    defaultValue: "Draft"
},
request_date: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
},

start_date: {
    type: DataTypes.DATE
},

expire_date: {
    type: DataTypes.DATE
},
        description: {
            type: DataTypes.TEXT
        }

    }, {

        sequelize,
        modelName: "Request",
        tableName: "requests"

    });

    return Request;

};