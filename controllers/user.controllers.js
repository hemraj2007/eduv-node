const User = require("../models/user.models");

const bcrypt = require('bcryptjs');

const jwt = require("jsonwebtoken");
const { createPaginationResponse } = require("../middlewares/pagination");
const { sendWelcomeEmailForUserRegistration, sendUserUpdateEmail, sendUserStatusUpdateEmail, sendUserDeletionEmail } = require("../config/email");


const registerUser = async (req, res) => {
  try {
    console.log("", req.body);

    const {
      fullName,
      email,
      mobile,
      password,
      gender,
      dob,
      address,
      city,
      pincode,
      country,
      state,
      githubUrl,
      linkedinUrl,
      accountOn,
      hobbies
    } = req.body;

    // Validate required fields
    if (!fullName || !email || !mobile || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Process hobbies - ensure it's an array
    let hobbiesArray = [];
    if (hobbies) {
      hobbiesArray = Array.isArray(hobbies) ? hobbies : [hobbies];
    }

    // Create new user with all fields
    const newUser = new User({
      fullName,
      email,
      mobile,
      password: hashedPassword,
      roleId: 1,
      gender,
      dob,
      address,
      city,
      pincode,
      country,
      state,
      githubUrl,
      linkedinUrl,
      accountOn,
      hobbies: hobbiesArray,
      // Add image if uploaded
      image: req.files && req.files.image ? req.files.image[0].filename : undefined,
      // Add documents if uploaded
      documents: req.files && req.files.documents ? req.files.documents.map(file => file.filename) : []
    });

    await newUser.save();

    console.log(`Attempting to send email to: ${email} for user: ${fullName}`);
    // Send welcome email to the user
    const emailSent = await sendWelcomeEmailForUserRegistration(email, fullName, password, "EduV");

    res.status(201).json({ 
      message: "User registered successfully", 
      userId: newUser._id,
      emailSent: emailSent
    });

  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};







const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Create JWT token with the secret from .env
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET, // This was missing
      { expiresIn: '1h' }
    );

    return res.status(200).json({
      message: "Login successful",
      userdata: user,
      token // Make sure to send the token
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const getalluser = async (req, res) => {
  try {
    // Get total count of ALL users in database (including admins)
    const totalUsersInDB = await User.countDocuments({});

    // Check if pagination is requested
    if (req.hasPagination) {
      // Use pagination middleware data
      const { skip, limit, sort } = req.pagination;

      // Exclude users with roleId 2 and add pagination
      const data = await User.find({ roleId: { $ne: 2 } })
        .skip(skip)
        .limit(limit)
        .sort(sort);

      // Get total count of filtered users (excluding admins)
      const filteredUsers = await User.countDocuments({ roleId: { $ne: 2 } });

      // Create pagination response using middleware helper
      const response = createPaginationResponse(data, filteredUsers, req.pagination, totalUsersInDB);

      // Customize message based on results
      if (filteredUsers === 0) {
        response.message = "No users found";
      } else if (data.length === 0) {
        response.message = "No users found on this page";
      } else {
        response.message = `Showing ${response.pagination.showing.from} to ${response.pagination.showing.to} of ${totalUsersInDB} total users in database`;
      }

      res.status(200).json(response);
    } else {
      // Return all users without pagination
      const data = await User.find({ roleId: { $ne: 2 } })
        .sort({ createdAt: -1 }); // Sort by creation date, newest first

      const filteredUsers = await User.countDocuments({ roleId: { $ne: 2 } });

      res.status(200).json({
        success: true,
        message: filteredUsers === 0 ? "No users found" : `All ${filteredUsers} users fetched successfully (excluding admins) out of ${totalUsersInDB} total users in database`,
        data,
        totalUsers: filteredUsers,
        totalUsersInDB: totalUsersInDB
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch users",
      error: error.message,
    });
  }
};



const deleteuser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).send({ message: 'User not found' });
    }

    if (user.status === "Y") {
      return res.status(400).send({ message: 'Active users cannot be deleted' });
    }

    const deletedUser = await User.findByIdAndDelete(req.params.id).lean();

    if (deletedUser) {
      console.log(`Attempting to send deletion email to: ${deletedUser.email} for user: ${deletedUser.fullName}`);
      await sendUserDeletionEmail(deletedUser.email, deletedUser.fullName, "EduV");
    }

    res.send({ message: 'User deleted successfully' });

  } catch (err) {
    console.error("Error in deleteuser:", err);
    res.status(500).send({ message: 'Server error', error: err.message });
  }
};



