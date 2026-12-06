
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {

    class Person extends Model {

        static associate(models) {

            // =====================================
         Person.belongsTo(models.User, {
    foreignKey: 'user_id',
    as: 'user'
});
            // =====================================

         Person.belongsTo(models.Request, {
    foreignKey: {
        name: "request_id",
        allowNull: true
    },
    as: "request"
});

// =====================================
// =====================================
// ارتباط با محل کار
// =====================================

Person.belongsTo(models.WorkLocation, {
    foreignKey: 'work_location_id',
    as: 'workLocation'
});

// =====================================




// =====================================

Person.belongsTo(models.RelatedDepartment, {
    foreignKey: 'related_department_id',
    as: 'relatedDepartment'
});
// =====================================
/* 
Person.hasMany(models.Vehicle, {
    foreignKey: 'assigned_person_id',
    as: 'assignedVehicles',
    constraints: false
}); */
            // =====================================
          


            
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


user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
        model: 'Users',
        key: 'id'
    }
},

        /***فیلد های اداره و محل کار */
work_location_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
        model: 'work_locations',
        key: 'id'
    }
},




/** */


user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
        model: 'Users',
        key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT'
},
/** */
related_department_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
        model: 'related_departments',
        key: 'id'
    }
},

        /** انتهای فیلد های اداره و محل کار*/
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
