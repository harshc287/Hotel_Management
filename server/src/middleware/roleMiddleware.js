
import { fail } from '../utils/apiResponse.js';

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return fail(res, 'Authentication required', 401);
    }

    if (!roles.includes(req.user.role)) {
      return fail(res, 'Forbidden: insufficient role', 403);
    }

    next();
  };
}

export function requireRestaurantAccess(req, res, next) {
  // Super Admin does not need restaurant selection.
  if (req.user?.role === 'admin') {
    req.restaurantId = null;
    return next();
  }

  const restaurantId = req.user?.restaurant?._id
    || req.user?.restaurant;

  if (!restaurantId) {
    return res.status(400).json({
      success: false,
      message: 'Restaurant selection required',
      data: null,
    });
  }

  req.restaurantId = restaurantId;

  return next();
}
