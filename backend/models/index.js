/* 'use strict';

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
  sequelize = new Sequelize(process.env[config.use_env_variable], config);
} else {
  sequelize = new Sequelize(config.database, config.username, config.password, config);
}

fs
  .readdirSync(__dirname)
  .filter(file => {
    return (
      file.indexOf('.') !== 0 &&
      file !== basename &&
      file.slice(-3) === '.js' &&
      file.indexOf('.test.js') === -1
    );
  })
  .forEach(file => {
    const model = require(path.join(__dirname, file))(sequelize, Sequelize.DataTypes);
    db[model.name] = model;
  });

Object.keys(db).forEach(modelName => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});
//========================

console.log("LOADED MODELS:", Object.keys(db));

console.log(
    "VEHICLE ASSOCIATIONS:",
    db.Vehicle?.associations
        ? Object.keys(db.Vehicle.associations)
        : "Vehicle associations not found"
);

//========================
db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
 */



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
// بارگذاری مدل‌ها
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
    });

// =====================================
// اجرای Association ها
// =====================================

Object.keys(db).forEach(modelName => {
    if (db[modelName].associate) {
        db[modelName].associate(db);
    }
});

// =====================================
// بررسی نهایی مدل Person
// =====================================

console.log('\n========== PERSON MODEL CHECK ==========');

console.log('LOADED MODELS:', Object.keys(db));

console.log('PERSON MODEL:', db.Person?.name);

console.log('PERSON REQUEST_ID:', {
    exists: !!db.Person?.rawAttributes?.request_id,
    allowNull: db.Person?.rawAttributes?.request_id?.allowNull,
    defaultValue: db.Person?.rawAttributes?.request_id?.defaultValue
});

console.log(
    'PERSON REQUEST ASSOCIATION:',
    db.Person?.associations?.request?.foreignKey
);

console.log(
    'PERSON ASSOCIATIONS:',
    db.Person?.associations
        ? Object.keys(db.Person.associations)
        : []
);

console.log('========================================\n');

// =====================================
// سایر تنظیمات
// =====================================

console.log(
    'VEHICLE ASSOCIATIONS:',
    db.Vehicle?.associations
        ? Object.keys(db.Vehicle.associations)
        : 'Vehicle associations not found'
);

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
