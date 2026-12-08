
import express from "express";
import bcrypt from "bcryptjs";

import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// 1. REGISTER API
router.post("/register", async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (username.trim().length < 3 ||
            password.length < 6) {
            return res.status(400).json({
                message: "Username must have 3 characters and password 6 characters"
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase()
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            username,
            email,
            password: hashedPassword
        });

        res.status(201).json({
            message: "Registration successful",
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Registration failed"
        });
    }
});

// 2. LOGIN API
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password required"
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = generateToken(user._id);

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Login failed"
        });
    }
});

// 3. GET PROFILE API
router.get("/profile", authMiddleware, async (req, res) => {
    res.status(200).json({
        message: "Profile fetched successfully",
        user: req.user
    });
});

// 4. UPDATE PROFILE API
router.put("/profile", authMiddleware, async (req, res) => {
    try {
        const { username } = req.body;

        if (!username || username.trim().length < 3) {
            return res.status(400).json({
                message: "Valid username required"
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { username: username.trim() },
            { new: true, runValidators: true }
        ).select("-password");

        res.status(200).json({
            message: "Profile updated successfully",
            user
        });

    } catch (error) {
        res.status(500).json({
            message: "Profile update failed"
        });
    }
});

// 5. DELETE ACCOUNT API
router.delete("/profile", authMiddleware, async (req, res) => {
    try {
        await User.findByIdAndDelete(req.user._id);

        res.status(200).json({
            message: "Account deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Account deletion failed"
        });
    }
});

// 6. PROTECTED API
router.get("/protected", authMiddleware, (req, res) => {
    res.status(200).json({
        message: "JWT authentication successful",
        username: req.user.username
    });
});

export default router;
