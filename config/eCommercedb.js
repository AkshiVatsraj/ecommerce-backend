const {Sequelize} = require("sequelize");

const sequelize = new Sequelize(
    "ecom_seqdb",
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
//             "create DATABASE if not exists ecom_seqdb"
//         );
//         console.log('db created');
//     } catch (error) {
//         console.log(error);
//     }
// }

// createDatabase();