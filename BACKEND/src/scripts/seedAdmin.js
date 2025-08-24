// // src/scripts/seedAdmin.js
// console.log("MONGO_URI from .env:", process.env.MONGO_URI);


// import mongoose from "mongoose";
// import dotenv from "dotenv";
// import User from "../models/User.js";

// dotenv.config();

// async function seedAdmin() {
//   try {
//     await mongoose.connect(process.env.MONGO_URI);
//     console.log("Connected to MongoDB");

//     const adminEmail = "admin@example.com";

//     const existingAdmin = await User.findOne({ email: adminEmail });
//     if (existingAdmin) {
//       console.log("Admin already exists");
//       process.exit(0);
//     }

//     //  Add password here (gets hashed by pre-save hook)
//     const admin = new User({
//       name: "Admin",
//       email: adminEmail,
//       password: "admin123",  // must exist now
//       role: "admin",
//     });

//     await admin.save();
//     console.log(" Admin user created:", admin.email);

//     process.exit(0);
//   } catch (err) {
//     console.error(" Error seeding admin:", err);
//     process.exit(1);
//   }
// }

// seedAdmin();








import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from 'url';
import User from "../models/User.js";

// Fix path resolution for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from project root
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

console.log("MONGO_URI from .env:", process.env.MONGO_URI); // should now show the actual URI

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    const adminEmail = "admin@example.com";

    const existingAdmin = await User.findOne({ email: adminEmail });
    if (existingAdmin) {
      console.log("Admin already exists");
      process.exit(0);
    }

    const admin = new User({
      name: "Admin",
      email: adminEmail,
      password: "admin123",
      role: "admin",
    });

    await admin.save();
    console.log("Admin user created:", admin.email);
    process.exit(0);
  } catch (err) {
    console.error("Error seeding admin:", err);
    process.exit(1);
  }
}

seedAdmin();
