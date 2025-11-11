const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/user");

// JWT Secret (should be in .env in production)
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";

// Register new user
router.post("/register", async (req, res) => {
  try {
    const {
      fullname,
      cellphoneNumber,
      email,
      password,
      role,
      nationalId,
      dateOfBirth,
      gender,
      address,
      cityTown,
      region,
    } = req.body;

    // Validate required fields
    if (!cellphoneNumber || !nationalId) {
      return res.status(400).json({
        error: "Cellphone number and National ID are required",
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [
        { cellphoneNumber },
        { email: email || null },
        { nationalId },
      ],
    });

    if (existingUser) {
      return res.status(400).json({
        error: "User already exists with this phone number, email, or national ID",
      });
    }

    // Generate walletID (in production, this might come from a wallet service)
    const walletID = `wallet_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Hash password if provided
    let hashedPassword = null;
    if (password) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    // Create new user
    const user = new User({
      fullname: fullname || "",
      cellphoneNumber,
      email: email || undefined,
      password: hashedPassword,
      walletID,
      role: role || "patient",
      nationalId: nationalId,
      verifiedCellphoneNumber: cellphoneNumber,
      dateOfBirth: dateOfBirth || undefined,
      gender: gender || undefined,
      address: address || undefined,
      cityTown: cityTown || undefined,
      region: region || undefined,
    });

    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user._id.toString(),
        walletID: user.walletID,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Return user data (without password)
    const userData = {
      _id: user._id,
      fullname: user.fullname,
      cellphoneNumber: user.cellphoneNumber,
      email: user.email,
      walletID: user.walletID,
      role: user.role,
      nationalId: user.nationalId,
    };

    res.status(201).json({
      message: "User registered successfully",
      user: userData,
      token,
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(400).json({ error: error.message });
  }
});

// Login user
router.post("/login", async (req, res) => {
  try {
    const { cellphoneNumber, password, email } = req.body;

    // Find user by cellphone or email
    const user = await User.findOne({
      $or: [
        { cellphoneNumber },
        { email: email || null },
      ],
    });

    if (!user) {
      return res.status(401).json({
        error: "Invalid credentials",
      });
    }

    // Check password if provided
    if (password && user.password) {
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({
          error: "Invalid credentials",
        });
      }
    } else if (password && !user.password) {
      // User doesn't have a password set, but they're trying to login with one
      return res.status(401).json({
        error: "Invalid credentials",
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user._id.toString(),
        walletID: user.walletID,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Return user data (without password)
    const userData = {
      _id: user._id,
      fullname: user.fullname,
      cellphoneNumber: user.cellphoneNumber,
      email: user.email,
      walletID: user.walletID,
      role: user.role,
      nationalId: user.nationalId,
    };

    res.json({
      message: "Login successful",
      user: userData,
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Verify token and get user info
router.get("/verify", async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1] || req.cookies.token;

    if (!token) {
      return res.status(401).json({ error: "No token provided" });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    res.json({
      user: {
        _id: user._id,
        fullname: user.fullname,
        cellphoneNumber: user.cellphoneNumber,
        email: user.email,
        walletID: user.walletID,
        role: user.role,
        nationalId: user.nationalId,
      },
    });
  } catch (error) {
    res.status(401).json({ error: "Invalid or expired token" });
  }
});

module.exports = router;

