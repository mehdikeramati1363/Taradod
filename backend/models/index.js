
'use strict';

const fs = require('fs');
const path = require('path');
const Sequelize = require('sequelize');
const process = require('process');

const basename = path.basename(__filename);
const env = process.env.NODE_ENV || 'development';
const config = require(__dirname + '/../config/config.json')[env];

const db = {};

let sequelize;

if (config.use_env_variable) {
    sequelize = new Sequelize(
        process.env[config.use_env_variable],
        config
    );
} else {
    sequelize = new Sequelize(
        config.database,
        config.username,
        config.password,
        config
    );
}

// =====================================
// بارگذاری تمام مدل‌ها
// =====================================

fs.readdirSync(__dirname)
    .filter(file => {
        return (
            file.indexOf('.') !== 0 &&
            file !== basename &&
            file.slice(-3) === '.js' &&
            file.indexOf('.test.js') === -1
        );
    })
    .forEach(file => {

        const model = require(path.join(__dirname, file))(
            sequelize,
            Sequelize.DataTypes
        );

        db[model.name] = model;

        console.log(`MODEL LOADED: ${model.name}`);
    });

// =====================================
// اجرای Association ها
// =====================================

Object.keys(db).forEach(modelName => {

    if (typeof db[modelName].associate === 'function') {
        db[modelName].associate(db);
    }

});

// =====================================
// بررسی مدل‌های اصلی
// =====================================

console.log('\n========== DATABASE MODEL CHECK ==========');

console.log('LOADED MODELS:', Object.keys(db));

// Person
console.log('\nPERSON MODEL:', db.Person?.name);

console.log('PERSON ATTRIBUTES:', db.Person
    ? Object.keys(db.Person.rawAttributes)
    : 'NOT FOUND'
);

console.log('PERSON ASSOCIATIONS:', db.Person?.associations
    ? Object.keys(db.Person.associations)
    : []
);

// Vehicle
console.log('\nVEHICLE MODEL:', db.Vehicle?.name);

console.log('VEHICLE ATTRIBUTES:', db.Vehicle
    ? Object.keys(db.Vehicle.rawAttributes)
    : 'NOT FOUND'
);

console.log('VEHICLE ASSOCIATIONS:', db.Vehicle?.associations
    ? Object.keys(db.Vehicle.associations)
    : []
);

// Equipment
console.log('\nEQUIPMENT MODEL:', db.Equipment?.name);

console.log('EQUIPMENT ATTRIBUTES:', db.Equipment
    ? Object.keys(db.Equipment.rawAttributes)
    : 'NOT FOUND'
);

console.log('EQUIPMENT ASSOCIATIONS:', db.Equipment?.associations
    ? Object.keys(db.Equipment.associations)
    : []);

// Sequelize
db.sequelize = sequelize;
db.Sequelize = Sequelize;

console.log('\n===========================================\n');

module.exports = db;
