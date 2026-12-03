
import bcrypt from 'bcrypt';
import { body, validationResult } from 'express-validator';
import { createUser, authenticateUser, getAllUsers } from '../models/users.js';
import { getVolunteerProjects } from '../models/projects.js';

const userValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Full name is required')
        .isLength({ min: 2, max: 100 })
        .withMessage('Full name must be between 2 and 100 characters'),

    body('email')
        .trim()
        .notEmpty()
        .withMessage('Email address is required')
        .isEmail({ require_tld: true })
        .withMessage('Please provide a valid email address')
        .normalizeEmail(),

    body('password')
        .notEmpty()
        .withMessage('Password is required')
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters')
];

const showUserRegistrationForm = async (req, res) => {
    const title = 'User Registration';
    res.render('register', { title });
};

const processUserRegistrationForm = async (req, res) => {
    const results = validationResult(req);

    if (!results.isEmpty()) {
        results.array().forEach(error => {
            req.flash('error', error.msg);
        });

        return res.redirect('/register');
    }

    const { name, email, password } = req.body;

    try {
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        await createUser(name.trim(), email.trim().toLowerCase(), passwordHash);

        req.flash('success', 'Registration successful!');
        return res.redirect('/');
    } catch (error) {
        if (error.code === '23505') {
            req.flash('error', 'An account with this email already exists.');
            return res.redirect('/register');
        }

        console.error('User registration error:', error);
        req.flash('error', 'Registration could not be completed. Please try again.');
        return res.redirect('/register');
    }
};


const showLoginForm = async (req, res) => {
    if (req.query.loggedout === 'true') {
        req.flash('success', 'You have successfully logged out.');
        return res.redirect('/login');
    }

    const title = 'User Login';
    res.render('login', { title });
};

const processLoginForm = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await authenticateUser(
            email.trim().toLowerCase(),
            password
        );

        if (user) {
            req.session.user = user;

            req.flash('success', 'Login successful!');
            console.log('User logged in:', user);

            return res.redirect('/dashboard');
        }

        req.flash('error', 'Invalid email or password.');
        return res.redirect('/login');

    } catch (error) {
        console.error('Login error:', error);
        req.flash('error', 'Login could not be completed. Please try again.');
        return res.redirect('/login');
    }
};

const processLogout = async (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error('Logout error:', error);
            return res.redirect('/');
        }

        return res.redirect('/login?loggedout=true');
    });
};

const requireLogin = (req, res, next) => {
    if (!req.session.user) {
        req.flash('error', 'You must be logged in to access this page.');
        return res.redirect('/login');
    }

    next();
};

const requireRole = (role) => {
    return (req, res, next) => {
        if (!req.session.user) {
            req.flash('error', 'Please log in to access this page.');
            return res.redirect('/login');
        }

        if (req.session.user.role_name !== role) {
            req.flash('error', 'You are not authorized to access this page.');
            return res.redirect('/dashboard');
        }

        next();
    };
};

const showDashboard = async (req, res) => {
    const name = req.session.user.name;
    const email = req.session.user.email;
    const userId = req.session.user.user_id;

    const volunteerProjects = await getVolunteerProjects(userId);

    const title = 'Dashboard';

    res.render('dashboard', {
        title,
        name,
        email,
        volunteerProjects
    });
};

const showUsers = async (req, res) => {
    try {
        const users = await getAllUsers();

        const title = 'Registered Users';

        res.render('users', {
            title,
            users
        });
    } catch (error) {
        console.error('Error retrieving users:', error);
        req.flash('error', 'Unable to retrieve registered users.');
        return res.redirect('/dashboard');
    }
};

export {
    showUserRegistrationForm,
    processUserRegistrationForm,
    userValidation,
    showLoginForm,
    processLoginForm,
    processLogout,
    requireLogin,
    showDashboard,
    requireRole,
    showUsers
};
