const jwt = require("jsonwebtoken");
const dev = require("dotenv");

//validate token
async function validateToken(req, res, next){
    let jwtSecretKey = process.env.JWT_SECRET_KEY;
    try {
        const token = req.headers['authorization'].split(' ')[1];
        const verified = jwt.verify(token, jwtSecretKey);
        if (verified) {
            //return res.send("Successfully Verified");     
            next();      
        } else {
            // Access Denied
            return await res.status(401).send({ error: "InvalidToken!" });
        }
    } catch (error) {
        //console.log(error);
        return await res.status(401).send({ error: "InvalidToken!" });
    }
}
module.exports = {
   validateToken
};