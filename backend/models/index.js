
'use strict';

const fs = require('fs');
const path = require('path');
const Sequelize = require('sequelize');
const process = require('process');

const basename = path.basename(__filename);
const env = process.env.NODE_ENV || 'development';
const config = require(path.join(__dirname, '../config/config.json'))[env];

const db = {};

const sequelizeOptions = {
    ...config,

    // مدیریت اتصال‌های دیتابیس
    pool: {
        max: 10,
        min: 0,
        acquire: 30000,
        idle: 10000,
        evict: 1000,
        ...(config.pool || {})
    },

    // جلوگیری از چاپ رمز عبور در SQL log
    logging: false
};

let sequelize;

if (config.use_env_variable) {
    sequelize = new Sequelize(
        process.env[config.use_env_variable],
        sequelizeOptions
    );
} else {
    sequelize = new Sequelize(
        config.database,
        config.username,
        config.password,
        sequelizeOptions
    );
}

console.log('DATABASE CONFIG:', {
    database: config.database,
    username: config.username,
    host: config.host,
    port: config.port,
    dialect: config.dialect,
    env
});

// بارگذاری مدل‌ها
fs.readdirSync(__dirname)
    .filter(file =>
        file.indexOf('.') !== 0 &&
        file !== basename &&
        file.slice(-3) === '.js' &&
        !file.endsWith('.test.js')
    )
    .forEach(file => {
        const model = require(path.join(__dirname, file))(
            sequelize,
            Sequelize.DataTypes
        );

        db[model.name] = model;
        console.log(`MODEL LOADED: ${model.name}`);
    });

// اجرای Association ها
Object.keys(db).forEach(modelName => {
    if (typeof db[modelName].associate === 'function') {
        db[modelName].associate(db);
    }
});

// بررسی مدل‌ها
console.log('\nLOADED MODELS:', Object.keys(db));

console.log('PERSON:', db.Person?.name);
console.log('VEHICLE:', db.Vehicle?.name);
console.log('EQUIPMENT:', db.Equipment?.name);

// خروجی Sequelize
db.sequelize = sequelize;


module.exports = db;
