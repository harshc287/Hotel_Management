
import { Router } from 'express';

import * as adminController from '../controllers/adminController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

// All Admin APIs require a valid login and the admin role.
router.use(requireAuth, requireRole('admin'));

router.get('/dashboard', adminController.dashboard);

router.get('/restaurants', adminController.listRestaurants);
router.post('/restaurants', adminController.createRestaurant);
router.get('/restaurants/:id', adminController.getRestaurant);
router.patch('/restaurants/:id', adminController.updateRestaurant);
router.patch('/restaurants/:id/status', adminController.updateRestaurantStatus);

router.get('/users', adminController.listUsers);
router.patch('/users/:id/status', adminController.updateUserStatus);

router.get('/activity', adminController.activity);

export default router;
