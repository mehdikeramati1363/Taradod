module.exports = (sequelize, DataTypes) => {

    const Permission = sequelize.define(
        "Permission",
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },

            username: {
                type: DataTypes.STRING,
                allowNull: false,
            },

            password: {
                type: DataTypes.STRING,
                allowNull: false,
            },

            role: {
                type: DataTypes.STRING,
                allowNull: false,
                defaultValue: "user",
            },

            is_active: {
                type: DataTypes.BOOLEAN,
                defaultValue: true,
            },
        },
        {
            tableName: "permissions",
            timestamps: true,
        }
    );

    return Permission;
};