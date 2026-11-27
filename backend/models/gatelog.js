'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {

  class GateLog extends Model {

    static associate(models) {

      GateLog.belongsTo(models.Person, {
        foreignKey: "person_id",
        as: "person"
      });

    }

  }

  GateLog.init({

    person_id: DataTypes.INTEGER,

    gate_name: DataTypes.STRING,

    device_serial: DataTypes.STRING,

    entry_time: DataTypes.DATE,

    result: DataTypes.STRING,

    description: DataTypes.TEXT

  }, {

    sequelize,

    modelName: 'GateLog',

    tableName: 'gatelogs'

  });

  return GateLog;

};