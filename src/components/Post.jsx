import { useState, useEffect } from 'react';
import './Post.css';

import {
    MessageCircle,
    Repeat2,
    Heart,
    BarChart2,
    Bookmark,
    MoreHorizontal
} from 'lucide-react';

function getTime(time, currentTime) {
    const seconds = Math.floor((currentTime - time) / 1000);

    if (seconds < 60) return 'Just now';

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return minutes + 'm';

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return hours + 'h';

    const days = Math.floor(hours / 24);
    return days + 'd';
}

function formatContent(content) {
    return (content || '').split(/(@\w+|#\w+)/g).map((part, index) => {
        if (part.startsWith('@')) {
            return (
                <span key={index} className="mention">
                    {part}
                </span>
            );
        }

        if (part.startsWith('#')) {
            return (
                <span key={index} className="hashtag">
                    {part}
                </span>
            );
        }

        return part;
    });
}

function Post({
    post,
    currentUser,
    onDelete,
    onReply,
    onLike,
    onRepost,
    onBookmark,
    onUserClick
}) {
    const [currentTime, setCurrentTime] = useState(Date.now());
    const [showMenu, setShowMenu] = useState(false);

    const isOwner =
        (post.repostAuthorId || post.authorId) === currentUser?._id;

    const actionId = post.actionId || post.id;

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(Date.now());
        }, 60000);

        return () => clearInterval(timer);
    }, []);

    function openProfile() {
        onUserClick({
            name: post.name,
            username: post.username,
            authorId: post.authorId
        });
    }

    function openRepostProfile() {
        onUserClick({
            name: post.repostAuthorName,
            username: post.repostAuthorUsername,
            authorId: post.repostAuthorId
        });
    }

    return (
        <div className="post">

            <div className="post-main">

                {post.isRepost && (
                    <div className="repost-label">
                        <Repeat2 size={15} />
                        <button onClick={openRepostProfile}>
                            {post.repostAuthorName}
                        </button>
                        <span>reposted</span>
                    </div>
                )}

                <div className="post-body">
                    <button
                        className="post-avatar post-user-link"
                        onClick={openProfile}
                    >
                        {(post.name || 'U')[0].toUpperCase()}
                    </button>

                    <div className="post-main-content">

                        <div className="post-header">
                            <button
                                className="post-name-link"
                                onClick={openProfile}
                            >
                                {post.name}
                            </button>

                            <button
                                className="post-username-link"
                                onClick={openProfile}
                            >
                                {post.username}
                            </button>

                            <span>
                                · {getTime(post.time, currentTime)}
                            </span>

                            <button
                                className="post-options"
                                onClick={() => setShowMenu(!showMenu)}
                            >
                                <MoreHorizontal size={20} />
                            </button>

                            {showMenu && (
                                <div className="post-menu">
                                    {isOwner && (
                                        <button
                                            onClick={() => {
                                                onDelete(post.mongoId || post.id);
                                                setShowMenu(false);
                                            }}
                                        >
                                            Delete
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="post-content">
                            <p>{formatContent(post.content)}</p>
                        </div>

                        <div className="post-actions">

                            <button onClick={() => onReply(post)}>
                                <MessageCircle size={18} />
                                {post.replyCount || 0}
                            </button>

                            <button
                                onClick={() => onRepost(actionId)}
                                style={{
                                    color: post.reposted
                                        ? '#00BA7C'
                                        : 'inherit'
                                }}
                            >
                                <Repeat2 size={18} />
                                {post.reposts || 0}
                            </button>

                            <button onClick={() => onLike(actionId)}>
                                <Heart
                                    size={18}
                                    fill={post.liked ? 'red' : 'none'}
                                    color={
                                        post.liked ? 'red' : 'currentColor'
                                    }
                                />
                                {post.likes || 0}
                            </button>

                            <button>
                                <BarChart2 size={18} />
                                {post.viewCount || 0}
                            </button>

                            <button
                                onClick={() => onBookmark(actionId)}
                                style={{
                                    color: post.bookmarked
                                        ? '#1D9BF0'
                                        : 'inherit'
                                }}
                            >
                                <Bookmark
                                    size={18}
                                    fill={
                                        post.bookmarked
                                            ? '#1D9BF0'
                                            : 'none'
                                    }
                                />
                            </button>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Post;