import mongoose from "mongoose";

import { Restaurant } from "../models/Restaurant.js";
import { User } from "../models/User.js";
import { Order } from "../models/Order.js";
import { Payment } from "../models/Payment.js";
import { AuditLog } from "../models/AuditLog.js";
import { ok, fail } from "../utils/apiResponse.js";

const getPagination = (query) => {
  const page = Math.max(Number.parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(
    Math.max(Number.parseInt(query.limit, 10) || 10, 1),
    100,
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const writeAuditLog = async (
  req,
  action,
  targetType,
  targetId,
  details = {},
) => {
  await AuditLog.create({
    user: req.user._id,
    restaurant: null,
    action,
    targetType,
    targetId: String(targetId),
    details,
    ip: req.ip || "",
  });
};

// GET /api/admin/dashboard
export async function dashboard(req, res, next) {
  try {
    const startOfDay = new Date();
    const chartStartDate = new Date();
    chartStartDate.setUTCHours(0, 0, 0, 0);
    chartStartDate.setUTCDate(chartStartDate.getUTCDate() - 6);
    startOfDay.setHours(0, 0, 0, 0);

    const [
      totalRestaurants,
      activeRestaurants,
      totalUsers,
      activeUsers,
      totalOrders,
      todayOrders,
      revenueResult,
      todayRevenueResult,
      recentOrders,
      recentRestaurants,
      dailyRevenueRows,
      dailyOrderRows,
    ] = await Promise.all([
      Restaurant.countDocuments(),
      Restaurant.countDocuments({ isActive: true }),
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: startOfDay } }),

      Payment.aggregate([
        { $match: { status: "SUCCESS" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),

      Payment.aggregate([
        {
          $match: {
            status: "SUCCESS",
            createdAt: { $gte: startOfDay },
          },
        },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),

      Order.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .select(
          "orderNumber customerName total status paymentStatus createdAt restaurant",
        )
        .populate("restaurant", "name")
        .lean(),

      Restaurant.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("name address phone isActive createdAt")
        .lean(),
    ]);

    return ok(
      res,
      {
        statistics: {
          totalRestaurants,
          activeRestaurants,
          inactiveRestaurants: totalRestaurants - activeRestaurants,
          totalUsers,
          activeUsers,
          inactiveUsers: totalUsers - activeUsers,
          totalOrders,
          ordersToday: todayOrders,
          totalRevenue: revenueResult[0]?.total || 0,
          revenueToday: todayRevenueResult[0]?.total || 0,
        },
        recentOrders,
        recentRestaurants,
      },
      "Admin dashboard fetched successfully",
    );
  } catch (error) {
    next(error);
  }
}

// GET /api/admin/restaurants
export async function listRestaurants(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};

    if (req.query.search) {
      const search = req.query.search.trim();
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { address: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    if (req.query.status === "active") filter.isActive = true;
    if (req.query.status === "inactive") filter.isActive = false;

    const [restaurants, total] = await Promise.all([
      Restaurant.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Restaurant.countDocuments(filter),
    ]);

    return ok(res, {
      restaurants,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/admin/restaurants
export async function createRestaurant(req, res, next) {
  try {
    const {
      name,
      address = "",
      phone = "",
      taxPercent = 5,
      serviceChargePercent = 0,
      deliveryFee = 0,
      currency = "INR",
    } = req.body;

    if (!name || !name.trim()) {
      return fail(res, "Restaurant name is required", 400);
    }

    const restaurant = await Restaurant.create({
      name: name.trim(),
      address,
      phone,
      taxPercent,
      serviceChargePercent,
      deliveryFee,
      currency,
    });

    await writeAuditLog(
      req,
      "ADMIN_RESTAURANT_CREATE",
      "Restaurant",
      restaurant._id,
      { name: restaurant.name },
    );

    return ok(res, restaurant, "Restaurant created successfully", 201);
  } catch (error) {
    next(error);
  }
}

// GET /api/admin/restaurants/:id
export async function getRestaurant(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return fail(res, "Invalid restaurant ID", 400);
    }

    const restaurant = await Restaurant.findById(req.params.id).lean();

    if (!restaurant) {
      return fail(res, "Restaurant not found", 404);
    }

    const [usersCount, ordersCount] = await Promise.all([
      User.countDocuments({ restaurant: restaurant._id }),
      Order.countDocuments({ restaurant: restaurant._id }),
    ]);

    return ok(res, {
      ...restaurant,
      statistics: { usersCount, ordersCount },
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/admin/restaurants/:id
export async function updateRestaurant(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return fail(res, "Invalid restaurant ID", 400);
    }

    const allowedFields = [
      "name",
      "address",
      "phone",
      "taxPercent",
      "serviceChargePercent",
      "deliveryFee",
      "currency",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.name !== undefined && !updates.name.trim()) {
      return fail(res, "Restaurant name cannot be empty", 400);
    }

    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true },
    );

    if (!restaurant) {
      return fail(res, "Restaurant not found", 404);
    }

    await writeAuditLog(
      req,
      "ADMIN_RESTAURANT_UPDATE",
      "Restaurant",
      restaurant._id,
      updates,
    );

    return ok(res, restaurant, "Restaurant updated successfully");
  } catch (error) {
    next(error);
  }
}

// PATCH /api/admin/restaurants/:id/status
export async function updateRestaurantStatus(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return fail(res, "Invalid restaurant ID", 400);
    }

    if (typeof req.body.isActive !== "boolean") {
      return fail(res, "isActive must be true or false", 400);
    }

    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      { isActive: req.body.isActive },
      { new: true, runValidators: true },
    );

    if (!restaurant) {
      return fail(res, "Restaurant not found", 404);
    }

    await writeAuditLog(
      req,
      req.body.isActive
        ? "ADMIN_RESTAURANT_ACTIVATED"
        : "ADMIN_RESTAURANT_DEACTIVATED",
      "Restaurant",
      restaurant._id,
      { isActive: restaurant.isActive },
    );

    return ok(
      res,
      restaurant,
      `Restaurant ${restaurant.isActive ? "activated" : "deactivated"} successfully`,
    );
  } catch (error) {
    next(error);
  }
}

// GET /api/admin/users
export async function listUsers(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};

    if (req.query.role) {
      if (!User.ROLES.includes(req.query.role)) {
        return fail(res, "Invalid user role", 400);
      }
      filter.role = req.query.role;
    }

    if (req.query.status === "active") filter.isActive = true;
    if (req.query.status === "inactive") filter.isActive = false;

    if (req.query.search) {
      const search = req.query.search.trim();
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("-passwordHash -refreshTokenVersion")
        .populate("restaurant", "name")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    return ok(res, {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/admin/users/:id/status
export async function updateUserStatus(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return fail(res, "Invalid user ID", 400);
    }

    if (typeof req.body.isActive !== "boolean") {
      return fail(res, "isActive must be true or false", 400);
    }

    if (String(req.user._id) === req.params.id) {
      return fail(res, "You cannot change your own account status", 400);
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: req.body.isActive },
      { new: true, runValidators: true },
    )
      .select("-passwordHash -refreshTokenVersion")
      .populate("restaurant", "name");

    if (!user) {
      return fail(res, "User not found", 404);
    }

    await writeAuditLog(
      req,
      req.body.isActive ? "ADMIN_USER_ACTIVATED" : "ADMIN_USER_DEACTIVATED",
      "User",
      user._id,
      { email: user.email, isActive: user.isActive },
    );

    return ok(
      res,
      user,
      `User ${user.isActive ? "activated" : "deactivated"} successfully`,
    );
  } catch (error) {
    next(error);
  }
}

// GET /api/admin/activity
export async function activity(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);

    const [logs, total] = await Promise.all([
      AuditLog.find()
        .populate("user", "name email role")
        .populate("restaurant", "name")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      AuditLog.countDocuments(),
    ]);

    return ok(res, {
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}
