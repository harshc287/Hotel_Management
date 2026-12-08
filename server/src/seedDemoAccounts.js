import "dotenv/config";
import mongoose from "mongoose";

import { Restaurant } from "./models/Restaurant.js";
import { User } from "./models/User.js";

const demoUsers = [
  {
    name: "Super Admin",
    email: "admin@demo.com",
    password: "Admin@123",
    role: "admin",
    phone: "9000000001",
  },
  {
    name: "Demo Manager",
    email: "manager@demo.com",
    password: "Manager@123",
    role: "manager",
    phone: "9000000002",
  },
  {
    name: "Demo Waiter",
    email: "waiter@demo.com",
    password: "Waiter@123",
    role: "waiter",
    phone: "9000000003",
  },
  {
    name: "Demo Cook",
    email: "cook@demo.com",
    password: "Cook@123",
    role: "cook",
    phone: "9000000004",
  },
  {
    name: "Demo Delivery",
    email: "delivery@demo.com",
    password: "Delivery@123",
    role: "delivery",
    phone: "9000000005",
  },
  {
    name: "Demo Customer",
    email: "customer@demo.com",
    password: "Customer@123",
    role: "customer",
    phone: "9000000006",
  },
];

async function seedDemoAccounts() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing in .env");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("Connected to database:", mongoose.connection.name);

    // Find or create demo restaurant. Existing records are preserved.
    let restaurant = await Restaurant.findOne({
      name: "Demo Restaurant",
    });

    if (!restaurant) {
      restaurant = await Restaurant.create({
        name: "Demo Restaurant",
        address: "Wakad, Pune, Maharashtra, India",
        phone: "+91-9000002000",
        location: {
          lat: 18.5975,
          lng: 73.763,
        },
        taxPercent: 5,
        serviceChargePercent: 2,
        deliveryFee: 40,
        currency: "INR",
        isActive: true,
      });

      console.log("Demo restaurant created.");
    }

    for (const account of demoUsers) {
      let user = await User.findOne({
        email: account.email,
      });

      if (!user) {
        user = new User({
          email: account.email,
        });
      }

      user.name = account.name;
      user.phone = account.phone;
      user.role = account.role;
      user.isActive = true;

      // Super admin is not attached to one restaurant.
      user.restaurant = restaurant._id;
      user.restaurant =
        // account.role === 'admin' ? null : restaurant._id;

        // Store only the bcrypt hash, never plaintext password.
        await user.setPassword(account.password);

      await user.save();

      console.log(`Created/updated: ${account.email}`);
    }

    console.log("\n========== DEMO ACCOUNTS ==========");

    for (const account of demoUsers) {
      console.log(
        `${account.role.toUpperCase()} | ${account.email} | ${account.password}`,
      );
    }

    console.log("\nDemo accounts ready.");
  } catch (error) {
    console.error("Demo account seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDemoAccounts();
