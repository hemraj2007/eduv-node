const mongoose = require("mongoose");

const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true },
    roleId: { type: Number, default: 1 },
    mobile: { type: String, trim: true },
    gender: { type: String },
    dob: { type: String },
    address: { type: String},
    city: { type: String},
    pincode: { type: String},
    country: { type: String },
    state: { type: String },
    githubUrl: { type: String },
    linkedinUrl: { type: String },
    accountOn: { type: String }, // Comma separated text: e.g. facebook, github
    hobbies: [{ type: String }], // Multiple hobbies as array
    documents: [{ type: String }], // Multiple PDF document paths
    status: { type: String,default:'Y'},
    image:{type:String},
   
    createdAt:{type:Date,default:Date.now}

  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
