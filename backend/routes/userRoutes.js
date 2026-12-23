
const express = require('express');
const router = express.Router();

const {
    completeOnboarding,
    getUserByHandle,
    getProfilePosts,
    updateProfile,
    toggleFollow
} = require('../controllers/userController');

router.put('/onboarding', completeOnboarding);

router.put('/profile', updateProfile);

router.post('/:id/follow', toggleFollow);

router.get('/:handle/posts', getProfilePosts);

router.get('/:handle', getUserByHandle);

module.exports = router;
