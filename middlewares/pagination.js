/**
 * Pagination Middleware
 * Adds pagination functionality to API endpoints
 * 
 * Query Parameters:
 * - page: Current page number (default: 1)
 * - limit: Number of items per page (default: 10)
 * - sortBy: Field to sort by (default: createdAt)
 * - sortOrder: Sort order - 'asc' or 'desc' (default: desc)
 */

const pagination = (req, res, next) => {
  try {
    // Get pagination parameters from query
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

    // Validate parameters
    if (page < 1) {
      return res.status(400).json({
        success: false,
        message: "Page number must be greater than 0"
      });
    }

    if (limit < 1 || limit > 100) {
      return res.status(400).json({
        success: false,
        message: "Limit must be between 1 and 100"
      });
    }

    // Calculate skip value
    const skip = (page - 1) * limit;

    // Add pagination info to request object
    req.pagination = {
      page,
      limit,
      skip,
      sortBy,
      sortOrder,
      sort: { [sortBy]: sortOrder }
    };

    // Check if pagination is requested
    req.hasPagination = req.query.page || req.query.limit;

    next();
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid pagination parameters",
      error: error.message
    });
  }
};

/**
 * Helper function to create pagination response
 * @param {Object} data - The data array
 * @param {number} totalCount - Total number of documents
 * @param {Object} pagination - Pagination object from middleware
 * @param {number} totalInDB - Total number of documents in database (optional)
 * @returns {Object} Formatted response with pagination info
 */
const createPaginationResponse = (data, totalCount, pagination, totalInDB = null) => {
  const totalPages = Math.ceil(totalCount / pagination.limit);
  
  // Calculate showing information
  const startItem = (pagination.page - 1) * pagination.limit + 1;
  const endItem = Math.min(pagination.page * pagination.limit, totalCount);
  
  const response = {
    success: true,
    data,
    pagination: {
      currentPage: pagination.page,
      totalPages: totalPages,
      totalItems: totalCount,
      itemsPerPage: pagination.limit,
      hasNextPage: pagination.page < totalPages,
      hasPrevPage: pagination.page > 1,
      nextPage: pagination.page < totalPages ? pagination.page + 1 : null,
      prevPage: pagination.page > 1 ? pagination.page - 1 : null,
      showing: {
        from: startItem,
        to: endItem,
        total: totalCount
      }
    }
  };

  // Add total database count if provided
  if (totalInDB !== null) {
    response.pagination.totalInDB = totalInDB;
  }

  return response;
};

module.exports = { pagination, createPaginationResponse }; 