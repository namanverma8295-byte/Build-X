import { useState } from 'react';
import './PostComposer.css';

function PostComposer({ onPost, error, currentUser }) {
    const [content, setContent] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const displayName =
        currentUser?.name?.trim() ||
        currentUser?.username?.trim() ||
        currentUser?.handle?.trim() ||
        'User';

    const initials = displayName
        .replace(/^@/, '')
        .split(/[\s._-]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(word => word[0].toUpperCase())
        .join('');

    async function handleSubmit() {
        const trimmedContent = content.trim();

        if (!trimmedContent || submitting) {
            return;
        }

        setSubmitting(true);

        try {
            const success = await onPost(trimmedContent);

            if (success) {
                setContent("");
            }
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="post-composer">
            <div className="composer-avatar">
                {initials}
            </div>

            <div className="composer-main">
                <textarea
                    placeholder="What's happening?"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    maxLength={280}
                    disabled={submitting}
                />

                {error && (
                    <p className="composer-error">
                        {error}
                    </p>
                )}

                <div className="composer-footer">
                    <span>
                        {content.length}/280
                    </span>

                    <button
                        disabled={!content.trim() || submitting}
                        onClick={handleSubmit}
                    >
                        {submitting ? 'Posting...' : 'Post'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default PostComposer;