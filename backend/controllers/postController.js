const Post = require('../models/Post');
const User = require('../models/User');
const { createNotification } = require('./notificationController');
const mongoose = require('mongoose');


const getAllPosts = async (req, res) => {
    try {
        const posts = await Post.find()
            .sort({ createdAt: -1 })
            .populate('author', 'username handle name');

        res.status(200).json(posts);

    } catch (error) {
        res.status(500).json({
            message: 'Error fetching posts',
            error: error.message
        });
    }
};

const getPostById = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id)
            .populate('author', 'username handle name');

        if (!post) {
            return res.status(404).json({
                message: 'Post not found'
            });
        }

        const replies = await Post.find({
            parentPostId: post._id
        })
            .sort({ createdAt: -1 })
            .populate('author', 'username handle name');

        res.status(200).json({
            post,
            replies
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error fetching post',
            error: error.message
        });
    }
};

const createPost = async (req, res) => {
    try {
        const userId = req.headers['userid'];
        const { content, parentPostId } = req.body;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: 'Valid user ID is required'
            });
        }

        if (!content || !content.trim()) {
            return res.status(400).json({
                message: 'Post content is required'
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        if (parentPostId) {
            if (!mongoose.Types.ObjectId.isValid(parentPostId)) {
                return res.status(400).json({
                    message: 'Invalid parent post ID'
                });
            }

            const parentPost = await Post.findById(parentPostId);

            if (!parentPost) {
                return res.status(404).json({
                    message: 'Parent post not found'
                });
            }
        }

        const hashtags = content.match(/#[a-zA-Z0-9_]+/g) || [];
        const mentions = content.match(/@[a-zA-Z0-9_]+/g) || [];

        const post = await Post.create({
            content: content.trim(),
            author: userId,
            parentPostId: parentPostId || null,
            hashtags,
            mentions
        });

        const mentionedHandles = [
            ...new Set(
                mentions.map(mention =>
                    mention.slice(1).toLowerCase()
                )
            )
        ];

        if (mentionedHandles.length > 0) {
            const mentionedUsers = await User.find({
                handle: { $in: mentionedHandles }
            }).select('_id');

            for (const mentionedUser of mentionedUsers) {
                try {
                    await createNotification(
                        mentionedUser._id,
                        userId,
                        'mention',
                        post._id
                    );
                } catch (notificationError) {
                    console.error(
                        'Mention notification failed:',
                        notificationError.message
                    );
                }
            }
        }

        const populatedPost = await Post.findById(post._id)
            .populate('author', 'username handle name');

        res.status(201).json({
            message: 'Post created successfully',
            post: populatedPost
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error creating post',
            error: error.message
        });
    }
};

const createReply = async (req, res) => {
    try {
        const userId = req.headers['userid'];
        const postId = req.params.id;
        const { content } = req.body;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: 'Valid user ID is required'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(postId)) {
            return res.status(400).json({
                message: 'Invalid post ID'
            });
        }

        if (!content || !content.trim()) {
            return res.status(400).json({
                message: 'Reply content is required'
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const parentPost = await Post.findById(postId);

        if (!parentPost) {
            return res.status(404).json({
                message: 'Post not found'
            });
        }

        const hashtags = content.match(/#[a-zA-Z0-9_]+/g) || [];
        const mentions = content.match(/@[a-zA-Z0-9_]+/g) || [];

        const reply = await Post.create({
            content: content.trim(),
            author: userId,
            parentPostId: postId,
            hashtags,
            mentions
        });

        try {
            await createNotification(
                parentPost.author,
                userId,
                'reply',
                parentPost._id
            );
        } catch (notificationError) {
            console.error(
                'Reply notification failed:',
                notificationError.message
            );
        }

        const mentionedHandles = [
            ...new Set(
                mentions.map(mention =>
                    mention.slice(1).toLowerCase()
                )
            )
        ];

        if (mentionedHandles.length > 0) {
            const mentionedUsers = await User.find({
                handle: { $in: mentionedHandles }
            }).select('_id');

            for (const mentionedUser of mentionedUsers) {
                try {
                    await createNotification(
                        mentionedUser._id,
                        userId,
                        'mention',
                        reply._id
                    );
                } catch (notificationError) {
                    console.error(
                        'Mention notification failed:',
                        notificationError.message
                    );
                }
            }
        }

        const populatedReply = await Post.findById(reply._id)
            .populate('author', 'username handle name');

        res.status(201).json({
            message: 'Reply created successfully',
            reply: populatedReply
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error creating reply',
            error: error.message
        });
    }
};

const deleteReply = async (req, res) => {
    try {
        const userId = req.headers['userid'];
        const { id, replyId } = req.params;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: 'Valid user ID is required'
            });
        }

        if (
            !mongoose.Types.ObjectId.isValid(id) ||
            !mongoose.Types.ObjectId.isValid(replyId)
        ) {
            return res.status(400).json({
                message: 'Invalid post ID or reply ID'
            });
        }

        const reply = await Post.findOne({
            _id: replyId,
            parentPostId: id
        });

        if (!reply) {
            return res.status(404).json({
                message: 'Reply not found'
            });
        }

        if (reply.author.toString() !== userId) {
            return res.status(403).json({
                message: 'You can only delete your own replies'
            });
        }

        await Post.findByIdAndDelete(replyId);

        res.status(200).json({
            message: 'Reply deleted successfully'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error deleting reply',
            error: error.message
        });
    }
};

const updatePost = async (req, res) => {
    try {
        const userId = req.headers['userid'];
        const postId = req.params.id;
        const { content } = req.body;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: 'Valid user ID is required'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(postId)) {
            return res.status(400).json({
                message: 'Invalid post ID'
            });
        }

        if (!content || !content.trim()) {
            return res.status(400).json({
                message: 'Post content is required'
            });
        }

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                message: 'Post not found'
            });
        }

        if (post.author.toString() !== userId) {
            return res.status(403).json({
                message: 'You can only update your own posts'
            });
        }

        post.content = content.trim();
        post.hashtags = content.match(/#[a-zA-Z0-9_]+/g) || [];
        post.mentions = content.match(/@[a-zA-Z0-9_]+/g) || [];

        await post.save();

        res.status(200).json({
            message: 'Post updated successfully',
            post
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error updating post',
            error: error.message
        });
    }
};

