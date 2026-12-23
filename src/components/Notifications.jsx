import { useEffect, useState } from 'react';
import './Notifications.css';
import {
    Heart,
    Repeat2,
    MessageCircle,
    UserPlus,
    AtSign,
    Sparkles
} from 'lucide-react';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function Notifications({
    currentUser,
    posts,
    onPostClick,
    onUserClick
}) {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let ignore = false;

        async function fetchNotifications() {
            if (!currentUser?._id) {
                setError('Please log in to view notifications.');
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(
                    `${API_URL}/api/notifications`,
                    {
                        headers: {
                            userid: currentUser._id
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || 'Unable to load notifications.'
                    );
                }

                if (!ignore) {
                    setNotifications(data.notifications || []);

                    // Mark notifications as read.
                    await fetch(
                        `${API_URL}/api/notifications/read`,
                        {
                            method: 'PATCH',
                            headers: {
                                userid: currentUser._id
                            }
                        }
                    );
                }

            } catch (err) {
                if (!ignore) {
                    setError(
                        err.message || 'Something went wrong.'
                    );
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        fetchNotifications();

        return () => {
            ignore = true;
        };
    }, [currentUser?._id]);

    function getIcon(type) {
        switch (type) {
            case 'like':
                return <Heart size={22} fill="#F91880" color="#F91880" />;

            case 'repost':
                return <Repeat2 size={22} color="#00BA7C" />;

            case 'reply':
                return <MessageCircle size={22} color="#1D9BF0" />;

            case 'follow':
                return <UserPlus size={22} color="#1D9BF0" />;

            case 'mention':
                return <AtSign size={22} color="#1D9BF0" />;

            case 'grok':
                return <Sparkles size={22} color="#1D9BF0" />;

            default:
                return <MessageCircle size={22} />;
        }
    }

    function getMessage(type) {
        switch (type) {
            case 'like':
                return 'liked your post.';

            case 'repost':
                return 'reposted your post.';

            case 'reply':
                return 'replied to your post.';

            case 'follow':
                return 'followed you.';

            case 'mention':
                return 'mentioned you in a post.';

            case 'grok':
                return 'Grok responded to your post.';

            default:
                return 'interacted with you.';
        }
    }

    function handleClick(notification) {
        if (notification.type === 'follow') {
            if (notification.sender?.handle) {
                onUserClick({
                    ...notification.sender,
                    handle: notification.sender.handle,
                    username: `@${notification.sender.handle}`
                });
            }

            return;
        }

        if (notification.post) {
            const postId = notification.post._id;

            const matchingPost = posts.find(
                (item) =>
                    String(item.mongoId) === String(postId) ||
                    String(item.id) === String(postId)
            );

            if (matchingPost) {
                onPostClick(matchingPost);
            }
        }
    }

    function getTime(date) {
        if (!date) return '';

        const seconds = Math.floor(
            (Date.now() - new Date(date).getTime()) / 1000
        );

        if (seconds < 60) return 'now';

        if (seconds < 3600) {
            return `${Math.floor(seconds / 60)}m`;
        }

        if (seconds < 86400) {
            return `${Math.floor(seconds / 3600)}h`;
        }

        return `${Math.floor(seconds / 86400)}d`;
    }

    return (
        <div className="notifications-page">
            <div className="notifications-header">
                <h2>Notifications</h2>
            </div>

            <div className="notifications-list">
                {loading ? (
                    <p className="no-notifications">
                        Loading notifications...
                    </p>
                ) : error ? (
                    <p className="no-notifications">
                        {error}
                    </p>
                ) : notifications.length === 0 ? (
                    <p className="no-notifications">
                        No notifications yet.
                    </p>
                ) : (
                    notifications.map((notification) => (
                        <div
                            className="notification-item"
                            key={notification._id}
                            onClick={() => handleClick(notification)}
                        >
                            <div className="notification-icon">
                                {getIcon(notification.type)}
                            </div>

                            <div className="notification-content">
                                <div className="notification-avatar">
                                    {notification.sender?.name?.[0]?.toUpperCase() || '?'}
                                </div>

                                <p>
                                    <strong>
                                        {notification.sender?.name || 'Unknown user'}
                                    </strong>{' '}
                                    <span>
                                        {getMessage(notification.type)}
                                    </span>
                                </p>

                                <span className="notification-username">
                                    @{notification.sender?.handle || 'unknown'}
                                    {' · '}
                                    {getTime(notification.createdAt)}
                                </span>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default Notifications;