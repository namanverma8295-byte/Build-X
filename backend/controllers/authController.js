const bcrypt = require('bcryptjs');
const User = require('../models/User');



const signup = async (req, res) => {
    try {
        const { username, password, handle } = req.body;


        if (
            typeof username !== 'string' ||
            typeof password !== 'string' ||
            typeof handle !== 'string' ||
            !username.trim() ||
            !password ||
            !handle.trim()
        ) {
            return res.status(400).json({
                message: 'Username, password and handle are required'
            });
        }


        const existingUser = await User.findOne({
            $or: [
                { username: username.trim() },
                { handle: handle.trim().toLowerCase() }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'Username or handle already exists'
            });
        }


        const hashedPassword = await bcrypt.hash(password, 10);

   
        const newUser = await User.create({
            username: username.trim(),
            password: hashedPassword,
            handle: handle.trim().toLowerCase()
        });


        const user = newUser.toObject();
        delete user.password;

        res.status(201).json({
            message: 'User registered successfully',
            user
        });

    } catch (error) {
        console.error('Signup error:', error);

        res.status(500).json({
            message: 'Error registering user'
        });
    }
};



const login = async (req, res) => {
    try {
        const { username, password } = req.body;

        if (
            typeof username !== 'string' ||
            typeof password !== 'string' ||
            !username.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: 'Username and password are required'
            });
        }

       
        const user = await User.findOne({
            $or: [
                { username: username.trim() },
                { handle: username.trim().toLowerCase() }
            ]
        });

        if (!user) {
            return res.status(401).json({
                message: 'Invalid username or password'
            });
        }

      
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: 'Invalid username or password'
            });
        }

        const userData = user.toObject();
        delete userData.password;

        res.status(200).json({
            message: 'Login successful',
            user: userData
        });

    } catch (error) {
        console.error('Login error:', error);

        res.status(500).json({
            message: 'Error logging in'
        });
    }
};



const getMe = async (req, res) => {
    try {
        const userId = req.headers['userid'];

        if (!userId) {
            return res.status(400).json({
                message: 'User ID is required'
            });
        }

        const user = await User.findById(userId).select('-password');

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.status(200).json({
            message: 'User fetched successfully',
            user
        });

    } catch (error) {
        console.error('Get current user error:', error);

        res.status(500).json({
            message: 'Error fetching user'
        });
    }
};

module.exports = {
    signup,
    login,
    getMe
};