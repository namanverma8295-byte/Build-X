import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import './Explore.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function Explore({ onPostClick, onUserClick, initialSearch = '' }) {
    const [search, setSearch] = useState(initialSearch);
    const [posts, setPosts] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        setSearch(initialSearch);
    }, [initialSearch]);

    useEffect(() => {
        const query = search.trim();

        if (!query) {
            setPosts([]);
            setUsers([]);
            setError('');
            setLoading(false);
            return;
        }

        const controller = new AbortController();

        const timer = setTimeout(async () => {
            try {
                setLoading(true);
                setError('');

                const response = await fetch(
                    `${API_URL}/api/search?q=${encodeURIComponent(query)}`,
                    { signal: controller.signal }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Search failed');
                }

                setPosts(data.posts || []);
                setUsers(data.users || []);
            } catch (error) {
                if (error.name !== 'AbortError') {
                    console.error('Search error:', error);
                    setError(error.message || 'Unable to search');
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }, 400);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [search]);

    function handleUserClick(user) {
        onUserClick({
            ...user,
            username: user.username,
            handle: user.handle
        });
    }

    function formatPost(post) {
        return {
            id: post._id,
            mongoId: post._id,
            actionId: post._id,
            name: post.author?.name || post.author?.username || 'Unknown',
            username: `@${post.author?.handle || ''}`,
            authorId: post.author?._id,
            content: post.content,
            time: new Date(post.createdAt).getTime(),
            replies: [],
            replyCount: 0,
            likes: post.likes?.length || 0,
            reposts: post.repostCount || 0,
            viewCount: post.views || 0,
            liked: false,
            reposted: false,
            bookmarked: false
        };
    }

    return (
        <div className="explore">
            <header className="explore-header">
                <h2>Explore</h2>
            </header>

            <div className="explore-search">
                <Search size={20} />
                <input
                    type="text"
                    placeholder="Search posts or users"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="explore-results">
                {!search.trim() ? (
                    <p className="explore-empty">
                        Search for posts or people.
                    </p>
                ) : loading ? (
                    <p className="explore-empty">Searching...</p>
                ) : error ? (
                    <p className="explore-empty">{error}</p>
                ) : posts.length === 0 && users.length === 0 ? (
                    <p className="explore-empty">No results found.</p>
                ) : (
                    <>
                        {users.length > 0 && (
                            <div className="explore-users">
                                <h3>People</h3>

                                {users.map((user) => (
                                    <div
                                        className="explore-post"
                                        key={user._id}
                                        onClick={() => handleUserClick(user)}
                                    >
                                        <strong>
                                            {user.name || user.username}
                                        </strong>
                                        <p>@{user.handle}</p>
                                        {user.bio && <p>{user.bio}</p>}
                                    </div>
                                ))}
                            </div>
                        )}

                        {posts.length > 0 && (
                            <div className="explore-posts">
                                <h3>Posts</h3>

                                {posts.map((post) => {
                                    const formattedPost = formatPost(post);

                                    return (
                                        <div
                                            className="explore-post"
                                            key={post._id}
                                            onClick={() => onPostClick(formattedPost)}
                                        >
                                            <div className="explore-user">
                                                <button
                                                    type="button"
                                                    className="explore-user-link"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleUserClick(post.author);
                                                    }}
                                                >
                                                    {formattedPost.name}
                                                </button>

                                                <span className="explore-username">
                                                    {formattedPost.username}
                                                </span>
                                            </div>

                                            <p>{post.content}</p>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default Explore;