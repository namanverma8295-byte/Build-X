
import './Bookmark.css';
import { Bookmark, MessageCircle } from 'lucide-react';

function BookmarkPage({ posts, onPostClick, onBookmark }) {
    const bookmarkedPosts = posts.filter(
        (post) => post.bookmarked
    );

    return (
        <div className="bookmark-page">

            <header className="bookmark-header">
                <h2>Bookmarks</h2>
                <p>Your saved posts</p>
            </header>

            <div className="bookmark-feed">

                {bookmarkedPosts.length === 0 ? (
                    <div className="bookmark-empty">
                        <Bookmark size={45} />
                        <h2>Save posts for later</h2>
                        <p>
                            Bookmark posts to easily find them again.
                        </p>
                    </div>
                ) : (
                    bookmarkedPosts.map((post) => (
                        <div
                            className="bookmark-post"
                            key={post.id}
                            onClick={() => onPostClick(post)}
                        >
                            <div className="bookmark-avatar">
                                {post.name[0]?.toUpperCase()}
                            </div>

                            <div className="bookmark-post-main">

                                <div className="bookmark-post-header">
                                    <strong>{post.name}</strong>
                                    <span>{post.username}</span>
                                </div>

                                <p>{post.content}</p>

                                <div className="bookmark-post-actions">
                                    <span>
                                        <MessageCircle size={16} />
                                        {post.replies.length}
                                    </span>

                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onBookmark(post.id);
                                        }}
                                        title="Remove bookmark"
                                    >
                                        <Bookmark
                                            size={18}
                                            fill="#1D9BF0"
                                            color="#1D9BF0"
                                        />
                                    </button>
                                </div>

                            </div>
                        </div>
                    ))
                )}

            </div>
        </div>
    );
}

export default BookmarkPage;
