const Subscription = require("../models/subscription.models");
const { createPaginationResponse } = require("../middlewares/pagination");

// Create a new subscription
exports.createSubscription = async (req, res) => {
  try {
    const {
      student_id,
      membership_id,
      packageId,
      price,
      discount = 0,
      finalPrice,
      video_limit,
      startDate,
      endDate
    } = req.body;

    const newSubscription = new Subscription({
      student_id,
      membership_id,
      packageId,
      price,
      discount,
      finalPrice,
      video_limit: video_limit || 0,
      startDate: startDate || new Date(),
      endDate
    });

    await newSubscription.save();

    res.status(201).json({
      message: "Subscription created successfully",
      subscription: newSubscription
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get all subscriptions
exports.getAllSubscriptions = async (req, res) => {
  try {
    // Get total count of ALL subscriptions in database
    const totalSubscriptionsInDB = await Subscription.countDocuments({});
    // Check if pagination is requested
    if (req.hasPagination) {
      const { skip, limit, sort } = req.pagination;
      const data = await Subscription.find()
        .populate('student_id', 'name email mobile')
        .populate('membership_id', 'planName package_id duration')
        .populate('packageId', 'name package_info status video_limit')
        .skip(skip)
        .limit(limit)
        .sort(sort || { createdAt: -1 });
      const filteredSubscriptions = await Subscription.countDocuments({});
      const response = createPaginationResponse(data, filteredSubscriptions, req.pagination, totalSubscriptionsInDB);
      if (filteredSubscriptions === 0) {
        response.message = "No subscriptions found";
      } else if (data.length === 0) {
        response.message = "No subscriptions found on this page";
      } else {
        response.message = `Showing ${response.pagination.showing.from} to ${response.pagination.showing.to} of ${totalSubscriptionsInDB} total subscriptions in database`;
      }
      res.status(200).json(response);
    } else {
      const data = await Subscription.find()
        .populate('student_id', 'name email mobile')
        .populate('membership_id', 'planName package_id duration')
        .populate('packageId', 'name package_info status video_limit')
        .sort({ createdAt: -1 });
      res.status(200).json({
        success: true,
        message: totalSubscriptionsInDB === 0 ? "No subscriptions found" : `All ${totalSubscriptionsInDB} subscriptions fetched successfully`,
        data,
        totalSubscriptions: totalSubscriptionsInDB
      });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};

// Get subscription by ID
exports.getSubscriptionById = async (req, res) => {
  try {
    const { id } = req.params;

    const subscription = await Subscription.findById(id)
      .populate('student_id', 'name email mobile')
      .populate('membership_id', 'planName package_id duration')
      .populate('packageId', 'name package_info status video_limit');

    if (!subscription) {
      return res.status(404).json({
        message: "Subscription not found"
      });
    }

    res.status(200).json({
      message: "Subscription fetched successfully",
      subscription
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get subscriptions by membership ID
exports.getSubscriptionsByMembershipId = async (req, res) => {
  try {
    const { membershipId } = req.params;

    const subscriptions = await Subscription.find({ membership_id: membershipId })
      .populate('student_id', 'name email mobile')
      .populate('membership_id', 'planName package_id duration')
      .populate('packageId', 'name package_info status video_limit')
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Subscriptions fetched successfully",
      subscriptions: subscriptions || []
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get subscriptions by student ID
exports.getSubscriptionsByStudentId = async (req, res) => {
  try {
    const { studentId } = req.params;

    const subscriptions = await Subscription.find({ student_id: studentId })
      .populate('student_id', 'name email mobile')
      .populate('membership_id', 'planName package_id duration')
      .populate('packageId', 'name package_info status video_limit')
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Subscriptions fetched successfully",
      subscriptions: subscriptions || []
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get subscriptions by package ID
exports.getSubscriptionsByPackageId = async (req, res) => {
  try {
    const { packageId } = req.params;

    const subscriptions = await Subscription.find({ packageId: packageId })
      .populate('student_id', 'name email mobile')
      .populate('membership_id', 'planName package_id duration')
      .populate('packageId', 'name package_info status video_limit')
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Subscriptions fetched successfully",
      subscriptions: subscriptions || []
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Update subscription
exports.updateSubscription = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      student_id,
      membership_id,
      packageId,
      price,
      discount,
      finalPrice,
      video_limit,
      startDate,
      endDate
    } = req.body;

    const subscription = await Subscription.findById(id);

    if (!subscription) {
      return res.status(404).json({
        message: "Subscription not found"
      });
    }

    // Update fields if provided
    if (student_id) subscription.student_id = student_id;
    if (membership_id) subscription.membership_id = membership_id;
    if (packageId) subscription.packageId = packageId;
    if (price !== undefined) subscription.price = price;
    if (discount !== undefined) subscription.discount = discount;
    if (video_limit !== undefined) subscription.video_limit = video_limit;
    if (startDate) subscription.startDate = startDate;
    if (endDate) subscription.endDate = endDate;

    if (finalPrice !== undefined) {
      subscription.finalPrice = finalPrice;
    }

    await subscription.save();

    res.status(200).json({
      message: "Subscription updated successfully",
      subscription
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Delete subscription
exports.deleteSubscription = async (req, res) => {
  try {
    const { id } = req.params;

    const subscription = await Subscription.findByIdAndDelete(id);

    if (!subscription) {
      return res.status(404).json({
        message: "Subscription not found"
      });
    }

    res.status(200).json({
      message: "Subscription deleted successfully",
      subscription
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
}; 