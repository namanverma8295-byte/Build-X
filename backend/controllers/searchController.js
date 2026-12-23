
const Post = require('../models/Post');
const User = require('../models/User');

const search = async (req, res) => {
    try {
        const q = req.query.q;

        if (!q || !q.trim()) {
            return res.status(400).json({
                message: 'Search query is required'
            });
        }

        const searchTerm = q.trim();

        const regex = new RegExp(
            searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
            'i'
        );

        const posts = await Post.find({
            content: regex,
            parentPostId: null,
            repostOf: null
        })
            .sort({ createdAt: -1 })
            .populate('author', 'username handle name');

        const users = await User.find({
            $or: [
                { username: regex },
                { handle: regex },
                { name: regex }
            ]
        })
            .select('-password')
            .limit(20);

        res.status(200).json({
            message: 'Search completed successfully',
            posts,
            users
        });

    } catch (error) {
        console.error('Search error:', error);

        res.status(500).json({
            message: 'Error performing search'
        });
    }
};

module.exports = { search };
