
const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
    {
        content: {
            type: String,
            required: true,
            trim: true,
            maxlength: 280
        },

        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },

        parentPostId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Post',
            default: null
        },
        repostCount: {
            type: Number,
            default: 0
        },

        repostOf: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Post',
            default: null
        },

        likes: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }],

        bookmarks: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }],

        hashtags: [{
            type: String
        }],

        mentions: [{
            type: String
        }],

        views: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

const Post = mongoose.model('Post', postSchema);

module.exports = Post;