const updateuserstatus = async (req, res) => {
  try {

    const { status } = req.body
    const newStatus = status == "N" ? 'Y' : "N"
    const docheck = await User.findOne({ _id: req.params.id });
    if (!docheck) {
      return res.status(404).json({
        status: 404,
        success: false,
        message: "User not found",
      });
    }
    const updatedUser = await User.findByIdAndUpdate(req.params.id, { status: newStatus }, { new: true }).lean();
    
    if (updatedUser) {
      console.log(`Attempting to send status update email to: ${updatedUser.email} for user: ${updatedUser.fullName}`);
      await sendUserStatusUpdateEmail(updatedUser.email, updatedUser.fullName, newStatus, "EduV");
    }

    return res.json({
      status: 200,
      success: true,
      message: "User status updated successfully",
      data: updatedUser,
    });

  } catch (err) {
    return res.status(400).json({
      status: 400,
      success: false,
      message: err.message,
    });
  }
};






const getuserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }
    res.status(200).json({
      success: true,
      message: "User fetched successfully",
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch user",
      error: error.message
    });
  }
};



const updateuser = async (req, res) => {
  try {
    const id = req.params.id;
    const existingUser = await User.findById(id);

    if (!existingUser) {
      return res.status(404).json({
        status: 404,
        success: false,
        message: "User not found",
      });
    }

    const updateData = {
      fullName: req.body.fullName,
      email: req.body.email,
      mobile: req.body.mobile,
      gender: req.body.gender,
      dob: req.body.dob,
      address: req.body.address,
      city: req.body.city,
      pincode: req.body.pincode,
      country: req.body.country,
      state: req.body.state,
      githubUrl: req.body.githubUrl,
      linkedinUrl: req.body.linkedinUrl,
      accountOn: req.body.accountOn
    };

    // Handle hobbies
    if (req.body.hobbies) {
      updateData.hobbies = Array.isArray(req.body.hobbies)
        ? req.body.hobbies
        : [req.body.hobbies];
    }

    // Handle profile image
    if (req.files && req.files.image) {
      updateData.image = req.files.image[0].filename;
    } else {
      updateData.image = existingUser.image;
    }

    // Handle documents — now default to empty array if nothing sent
    let newDocs = [];

    if (req.body.documents) {
      newDocs = Array.isArray(req.body.documents)
        ? req.body.documents
        : [req.body.documents];
    }

    if (req.files && req.files.documents && req.files.documents.length > 0) {
      const uploadedDocs = req.files.documents.map(file => file.filename);
      newDocs = [...newDocs, ...uploadedDocs];
    }

    updateData.documents = newDocs; // will be [] if nothing sent

    const updatedUser = await User.findByIdAndUpdate(id, updateData, { new: true }).lean().catch(err => {
      if (err.code === 11000 && err.keyPattern && err.keyPattern.email) {
        return res.status(400).json({
          status: 400,
          success: false,
          message: "Email already exist. Please choose another.",
        });
      }
      throw err; // Re-throw the error if it's not a duplicate email error
    });

    if (!updatedUser) {
      return; // Exit if updatedUser is null (due to duplicate email error)
    }

    // Determine updated fields for the email
    const changedFields = {};
    for (const key in updateData) {
      if (key !== 'password' && JSON.stringify(updateData[key]) !== JSON.stringify(existingUser[key])) {
        changedFields[key] = updateData[key];
      }
    }

    // Send update email if there are changes (excluding password)
    if (Object.keys(changedFields).length > 0) {
      console.log(`Attempting to send update email to: ${updatedUser.email} for user: ${updatedUser.fullName}`);
      await sendUserUpdateEmail(updatedUser.email, updatedUser.fullName, changedFields, "EduV");
    }

    return res.status(200).json({
      status: 200,
      success: true,
      message: "User updated successfully",
      data: updatedUser,
    });

  } catch (err) {
    return res.status(400).json({
      status: 400,
      success: false,
      message: err.message,
    });
  }
};






// Upload documents for a user
const uploadUserDocuments = async (req, res) => {
  try {
    const userId = req.params.id;

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Check if files were uploaded
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No documents uploaded"
      });
    }

    // Get document filenames
    const documentPaths = req.files.map(file => file.filename);

    // Update user's documents array
    user.documents = [...(user.documents || []), ...documentPaths];
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Documents uploaded successfully",
      data: {
        userId: user._id,
        documents: user.documents
      }
    });
  } catch (error) {
    console.error("Error uploading documents:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to upload documents",
      error: error.message
    });
  }
};

module.exports = { registerUser, loginUser, updateuserstatus, deleteuser, getalluser, updateuser, getuserById, uploadUserDocuments };

















