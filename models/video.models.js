const mongoose = require("mongoose");

const videoSchema = new mongoose.Schema({
  package_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Package",
    required: true
  },
  video_url: {
    type: String,
    required: true
  },
  title: {
    type: String,
   
    trim: true
  },
  description: {
    type: String,
    
    trim: true
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model("Video", videoSchema); 