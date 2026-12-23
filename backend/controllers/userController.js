
const mongoose = require('mongoose');
const User = require('../models/User');
const Post = require('../models/Post');
const { createNotification } = require('./notificationController');

const completeOnboarding = async (req, res) => {
    try {
        const userId = req.headers['userid'];
        const { name, bio } = req.body;

        if (!userId) {
            return res.status(400).json({
                message: 'User ID is required'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: 'Invalid user ID'
            });
        }

        if (typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({
                message: 'Name is required'
            });
        }

        if (bio !== undefined && typeof bio !== 'string') {
            return res.status(400).json({
                message: 'Bio must be a string'
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            {
                name: name.trim(),
                bio: bio ? bio.trim() : '',
                onboarded: true
            },
            {
                new: true,
                runValidators: true
            }
        ).select('-password');

        if (!updatedUser) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.status(200).json({
            message: 'Onboarding completed successfully',
            user: updatedUser
        });

    } catch (error) {
        console.error('Onboarding error:', error);

        res.status(500).json({
            message: 'Error completing onboarding'
        });
    }
};

const getUserByHandle = async (req, res) => {
    try {
        const handle = req.params.handle.toLowerCase();

        const user = await User.findOne({
            handle
        }).select('-password');

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.status(200).json({
            message: 'User profile fetched successfully',
            user
        });

    } catch (error) {
        console.error('Get user error:', error);

        res.status(500).json({
            message: 'Error fetching user profile'
        });
    }
};

const getProfilePosts = async (req, res) => {
    try {
        const handle = req.params.handle.toLowerCase();
        const tab = req.query.tab || 'posts';
        const currentUserId = req.headers['userid'];

        const user = await User.findOne({ handle });

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        // Only the profile owner can view their bookmarks
        if (tab === 'bookmarks') {
            if (!currentUserId) {
                return res.status(401).json({
                    message: 'User ID is required'
                });
            }

            if (currentUserId !== user._id.toString()) {
                return res.status(403).json({
                    message: 'You cannot view another user bookmarks'
                });
            }
        }

        let query = {};

        if (tab === 'posts') {
            query = {
                author: user._id,
                parentPostId: null,
                repostOf: null
            };
        } else if (tab === 'replies') {
            query = {
                author: user._id,
                parentPostId: { $ne: null }
            };
        } else if (tab === 'likes') {
            query = {
                likes: user._id
            };
        } else if (tab === 'bookmarks') {
            query = {
                bookmarks: user._id
            };
        } else if (tab === 'reposts') {
            query = {
                author: user._id,
                repostOf: { $ne: null }
            };
        } else {
            return res.status(400).json({
                message: 'Invalid profile tab'
            });
        }

        const posts = await Post.find(query)
            .sort({ createdAt: -1 })
            .populate('author', 'username handle name')
            .populate('parentPostId')
            .populate('repostOf');

        res.status(200).json({
            message: 'Profile posts fetched successfully',
            user: {
                _id: user._id,
                username: user.username,
                handle: user.handle,
                name: user.name
            },
            posts
        });

    } catch (error) {
        console.error('Get profile posts error:', error);

        res.status(500).json({
            message: 'Error fetching profile posts'
        });
    }
};

const updateProfile = async (req, res) => {
    try {
        const userId = req.headers['userid'];
        const { name, bio } = req.body;

        if (!userId) {
            return res.status(400).json({
                message: 'User ID is required'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: 'Invalid user ID'
            });
        }

        if (
            name !== undefined &&
            (typeof name !== 'string' || !name.trim())
        ) {
            return res.status(400).json({
                message: 'Name must be a non-empty string'
            });
        }

        if (bio !== undefined && typeof bio !== 'string') {
            return res.status(400).json({
                message: 'Bio must be a string'
            });
        }

        const updates = {};

        if (name !== undefined) {
            updates.name = name.trim();
        }

        if (bio !== undefined) {
            updates.bio = bio.trim();
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: 'No profile information provided'
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            updates,
            {
                new: true,
                runValidators: true
            }
        ).select('-password');

        if (!updatedUser) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.status(200).json({
            message: 'Profile updated successfully',
            user: updatedUser
        });

    } catch (error) {
        console.error('Update profile error:', error);

        res.status(500).json({
            message: 'Error updating profile'
        });
    }
};

const toggleFollow = async (req, res) => {
    try {
        const currentUserId = req.headers['userid'];
        const targetUserId = req.params.id;

        if (!currentUserId) {
            return res.status(400).json({
                message: 'User ID is required'
            });
        }

        if (
            !mongoose.Types.ObjectId.isValid(currentUserId) ||
            !mongoose.Types.ObjectId.isValid(targetUserId)
        ) {
            return res.status(400).json({
                message: 'Invalid user ID'
            });
        }

        if (currentUserId === targetUserId) {
            return res.status(400).json({
                message: 'You cannot follow yourself'
            });
        }

        const currentUser = await User.findById(currentUserId);
        const targetUser = await User.findById(targetUserId);

        if (!currentUser || !targetUser) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const isFollowing = currentUser.following.some(
            id => id.toString() === targetUserId
        );

        if (isFollowing) {
            currentUser.following.pull(targetUserId);
            targetUser.followers.pull(currentUserId);
        } else {
            currentUser.following.addToSet(targetUserId);
            targetUser.followers.addToSet(currentUserId);
        }

        await currentUser.save();
        await targetUser.save();

        if (!isFollowing) {
            try {
                await createNotification(
                    targetUserId,
                    currentUserId,
                    'follow'
                );
            } catch (notificationError) {
                console.error(
                    'Follow notification failed:',
                    notificationError.message
                );
            }
        }

        res.status(200).json({
            message: isFollowing
                ? 'User unfollowed successfully'
                : 'User followed successfully',
            following: !isFollowing
        });

    } catch (error) {
        console.error('Follow user error:', error);

        res.status(500).json({
            message: 'Error following user'
        });
    }
};

module.exports = {
    completeOnboarding,
    getUserByHandle,
    getProfilePosts,
    updateProfile,
    toggleFollow
};

