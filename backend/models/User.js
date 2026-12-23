
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        handle: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true
        },

        name: {
            type: String,
            default: ''
        },

        bio: {
            type: String,
            default: ''
        },

        followers: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }],

        following: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }],

        onboarded: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

const User = mongoose.model('User', userSchema);

module.exports = User;
