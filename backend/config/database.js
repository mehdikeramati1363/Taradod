const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(
    "tairport",
    "tairport",
    "12345678",
    {
        host: "192.168.133.201",
        port: 3306,
        dialect: "mysql",

        dialectOptions: {
            connectTimeout: 60000
        },

        logging: console.log
    }
);

module.exports = sequelize;