'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Approval extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Approval.init({
    applicant_id: DataTypes.INTEGER,
    department: DataTypes.STRING,
    approved_by: DataTypes.INTEGER,
    status: DataTypes.STRING,
    description: DataTypes.TEXT,
    approved_at: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'Approval',
  });
  return Approval;
};