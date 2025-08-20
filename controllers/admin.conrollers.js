const bcrypt = require('bcryptjs');

const jwt = require("jsonwebtoken");
const User = require("../models/user.models");
const { StatusCodes } = require("http-status-codes");

module.exports.loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: "User not found",
      });
    }

    // 2. Check if the user is an admin
    if (user.roleId !== 2) {
      return res.status(StatusCodes.FORBIDDEN).json({
        success: false,
        message: "Access Denied! Admins Only.",
      });
    }

    // 3. Validate password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // 4. Generate token
    const token = jwt.sign(
      { userId: user._id, roleId: user.roleId, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // 5. Return token and user info
    return res.status(StatusCodes.OK).json({
      success: true,
      message: "Admin logged in successfully",
      token,
      data: {
        id: user._id,
        email: user.email,
        roleId: user.roleId,
      },
    });

  } catch (error) {
    console.error("Login error:", error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Server error",
    });
  }
};

module.exports.logoutAdmin = async (req, res) => {
  try {
    // You can optionally add token blacklisting logic here if needed

    return res.status(StatusCodes.OK).json({
      success: true,
      message: "Admin logged out successfully",
    });
  } catch (error) {
    console.error("Logout error:", error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Server error during logout",
    });
  }
};


