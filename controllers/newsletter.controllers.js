const Newsletter = require("../models/newsletter.models");
const { createPaginationResponse } = require("../middlewares/pagination");

/**
 * Subscribe to newsletter
 * POST /newsletter/subscribe
 */
const subscribeNewsletter = async (req, res) => {
  try {
    const { email } = req.body;

    // Validate email
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required"
      });
    }

    // Check if email already exists
    const existingSubscription = await Newsletter.findOne({ email: email.toLowerCase() });
    if (existingSubscription) {
      if (existingSubscription.status === 'Y') {
        return res.status(400).json({
          success: false,
          message: "Email is already subscribed to newsletter"
        });
      } else {
        // Reactivate subscription
        await Newsletter.findByIdAndUpdate(existingSubscription._id, { status: 'Y' });
        return res.status(200).json({
          success: true,
          message: "Newsletter subscription reactivated successfully"
        });
      }
    }

    // Create new subscription
    const newSubscription = new Newsletter({
      email: email.toLowerCase()
    });

    await newSubscription.save();

    res.status(201).json({
      success: true,
      message: "Successfully subscribed to newsletter",
      data: {
        email: newSubscription.email,
        createdAt: newSubscription.createdAt
      }
    });

  } catch (error) {
    console.error("Newsletter subscription error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to subscribe to newsletter",
      error: error.message
    });
  }
};

/**
 * Unsubscribe from newsletter
 * POST /newsletter/unsubscribe
 */
const unsubscribeNewsletter = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required"
      });
    }

    const subscription = await Newsletter.findOne({ email: email.toLowerCase() });
    
    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Email not found in newsletter subscriptions"
      });
    }

    if (subscription.status === 'N') {
      return res.status(400).json({
        success: false,
        message: "Email is already unsubscribed"
      });
    }

    // Update status to unsubscribed
    await Newsletter.findByIdAndUpdate(subscription._id, { status: 'N' });

    res.status(200).json({
      success: true,
      message: "Successfully unsubscribed from newsletter"
    });

  } catch (error) {
    console.error("Newsletter unsubscribe error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to unsubscribe from newsletter",
      error: error.message
    });
  }
};

/**
 * Get all newsletter subscriptions (with pagination)
 * GET /newsletter/all
 */
const getAllNewsletterSubscriptions = async (req, res) => {
  try {
    // Get total count of ALL newsletter subscriptions in database
    const totalSubscriptionsInDB = await Newsletter.countDocuments({});
    
    // Check if pagination is requested
    if (req.hasPagination) {
      // Use pagination middleware data
      const { skip, limit, sort } = req.pagination;

      // Get active subscriptions with pagination
      const data = await Newsletter.find({ status: 'Y' })
        .skip(skip)
        .limit(limit)
        .sort(sort)
        .select('email createdAt status');

      // Get total count of active subscriptions
      const activeSubscriptions = await Newsletter.countDocuments({ status: 'Y' });

      // Create pagination response using middleware helper
      const response = createPaginationResponse(data, activeSubscriptions, req.pagination, totalSubscriptionsInDB);
      
      // Customize message based on results
      if (activeSubscriptions === 0) {
        response.message = "No newsletter subscriptions found";
      } else if (data.length === 0) {
        response.message = "No subscriptions found on this page";
      } else {
        response.message = `Showing ${response.pagination.showing.from} to ${response.pagination.showing.to} of ${totalSubscriptionsInDB} total subscriptions in database`;
      }

      res.status(200).json(response);
    } else {
      // Return all active subscriptions without pagination
      const data = await Newsletter.find({ status: 'Y' })
        .sort({ createdAt: -1 })
        .select('email createdAt status');

      const activeSubscriptions = await Newsletter.countDocuments({ status: 'Y' });

      res.status(200).json({
        success: true,
        message: activeSubscriptions === 0 ? "No newsletter subscriptions found" : `All ${activeSubscriptions} active subscriptions fetched successfully out of ${totalSubscriptionsInDB} total subscriptions in database`,
        data,
        totalActiveSubscriptions: activeSubscriptions,
        totalSubscriptionsInDB: totalSubscriptionsInDB
      });
    }
  } catch (error) {
    console.error("Get newsletter subscriptions error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch newsletter subscriptions",
      error: error.message
    });
  }
};

/**
 * Get newsletter subscription by ID
 * GET /newsletter/:id
 */
const getNewsletterSubscriptionById = async (req, res) => {
  try {
    const subscription = await Newsletter.findById(req.params.id);
    
    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Newsletter subscription not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Newsletter subscription fetched successfully",
      data: subscription
    });
  } catch (error) {
    console.error("Get newsletter subscription error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch newsletter subscription",
      error: error.message
    });
  }
};

/**
 * Update newsletter subscription status
 * PUT /newsletter/status/:id
 */
const updateNewsletterStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!status || !['Y', 'N'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be 'Y' or 'N'"
      });
    }

    const subscription = await Newsletter.findById(req.params.id);
    
    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Newsletter subscription not found"
      });
    }

    const newStatus = status === "N" ? 'Y' : "N";
    
    const updatedSubscription = await Newsletter.findByIdAndUpdate(
      req.params.id, 
      { status: newStatus }, 
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: "Newsletter subscription status updated successfully",
      data: updatedSubscription
    });

  } catch (error) {
    console.error("Update newsletter status error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update newsletter subscription status",
      error: error.message
    });
  }
};

/**
 * Delete newsletter subscription
 * DELETE /newsletter/:id
 */
const deleteNewsletterSubscription = async (req, res) => {
  try {
    const subscription = await Newsletter.findById(req.params.id);
    
    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Newsletter subscription not found"
      });
    }

    await Newsletter.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Newsletter subscription deleted successfully"
    });

  } catch (error) {
    console.error("Delete newsletter subscription error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete newsletter subscription",
      error: error.message
    });
  }
};

/**
 * Get newsletter statistics
 * GET /newsletter/stats
 */
const getNewsletterStats = async (req, res) => {
  try {
    const totalSubscriptions = await Newsletter.countDocuments({});
    const activeSubscriptions = await Newsletter.countDocuments({ status: 'Y' });
    const inactiveSubscriptions = await Newsletter.countDocuments({ status: 'N' });

    // Get subscriptions count by month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyStats = await Newsletter.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 }
      }
    ]);

    res.status(200).json({
      success: true,
      message: "Newsletter statistics fetched successfully",
      data: {
        totalSubscriptions,
        activeSubscriptions,
        inactiveSubscriptions,
        monthlyStats
      }
    });

  } catch (error) {
    console.error("Get newsletter stats error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch newsletter statistics",
      error: error.message
    });
  }
};

module.exports = {
  subscribeNewsletter,
  unsubscribeNewsletter,
  getAllNewsletterSubscriptions,
  getNewsletterSubscriptionById,
  updateNewsletterStatus,
  deleteNewsletterSubscription,
  getNewsletterStats
}; 