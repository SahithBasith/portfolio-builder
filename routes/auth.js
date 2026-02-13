// ============================================
// AUTHENTICATION ROUTES
// Portfolio Builder Pro - Module 1
// ============================================

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../database/db');

// ============ REGISTRATION ROUTE ============

router.post('/api/auth/register', async (req, res) => {
    try {
        console.log('📝 Registration attempt:', req.body.email);
        
        const { full_name, email, password, phone, newsletter } = req.body;
        
        // Validate required fields
        if (!full_name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Full name, email, and password are required'
            });
        }
        
        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email address',
                field: 'email'
            });
        }
        
        // Validate password length
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters',
                field: 'password'
            });
        }
        
        // Check if user already exists
        const existingUser = await db.findUserByEmail(email);
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Email already registered. Please login instead.',
                field: 'email'
            });
        }
        
        // Hash password
        const saltRounds = 10;
        const password_hash = await bcrypt.hash(password, saltRounds);
        
        // Create user object
        const userData = {
            full_name,
            email,
            password_hash,
            phone: phone || null
        };
        
        // Save user to database
        const result = await db.createUser(userData);
        
        if (!result.success) {
            throw new Error(result.error);
        }
        
        console.log('✅ User registered successfully:', email);
        
        // Send success response
        res.status(201).json({
            success: true,
            message: 'Registration successful!',
            userId: result.userId,
            redirect: '/login'
        });
        
    } catch (error) {
        console.error('❌ Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during registration. Please try again.'
        });
    }
});

// ============ LOGIN ROUTE ============

router.post('/api/auth/login', async (req, res) => {
    try {
        console.log('🔐 Login attempt:', req.body.email);
        
        const { email, password, remember } = req.body;
        
        // Validate required fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }
        
        // Find user by email
        const user = await db.findUserByEmail(email);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }
        
        // Compare passwords
        const isPasswordValid = await bcrypt.compare(password, user.password_hash);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }
        
        // Create user session (excluding password)
        req.session.user = {
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            created_at: user.created_at
        };
        
        // Set session duration based on "remember me"
        if (remember) {
            req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days
        } else {
            req.session.cookie.maxAge = 24 * 60 * 60 * 1000; // 24 hours
        }
        
        console.log('✅ User logged in successfully:', email);
        
        // IMPORTANT: Redirect to /templates instead of /dashboard
        // Send success response
        res.json({
            success: true,
            message: 'Login successful!',
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email
            },
            redirect: '/templates'  // CHANGED THIS LINE
        });
        
    } catch (error) {
        console.error('❌ Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during login. Please try again.'
        });
    }
});

// ============ LOGOUT ROUTE ============

router.get('/api/auth/logout', (req, res) => {
    try {
        if (req.session.user) {
            console.log('👋 User logging out:', req.session.user.email);
        }
        
        // Destroy session
        req.session.destroy((err) => {
            if (err) {
                console.error('❌ Logout error:', err);
                return res.status(500).json({
                    success: false,
                    message: 'Error during logout'
                });
            }
            
            // Clear session cookie
            res.clearCookie('connect.sid');
            
            res.json({
                success: true,
                message: 'Logged out successfully',
                redirect: '/login'
            });
        });
        
    } catch (error) {
        console.error('❌ Logout error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during logout'
        });
    }
});

// ============ CHECK AUTH STATUS ============

router.get('/api/auth/status', (req, res) => {
    if (req.session.user) {
        res.json({
            authenticated: true,
            user: req.session.user
        });
    } else {
        res.json({
            authenticated: false
        });
    }
});

// ============ FORGOT PASSWORD ROUTE ============

router.post('/api/auth/forgot-password', async (req, res) => {
    try {
        const { email } = req.body;
        
        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email is required'
            });
        }
        
        // Check if user exists
        const user = await db.findUserByEmail(email);
        if (!user) {
            // Still return success for security (don't reveal if email exists)
            return res.json({
                success: true,
                message: 'If an account exists with this email, you will receive reset instructions.'
            });
        }
        
        // In a real app, you would:
        // 1. Generate password reset token
        // 2. Save token in database with expiry
        // 3. Send email with reset link
        
        console.log('📧 Password reset requested for:', email);
        
        res.json({
            success: true,
            message: 'Password reset instructions have been sent to your email.'
        });
        
    } catch (error) {
        console.error('❌ Forgot password error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error. Please try again.'
        });
    }
});

// ============ TEST USER ENDPOINT ============

// Create a test user (for development only)
router.post('/api/auth/create-test-user', async (req, res) => {
    try {
        // Only allow in development
        if (process.env.NODE_ENV !== 'development') {
            return res.status(403).json({
                success: false,
                message: 'Not allowed in production'
            });
        }
        
        const testUser = {
            full_name: 'Test User',
            email: 'test@example.com',
            password: 'test12345',
            phone: '+1234567890'
        };
        
        // Hash password
        const saltRounds = 10;
        const password_hash = await bcrypt.hash(testUser.password, saltRounds);
        
        // Check if already exists
        const existingUser = await db.findUserByEmail(testUser.email);
        if (existingUser) {
            return res.json({
                success: true,
                message: 'Test user already exists',
                credentials: {
                    email: testUser.email,
                    password: testUser.password
                }
            });
        }
        
        // Create user
        const result = await db.createUser({
            full_name: testUser.full_name,
            email: testUser.email,
            password_hash: password_hash,
            phone: testUser.phone
        });
        
        if (!result.success) {
            throw new Error(result.error);
        }
        
        console.log('✅ Test user created:', testUser.email);
        
        res.json({
            success: true,
            message: 'Test user created successfully',
            credentials: {
                email: testUser.email,
                password: testUser.password
            }
        });
        
    } catch (error) {
        console.error('❌ Test user creation error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating test user'
        });
    }
});

module.exports = router;