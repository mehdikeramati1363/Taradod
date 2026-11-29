
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {

    class Person extends Model {

        static associate(models) {

            // =====================================
            // ارتباط با درخواست
            // =====================================

         Person.belongsTo(models.Request, {
    foreignKey: {
        name: "request_id",
        allowNull: true
    },
    as: "request"
});

// =====================================
// ارتباط با خودروهای اختصاص‌یافته به شخص
// =====================================
/* 
Person.hasMany(models.Vehicle, {
    foreignKey: 'assigned_person_id',
    as: 'assignedVehicles',
    constraints: false
}); */
            // =====================================
            // ارتباط با اعضای گروه
            // ارتباط از طریق group_uuid
            // =====================================

            Person.belongsTo(models.Person, {
                foreignKey: 'group_uuid',
                targetKey: 'group_uuid',
                as: 'group',
                constraints: false
            });


            // =====================================
            // ارتباط با مدارک شخص
            // =====================================

            Person.hasMany(models.Document, {
                foreignKey: 'person_id',
                as: 'documents'
            });


            // =====================================
            // ارتباط با کارت تردد
            // =====================================

            Person.hasMany(models.AccessCard, {
                foreignKey: 'person_id',
                as: 'cards'
            });


            // =====================================
            // ارتباط با تأییدیه‌ها
            // =====================================

            Person.hasMany(models.Approval, {
                foreignKey: 'person_id',
                as: 'approvals'
            });


            // =====================================
            // ارتباط با سوابق تردد گیت
            // =====================================

            Person.hasMany(models.GateLog, {
                foreignKey: 'person_id',
                as: 'gate_logs'
            });

        }

    }


    // =====================================
    // تعریف فیلدهای جدول persons
    // =====================================

    Person.init({

        firstname: {
            type: DataTypes.STRING,
            allowNull: false
        },

        lastname: {
            type: DataTypes.STRING,
            allowNull: false
        },

        is_leader: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },

request_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: null
},

group_uuid: {
    type: DataTypes.UUID,
    allowNull: false
},
        fathername: {
            type: DataTypes.STRING,
            allowNull: true
        },

        national_code: {
            type: DataTypes.STRING,
            allowNull: true,
            unique: true
        },

        nationality: {
            type: DataTypes.STRING,
            allowNull: true
        },

        religion: {
            type: DataTypes.STRING,
            allowNull: true
        },

        education: {
            type: DataTypes.STRING,
            allowNull: true
        },

        birth_date: {
            type: DataTypes.STRING,
            allowNull: true
        },

        postal_code: {
            type: DataTypes.STRING,
            allowNull: true
        },

        workplace: {
            type: DataTypes.STRING,
            allowNull: true
        },

        residence: {
            type: DataTypes.STRING,
            allowNull: true
        },

        photo: {
            type: DataTypes.STRING,
            allowNull: true
        }

    }, {

        sequelize,

        modelName: 'Person',

        tableName: 'persons',

        timestamps: true
//======================
    });
console.log(
    "PERSON REQUEST_ID MODEL:",
    Person.rawAttributes.request_id.allowNull
);
//======================
    return Person;

};