const deletePost = async (req, res) => {
    try {
        const userId = req.headers['userid'];
        const postId = req.params.id;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: 'Valid user ID is required'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(postId)) {
            return res.status(400).json({
                message: 'Invalid post ID'
            });
        }

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                message: 'Post not found'
            });
        }

        if (post.author.toString() !== userId) {
            return res.status(403).json({
                message: 'You can only delete your own posts'
            });
        }

        await Post.findByIdAndDelete(postId);

        res.status(200).json({
            message: 'Post deleted successfully'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error deleting post',
            error: error.message
        });
    }
};

const getFeed = async (req, res) => {
    try {
        const tab = req.query.tab || 'foryou';
        const userId = req.headers['userid'];

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: 'Valid user ID is required'
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        let query = {
            parentPostId: null
        };

        if (tab === 'following') {
            query.author = {
                $in: user.following
            };
        } else if (tab !== 'foryou') {
            return res.status(400).json({
                message: 'Invalid feed tab'
            });
        }

        const posts = await Post.find(query)
            .sort({ createdAt: -1 })
            .populate('author', 'username handle name')
            .populate({
                path: 'repostOf',
                select: 'content author repostCount createdAt',
                populate: {
                    path: 'author',
                    select: 'username handle name'
                }
            });

        const originalIds = posts.map(post =>
            post.repostOf
                ? post.repostOf._id
                : post._id
        );

        const userReposts = await Post.find({
            author: userId,
            repostOf: { $in: originalIds }
        }).select('repostOf');

        const repostedIds = new Set(
            userReposts.map(post => post.repostOf.toString())
        );

        const replyCounts = await Post.aggregate([
            {
                $match: {
                    parentPostId: { $in: originalIds }
                }
            },
            {
                $group: {
                    _id: '$parentPostId',
                    count: { $sum: 1 }
                }
            }
        ]);

        const replyCountMap = new Map(
            replyCounts.map(item => [
                item._id.toString(),
                item.count
            ])
        );

        const formattedPosts = posts.map(post => {
            const originalId = post.repostOf
                ? post.repostOf._id.toString()
                : post._id.toString();

            return {
                ...post.toObject(),

                isRepost: !!post.repostOf,

                isReposted: repostedIds.has(originalId),

                originalId,

                repostCount: post.repostOf
                    ? post.repostOf.repostCount || 0
                    : post.repostCount || 0,

                replyCount: replyCountMap.get(originalId) || 0
            };
        });

        res.status(200).json({
            message: 'Feed fetched successfully',
            posts: formattedPosts
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error fetching feed',
            error: error.message
        });
    }
};

