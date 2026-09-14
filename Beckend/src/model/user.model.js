const mongoose = require("mongoose")

 const userSchema = new mongoose.Schema({
    username:{
        type : String,
        unique: [true, "user already taken"],
        required : true
    },

    email : {
        type : String,
        unique: [true, "Account already exist with this email adress"],
        required : true
    },

    password : {
        type : String,
        required : true
    },
    careerContext: {
        type: String,
        default: "",
        maxlength: 3000
    }
 }, { timestamps: true })

 const userModel = mongoose.model("user", userSchema)

 module.exports = userModel
