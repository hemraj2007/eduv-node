const Video = require("../models/video.models");
const { createPaginationResponse } = require("../middlewares/pagination");

// Create a new video
exports.createVideo = async (req, res) => {
  try {
    const {
      package_id,
      video_url,
      title,
      description,
      status = 'active'
    } = req.body;

    const newVideo = new Video({
      package_id,
      video_url,
      title,
      description,
      status
    });

    await newVideo.save();

    res.status(201).json({
      message: "Video created successfully",
      video: newVideo
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get all videos
exports.getAllVideos = async (req, res) => {
  try {
    const { status, package_id } = req.query;
    // Build filter object
    let filter = {};
    if (status) filter.status = status;
    if (package_id) filter.package_id = package_id;
    // Get total count of ALL videos in database
    const totalVideosInDB = await Video.countDocuments({});
    // Check if pagination is requested
    if (req.hasPagination) {
      const { skip, limit, sort } = req.pagination;
      const data = await Video.find(filter)
        .populate('package_id', 'name')
        .skip(skip)
        .limit(limit)
        .sort(sort || { createdAt: -1 });
      const filteredVideos = await Video.countDocuments(filter);
      const response = createPaginationResponse(data, filteredVideos, req.pagination, totalVideosInDB);
      if (filteredVideos === 0) {
        response.message = "No videos found";
      } else if (data.length === 0) {
        response.message = "No videos found on this page";
      } else {
        response.message = `Showing ${response.pagination.showing.from} to ${response.pagination.showing.to} of ${totalVideosInDB} total videos in database`;
      }
      res.status(200).json(response);
    } else {
      const data = await Video.find(filter)
        .populate('package_id', 'name')
        .sort({ createdAt: -1 });
      const filteredVideos = await Video.countDocuments(filter);
      res.status(200).json({
        success: true,
        message: filteredVideos === 0 ? "No videos found" : `All ${filteredVideos} videos fetched successfully out of ${totalVideosInDB} total videos in database`,
        data,
        totalFilteredVideos: filteredVideos,
        totalVideosInDB: totalVideosInDB
      });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};

// Get video by ID
exports.getVideoById = async (req, res) => {
  try {
    const { id } = req.params;

    const video = await Video.findById(id).populate('package_id', 'name');

    if (!video) {
      return res.status(404).json({
        message: "Video not found"
      });
    }

    res.status(200).json({
      message: "Video fetched successfully",
      video
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get videos by package ID
exports.getVideosByPackageId = async (req, res) => {
  try {
    const { packageId } = req.params;
    const { status } = req.query;

    // Build filter object
    let filter = { package_id: packageId };
    if (status) filter.status = status;

    const videos = await Video.find(filter)
      .populate('package_id', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Videos fetched successfully",
      videos: videos || []
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Update video
exports.updateVideo = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      package_id,
      video_url,
      title,
      description,
      status
    } = req.body;

    const video = await Video.findById(id);

    if (!video) {
      return res.status(404).json({
        message: "Video not found"
      });
    }

    // Update fields if provided
    if (package_id) video.package_id = package_id;
    if (video_url) video.video_url = video_url;
    if (title) video.title = title;
    if (description) video.description = description;
    if (status) video.status = status;

    await video.save();

    res.status(200).json({
      message: "Video updated successfully",
      video
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Delete video
exports.deleteVideo = async (req, res) => {
  try {
    const { id } = req.params;

    const video = await Video.findByIdAndDelete(id);

    if (!video) {
      return res.status(404).json({
        message: "Video not found"
      });
    }

    res.status(200).json({
      message: "Video deleted successfully",
      video
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
}; 