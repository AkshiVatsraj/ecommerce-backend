const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(
    "sequelizedb",
    "root",
    "admin",
    {
        host: "localhost",
        dialect: "mysql",
        logging: false
    }
);

module.exports = sequelize;


// const sequelize = new Sequelize(
//     "",
//     "root",
//     "admin",
//     {
//         host: "localhost",
//         dialect: "mysql"
//     }
// );

// async function createDatabase() {
//     try {
//         await sequelize.query(
//             "create DATABASE if not exists sequelizedb"
//         );
//         console.log('db created');
//     } catch (error) {
//         console.log(error);
//     }
// }

// createDatabase();