const toggleLike = async (req, res) => {
    try {
        const userId = req.headers['userid'];
        const postId = req.params.id;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: 'Valid user ID is required'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(postId)) {
            return res.status(400).json({
                message: 'Invalid post ID'
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                message: 'Post not found'
            });
        }

        const alreadyLiked = post.likes.some(
            id => id.toString() === userId
        );

        if (alreadyLiked) {
            post.likes.pull(userId);
        } else {
            post.likes.addToSet(userId);
        }

        await post.save();

        if (!alreadyLiked) {
            try {
                await createNotification(
                    post.author,
                    userId,
                    'like',
                    post._id
                );
            } catch (notificationError) {
                console.error(
                    'Like notification failed:',
                    notificationError.message
                );
            }
        }

        res.status(200).json({
            message: alreadyLiked ? 'Like removed' : 'Post liked',
            post
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error toggling like',
            error: error.message
        });
    }
};

const toggleRepost = async (req, res) => {
    try {
        const userId = req.headers['userid'];
        const postId = req.params.id;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: 'Valid user ID is required'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(postId)) {
            return res.status(400).json({
                message: 'Invalid post ID'
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                message: 'Post not found'
            });
        }

        const originalPost = post.repostOf
            ? await Post.findById(post.repostOf)
            : post;

        if (!originalPost) {
            return res.status(404).json({
                message: 'Original post not found'
            });
        }

        const existingRepost = await Post.findOne({
            author: userId,
            repostOf: originalPost._id
        });

        if (existingRepost) {
            await Post.findByIdAndDelete(existingRepost._id);

            originalPost.repostCount = Math.max(
                0,
                (originalPost.repostCount || 0) - 1
            );

            await originalPost.save();

            return res.status(200).json({
                message: 'Repost removed',
                reposted: false,
                post: originalPost
            });
        }

        const repost = await Post.create({
            content: originalPost.content,
            author: userId,
            repostOf: originalPost._id
        });

        originalPost.repostCount =
            (originalPost.repostCount || 0) + 1;

        await originalPost.save();

        try {
            await createNotification(
                originalPost.author,
                userId,
                'repost',
                originalPost._id
            );
        } catch (notificationError) {
            console.error(
                'Repost notification failed:',
                notificationError.message
            );
        }

        res.status(201).json({
            message: 'Post reposted successfully',
            reposted: true,
            repost,
            post: originalPost
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error toggling repost',
            error: error.message
        });
    }
};

const toggleBookmark = async (req, res) => {
    try {
        const userId = req.headers['userid'];
        const postId = req.params.id;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: 'Valid user ID is required'
            });
        }

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                message: 'Post not found'
            });
        }

        const alreadyBookmarked = post.bookmarks.some(
            id => id.toString() === userId
        );

        if (alreadyBookmarked) {
            post.bookmarks.pull(userId);
        } else {
            post.bookmarks.addToSet(userId);
        }

        await post.save();

        res.status(200).json({
            message: alreadyBookmarked
                ? 'Bookmark removed'
                : 'Post bookmarked',
            post
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error toggling bookmark',
            error: error.message
        });
    }
};

module.exports = {
    getAllPosts,
    getPostById,
    createPost,
    createReply,
    deleteReply,
    updatePost,
    deletePost,
    getFeed,
    toggleLike,
    toggleRepost,
    toggleBookmark
};