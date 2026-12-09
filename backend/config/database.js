const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(
    "tairport",
    "tairport",
    "12345678",
    {
        host: "127.0.0.1",
        port: 3306,
        dialect: "mysql",

        dialectOptions: {
            connectTimeout: 60000
        },

        logging: console.log
    }
);

module.exports = sequelize;