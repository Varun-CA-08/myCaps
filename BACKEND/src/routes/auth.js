import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { body, validationResult } from 'express-validator';
import { authRequired } from '../middleware/auth.js';

const router = Router();


// Public route - for normal users
const JWT_SECRET = process.env.JWT_SECRET || "your_secret_key"; // Use env variable in production

// Public User Registration
router.post(
  "/register",
  body("name").notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("Valid email is required"),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, email, password } = req.body;

    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ error: "Email already registered" });

    const user = await User.create({ name, email, password, role: "user" });

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" } // token valid for 7 days
    );

    res.json({ 
      message: "User registered successfully", 
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  }
);


//admin resgiter
router.post('/admin/register',
  authRequired(['admin']), // only admin can create users
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  body('role').isIn(['admin', 'airline', 'baggage']),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, email, password, role } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ error: 'Email already registered' });

    //  remove manual bcrypt.hash
    //  let Mongoose pre("save") handle hashing
    await User.create({ name, email, password, role });

    res.json({ message: 'User registered successfully' });
  }
);


router.post('/login',
  body('email').isEmail(),
  body('password').notEmpty(),
  async (req, res) => {
    const { email, password } = req.body;
    const u = await User.findOne({ email });
    if (!u) return res.status(401).json({ error: 'Invalid credentials' });

    const ok = await u.comparePassword(password);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { sub: u._id, role: u.role, email: u.email },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );
    res.json({ token, role: u.role, name: u.name });
  }
);


export default router;
