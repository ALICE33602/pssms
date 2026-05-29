// Middleware to protect routes - checks if user is logged in via session
const requireAuth = (req, res, next) => {
    if (!req.session || !req.session.userId) {
        return res.status(401).json({ message: 'Unauthorized. Please log in first.' });
    }
    next();
};

module.exports = { requireAuth };
