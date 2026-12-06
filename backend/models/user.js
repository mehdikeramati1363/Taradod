
'use strict';

module.exports = (sequelize, DataTypes) => {
    const User = sequelize.define(
        "User",
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            fullname: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            username: {
                type: DataTypes.STRING,
                allowNull: false,
                unique: true,
            },
            email: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            mobile: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            password: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            role: {
                type: DataTypes.STRING,
                defaultValue: "user",
            },
            status: {
                type: DataTypes.BOOLEAN,
                defaultValue: true,
            },
            last_login: {
                type: DataTypes.DATE,
                allowNull: true,
            },
            remember_token: {
                type: DataTypes.STRING,
                allowNull: true,
            },
        },
        {
            tableName: "Users",
            timestamps: true,
        }
    );

    // ارتباط یک کاربر با چند شخص
    User.associate = (models) => {
        User.hasMany(models.Person, {
            foreignKey: 'user_id',
            as: 'persons',
            onUpdate: 'CASCADE',
            onDelete: 'RESTRICT'
        });
    };

    return User;
};
