'use strict';

module.exports = {

async up(queryInterface, Sequelize) {


await queryInterface.createTable('vehicles', {


id: {

type: Sequelize.INTEGER,

autoIncrement: true,

primaryKey: true

},


applicant_id: {

type: Sequelize.INTEGER,

allowNull:false,

references: {

model:'applicants',

key:'id'

},

onDelete:'CASCADE'

},


car_type: {

type: Sequelize.STRING

},


plate: {

type: Sequelize.STRING

},


chassis: {

type: Sequelize.STRING

},


color: {

type: Sequelize.STRING

},


model: {

type: Sequelize.STRING

},


createdAt: {

type: Sequelize.DATE,

allowNull:false

},


updatedAt: {

type: Sequelize.DATE,

allowNull:false

}


});


},


async down(queryInterface) {


await queryInterface.dropTable('vehicles');


}


};