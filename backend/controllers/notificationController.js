

const mongoose = require('mongoose');
const Notification = require('../models/Notification');
const User = require('../models/User');
const Post = require('../models/Post');

const createNotification = async (recipient, sender, type, post = null) => {
    try {
        if (
            !mongoose.Types.ObjectId.isValid(recipient) ||
            !mongoose.Types.ObjectId.isValid(sender)
        ) {
            throw new Error('Invalid recipient or sender ID');
        }

        const validTypes = [
            'like',
            'repost',
            'follow',
            'reply',
            'mention',
            'grok'
        ];

        if (!validTypes.includes(type)) {
            throw new Error('Invalid notification type');
        }

        if (recipient.toString() === sender.toString()) {
            return;
        }

        const recipientExists = await User.findById(recipient);
        const senderExists = await User.findById(sender);

        if (!recipientExists || !senderExists) {
            throw new Error('Recipient or sender does not exist');
        }

        if (post) {
            if (!mongoose.Types.ObjectId.isValid(post)) {
                throw new Error('Invalid post ID');
            }

            const postExists = await Post.findById(post);

            if (!postExists) {
                throw new Error('Related post does not exist');
            }
        }

        await Notification.create({
            recipient,
            sender,
            type,
            post
        });

    } catch (error) {
        console.error('Create notification error:', error.message);
        throw error;
    }
};

const getNotifications = async (req, res) => {
    try {
        const userId = req.headers['userid'];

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

        const notifications = await Notification.find({
            recipient: userId
        })
            .populate('sender', 'username handle name')
            .populate('post', 'content')
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: 'Notifications fetched successfully',
            notifications
        });

    } catch (error) {
        console.error('Get notifications error:', error);

        res.status(500).json({
            message: 'Error fetching notifications'
        });
    }
};

const markNotificationsAsRead = async (req, res) => {
    try {
        const userId = req.headers['userid'];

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

        const result = await Notification.updateMany(
            {
                recipient: userId,
                isRead: false
            },
            {
                $set: {
                    isRead: true
                }
            }
        );

        res.status(200).json({
            message: 'Notifications marked as read',
            modifiedCount: result.modifiedCount
        });

    } catch (error) {
        console.error('Mark notifications as read error:', error);

        res.status(500).json({
            message: 'Error marking notifications as read'
        });
    }
};

module.exports = {
    getNotifications,
    createNotification,
    markNotificationsAsRead
};

