'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class AccessCard extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  AccessCard.init({
    applicant_id: DataTypes.INTEGER,
    card_number: DataTypes.STRING,
    barcode: DataTypes.STRING,
    issue_date: DataTypes.DATE,
    expire_date: DataTypes.DATE,
    status: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'AccessCard',
  });
  return AccessCard;
};