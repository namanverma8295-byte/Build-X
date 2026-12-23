const express = require('express');
const router = express.Router();

const {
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
} = require('../controllers/postController');

router.get('/feed',getFeed);
router.get('/', getAllPosts);
router.get('/:id', getPostById);
router.post('/:id/like',toggleLike);
router.post('/:id/repost',toggleRepost);
router.post('/:id/reply',createReply);
router.delete('/:id/reply/:replyId',deleteReply);
router.post('/:id/bookmark',toggleBookmark);
router.post('/', createPost);
router.patch('/:id', updatePost);
router.delete('/:id', deletePost);

module.exports = router;