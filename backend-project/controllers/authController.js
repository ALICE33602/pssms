const User = require('../models/User');

// Strong password: min 8 chars, uppercase, lowercase, digit, special char
const isStrongPassword = (password) => {
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&_#])[A-Za-z\d@$!%*?&_#]{8,}$/;
    return regex.test(password);
};

// Valid username: starts with letter, 3-30 chars, letters/numbers/underscores
const isValidUsername = (username) => {
    const regex = /^[a-zA-Z][a-zA-Z0-9_]{2,29}$/;
    return regex.test(username);
};

// POST /api/auth/register
const register = async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password are required' });
        }
        if (!isValidUsername(username.trim())) {
            return res.status(400).json({
                message: 'Username must be 3-30 characters, start with a letter, and contain only letters, numbers or underscores'
            });
        }
        if (!isStrongPassword(password)) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character (@$!%*?&_#)'
            });
        }

        const existing = await User.findOne({ username: username.trim() });
        if (existing) {
            return res.status(409).json({ message: 'Username already exists. Please choose another.' });
        }

        const user = new User({ username: username.trim(), password });
        await user.save();

        res.status(201).json({ message: 'User registered successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

// POST /api/auth/login
const login = async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password are required' });
        }

        const user = await User.findOne({ username: username.trim() });
        if (!user) {
            return res.status(401).json({ message: 'Invalid username or password' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid username or password' });
        }

        req.session.userId = user._id;
        req.session.username = user.username;

        res.json({
            message: 'Login successful',
            user: { id: user._id, username: user.username }
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

// POST /api/auth/logout
const logout = (req, res) => {
    req.session.destroy(err => {
        if (err) return res.status(500).json({ message: 'Logout failed' });
        res.clearCookie('connect.sid');
        res.json({ message: 'Logged out successfully' });
    });
};

// GET /api/auth/me
const getMe = (req, res) => {
    if (req.session && req.session.userId) {
        res.json({ loggedIn: true, username: req.session.username });
    } else {
        res.json({ loggedIn: false });
    }
};

// POST /api/auth/reset-password
// Allows a logged-in user to change their password by providing old + new password
const resetPassword = async (req, res) => {
    try {
        const { username, oldPassword, newPassword } = req.body;

        if (!username || !oldPassword || !newPassword) {
            return res.status(400).json({ message: 'Username, old password and new password are required' });
        }

        if (!isStrongPassword(newPassword)) {
            return res.status(400).json({
                message: 'New password must be at least 8 characters and include uppercase, lowercase, a number, and a special character (@$!%*?&_#)'
            });
        }

        const user = await User.findOne({ username: username.trim() });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const isMatch = await user.comparePassword(oldPassword);
        if (!isMatch) {
            return res.status(401).json({ message: 'Current password is incorrect' });
        }

        if (oldPassword === newPassword) {
            return res.status(400).json({ message: 'New password must be different from the current password' });
        }

        user.password = newPassword;
        await user.save(); // pre-save hook will hash the new password

        res.json({ message: 'Password reset successfully. Please log in again.' });
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

module.exports = { register, login, logout, getMe, resetPassword };
