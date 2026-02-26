const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Try to load mongoose model, fallback to in-memory
let User;
try { User = require('../models/User'); } catch (e) { }

exports.register = async (req, res) => {
    try {
        const { username, email, password } = req.body;
        if (!username || !email || !password) {
            return res.status(400).json({ error: 'All fields required' });
        }

        if (req.app.locals.dbMode === 'mongo') {
            const user = new User({ username, email, password });
            await user.save();
        } else {
            // In-memory fallback
            const db = req.app.locals.inMemoryDB;
            const exists = db.users.find(u => u.email === email);
            if (exists) return res.status(400).json({ error: 'User already exists' });
            const hashed = await bcrypt.hash(password, 10);
            db.users.push({ _id: String(Date.now()), username, email, password: hashed });
        }

        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        let user;
        if (req.app.locals.dbMode === 'mongo') {
            user = await User.findOne({ email });
            if (!user || !(await user.comparePassword(password))) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }
        } else {
            // In-memory fallback
            const db = req.app.locals.inMemoryDB;
            user = db.users.find(u => u.email === email);
            if (!user) return res.status(401).json({ error: 'Invalid credentials' });
            const valid = await bcrypt.compare(password, user.password);
            if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'nexus_secret', { expiresIn: '1d' });
        res.json({ token, user: { id: user._id, username: user.username, email: user.email } });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
