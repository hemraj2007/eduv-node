const mongoose = require('mongoose');

const sliderSchema = new mongoose.Schema({
  image: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  subtitle: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  position: {
    type: Number,
    required: true,
    min: 1
  },
  status: {
    type: String,
    enum: ['Y', 'N'],
    default: 'Y'
  }
}, {
  timestamps: true // This automatically adds createdAt and updatedAt fields
});

// Index for better query performance
sliderSchema.index({ position: 1 });
sliderSchema.index({ status: 1 });
sliderSchema.index({ createdAt: -1 });

// Pre-save middleware to ensure unique position
sliderSchema.pre('save', async function(next) {
  if (this.isModified('position')) {
    const existingSlider = await this.constructor.findOne({
      position: this.position,
      _id: { $ne: this._id }
    });
    
    if (existingSlider) {
      const error = new Error('Position already exists. Please choose a different position.');
      error.status = 400;
      return next(error);
    }
  }
  next();
});

// Virtual for image URL
sliderSchema.virtual('imageUrl').get(function() {
  if (this.image) {
    return `${process.env.BASE_URL || 'http://localhost:1100'}/uploads/sliders/${this.image}`;
  }
  return null;
});

// Ensure virtual fields are serialized
sliderSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.id;
    return ret;
  }
});

const Slider = mongoose.model('Slider', sliderSchema);

module.exports = Slider;
