'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {

    class Document extends Model {

        static associate(models) {

            Document.belongsTo(models.Person, {
                foreignKey: "person_id",
                as: "person"
            });

        }

    }

    Document.init({

        person_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

        file_name: {
            type: DataTypes.STRING,
            allowNull: false
        },

        file_path: {
            type: DataTypes.STRING,
            allowNull: false
        },

        file_type: {
            type: DataTypes.STRING
        },

        file_size: {
            type: DataTypes.INTEGER
        }

    }, {

        sequelize,
        modelName: "Document",
        tableName: "documents",
        freezeTableName: true

    });

    return Document;

};