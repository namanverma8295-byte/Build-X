

const express = require('express');
const router = express.Router();

const {
    getNotifications,
    markNotificationsAsRead
} = require('../controllers/notificationController');

router.get('/', getNotifications);

router.patch('/read', markNotificationsAsRead);

module.exports = router;

