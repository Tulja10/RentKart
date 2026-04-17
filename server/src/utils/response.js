/**
 * Structured Response Helper
 * Ensures consistent JSON response format across all endpoints.
 * 
 * Format: { status: 'success'|'error', message: string, data?: any }
 */

const success = (res, message, data = null, statusCode = 200) => {
  const response = {
    status: 'success',
    message,
  };
  if (data !== null) {
    response.data = data;
  }
  return res.status(statusCode).json(response);
};

const error = (res, message, statusCode = 400, data = null) => {
  const response = {
    status: 'error',
    message,
  };
  if (data !== null) {
    response.data = data;
  }
  return res.status(statusCode).json(response);
};

const paginated = (res, message, data, page, limit, total) => {
  return res.status(200).json({
    status: 'success',
    message,
    data,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
};

module.exports = { success, error, paginated };
