import './Thread.css';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';

function formatContent(content) {
    if (!content) return null;

    return content.split(/(@[\w]+|#[\w]+)/g).map((part, index) => {
        if (part.startsWith('@')) {
            return (
                <span className="post-mention" key={index}>
                    {part}
                </span>
            );
        }

        if (part.startsWith('#')) {
            return (
                <span className="post-hashtag" key={index}>
                    {part}
                </span>
            );
        }

        return part;
    });
}

function Thread({
    post,
    onBack,
    onAddReply,
    onUserClick,
    loading,
    error
}) {
    const [reply, setReply] = useState('');
    const [submitting, setSubmitting] = useState(false);

    async function handleReply() {
        if (!reply.trim() || submitting) return;

        setSubmitting(true);

        try {
            const success = await onAddReply(post.id, reply.trim());

            if (success) {
                setReply('');
            }
        } finally {
            setSubmitting(false);
        }
    }

    function openUserProfile(name, username, authorId) {
        onUserClick({
            name,
            username,
            authorId
        });
    }

    return (
        <div className="thread">
            <header className="thread-header">
                <button onClick={onBack}>
                    <ArrowLeft size={20} />
                </button>
                <h2>Post</h2>
            </header>

            <div className="thread-original-post">
                <div className="thread-avatar">
                    {post.name?.[0] || '?'}
                </div>

                <div className="thread-post-main">
                    <button
                        type="button"
                        className="thread-user-link"
                        onClick={() =>
                            openUserProfile(
                                post.name,
                                post.username,
                                post.authorId
                            )
                        }
                    >
                        {post.name}
                    </button>

                    <button
                        type="button"
                        className="thread-username-link"
                        onClick={() =>
                            openUserProfile(
                                post.name,
                                post.username,
                                post.authorId
                            )
                        }
                    >
                        {post.username}
                    </button>

                    <p>{formatContent(post.content)}</p>
                </div>
            </div>

            <div className="reply-composer">
                <textarea
                    placeholder="Post your reply"
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    maxLength={280}
                    disabled={submitting}
                />

                <button
                    onClick={handleReply}
                    disabled={!reply.trim() || submitting}
                >
                    {submitting ? 'Replying...' : 'Reply'}
                </button>
            </div>

            {error && (
                <p className="no-replies">{error}</p>
            )}

            {loading ? (
                <p className="no-replies">Loading replies...</p>
            ) : (
                <div className="thread-replies">
                    {post.replies.length === 0 ? (
                        <p className="no-replies">
                            No replies yet. Be the first to reply!
                        </p>
                    ) : (
                        post.replies.map((item) => (
                            <div className="thread-reply" key={item.id}>
                                <div className="thread-avatar">
                                    {item.name?.[0] || '?'}
                                </div>

                                <div>
                                    <button
                                        type="button"
                                        className="thread-user-link"
                                        onClick={() =>
                                            openUserProfile(
                                                item.name,
                                                item.username,
                                                item.authorId
                                            )
                                        }
                                    >
                                        {item.name}
                                    </button>

                                    <button
                                        type="button"
                                        className="thread-username-link"
                                        onClick={() =>
                                            openUserProfile(
                                                item.name,
                                                item.username,
                                                item.authorId
                                            )
                                        }
                                    >
                                        {item.username}
                                    </button>

                                    <p>{formatContent(item.content)}</p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}

export default Thread;