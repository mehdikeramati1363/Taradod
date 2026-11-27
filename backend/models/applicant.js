'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {

  class Applicant extends Model {

    static associate(models) {

      Applicant.hasMany(models.Vehicle, {
        foreignKey: "applicant_id",
        as: "vehicles"
      });

      Applicant.hasMany(models.Document, {
        foreignKey: "applicant_id",
        as: "documents"
      });

      Applicant.hasMany(models.Equipment, {
        foreignKey: "applicant_id",
        as: "equipments"
      });

      Applicant.hasMany(models.AccessCard, {
        foreignKey: "applicant_id",
        as: "cards"
      });

      Applicant.hasMany(models.Approval, {
        foreignKey: "applicant_id",
        as: "approvals"
      });

      Applicant.hasMany(models.GateLog, {
        foreignKey: "applicant_id",
        as: "gate_logs"
      });

    }

  }

  Applicant.init({

    firstname: {
      type: DataTypes.STRING,
      allowNull: false
    },

    lastname: {
      type: DataTypes.STRING,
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

    residence: {
      type: DataTypes.STRING,
      allowNull: true
    }

  }, {

    sequelize,

    modelName: "Applicant",

    tableName: "applicants"

  });

  return Applicant;

};