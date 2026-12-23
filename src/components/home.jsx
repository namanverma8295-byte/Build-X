import Thread from './Thread';
import './home.css';
import { useState, useEffect } from 'react';
import PostComposer from './PostComposer';
import Post from './Post';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function Home({ posts, setPosts, currentUser, onUserClick }) {
    const [current, change] = useState("For you");
    const [selectedPost, setSelectedPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [postError, setPostError] = useState('');
    const [threadLoading, setThreadLoading] = useState(false);
    const [threadError, setThreadError] = useState('');

    // Convert a feed entry into the format used by Post.jsx.
    function formatPost(post) {
        const isRepost = !!post.repostOf;

        // For reposts, use the original post for content and actions.
        const original = isRepost ? post.repostOf : post;

        const originalAuthor = original.author;
        const repostAuthor = isRepost ? post.author : null;

        const userId = currentUser._id;

        return {
            // Feed document ID: used for deleting a repost.
            id: post._id,
            mongoId: post._id,

            // Original post ID: used for likes, reposts, bookmarks and replies.
            actionId: original._id,

            name:
                originalAuthor?.name ||
                originalAuthor?.username ||
                'Unknown',

            username: `@${originalAuthor?.handle || ''}`,
            authorId: originalAuthor?._id,

            time: new Date(original.createdAt).getTime(),
            content: original.content,

            replies: [],
            replyCount: post.replyCount || 0,

            likes: original.likes?.length || 0,
            reposts: original.repostCount || 0,
            viewCount: original.views || 0,

            liked: original.likes?.some(
                (id) => (id._id || id).toString() === userId
            ) || false,

            reposted: !!post.isReposted,
            bookmarked: original.bookmarks?.some(
                (id) => (id._id || id).toString() === userId
            ) || false,

            // Information about the person who reposted it.
            isRepost,

            repostAuthorId: repostAuthor?._id,

            repostAuthorName:
                repostAuthor?.name ||
                repostAuthor?.username ||
                '',

            repostAuthorUsername:
                repostAuthor?.handle
                    ? `@${repostAuthor.handle}`
                    : ''
        };
    }

    function formatReply(reply) {
        return {
            id: reply._id,
            name: reply.author?.name || reply.author?.username || 'Unknown',
            username: `@${reply.author?.handle || ''}`,
            authorId: reply.author?._id,
            content: reply.content,
            time: new Date(reply.createdAt).getTime()
        };
    }

    // Fetch the selected feed.
    async function fetchFeed(showLoading = true) {
        try {
            if (showLoading) {
                setLoading(true);
            }

            setError('');

            const tab = current === "For you" ? "foryou" : "following";

            const response = await fetch(
                `${API_URL}/api/posts/feed?tab=${tab}`,
                {
                    headers: {
                        userid: currentUser._id
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch posts');
            }

            setPosts((data.posts || []).map(formatPost));

        } catch (error) {
            console.error('Feed error:', error);
            setError(error.message || 'Unable to load posts');
        } finally {
            if (showLoading) {
                setLoading(false);
            }
        }
    }

    useEffect(() => {
        fetchFeed();
    }, [current, currentUser._id]);

    async function deletePost(postId) {
        try {
            setPostError('');

            const response = await fetch(
                `${API_URL}/api/posts/${postId}`,
                {
                    method: 'DELETE',
                    headers: {
                        userid: currentUser._id
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to delete post');
            }

            setPosts((previousPosts) =>
                previousPosts.filter(
                    (post) => post.mongoId !== postId
                )
            );

            if (selectedPost?.id === postId) {
                setSelectedPost(null);
            }

        } catch (error) {
            console.error('Delete post error:', error);
            setPostError(error.message || 'Unable to delete post');
            alert(error.message || 'Unable to delete post');
        }
    }

    async function addPost(content) {
        try {
            setPostError('');

            const response = await fetch(`${API_URL}/api/posts`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    userid: currentUser._id
                },
                body: JSON.stringify({ content })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to create post');
            }

            const createdPost = data.post || data;
            const postId = createdPost._id;

            if (!postId) {
                throw new Error('Post ID was not returned');
            }

            const postResponse = await fetch(
                `${API_URL}/api/posts/${postId}`
            );

            const postData = await postResponse.json();

            if (!postResponse.ok) {
                throw new Error(
                    postData.message || 'Post saved, but could not be loaded'
                );
            }

            const savedPost = postData.post || postData;
            const formattedPost = formatPost(savedPost);

            formattedPost.replyCount = (postData.replies || []).length;

            setPosts((previousPosts) => [
                formattedPost,
                ...previousPosts.filter(
                    (post) => post.id !== formattedPost.id
                )
            ]);

            return true;

        } catch (error) {
            console.error('Create post error:', error);
            setPostError(error.message || 'Unable to create post');
            return false;
        }
    }

    async function addReply(postId, content) {
        try {
            setThreadError('');

            const response = await fetch(
                `${API_URL}/api/posts/${postId}/reply`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        userid: currentUser._id
                    },
                    body: JSON.stringify({ content })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to create reply');
            }

            const newReply = formatReply(data.reply);

            setSelectedPost((previousPost) =>
                previousPost && previousPost.id === postId
                    ? {
                        ...previousPost,
                        replies: [...previousPost.replies, newReply],
                        replyCount: (previousPost.replyCount || 0) + 1
                    }
                    : previousPost
            );

            setPosts((previousPosts) =>
                previousPosts.map((post) =>
                    post.actionId === postId
                        ? {
                            ...post,
                            replyCount: (post.replyCount || 0) + 1
                        }
                        : post
                )
            );

            return true;

        } catch (error) {
            console.error('Reply error:', error);
            setThreadError(error.message || 'Unable to send reply');
            return false;
        }
    }

    async function handlePostOpen(post) {
        const originalPostId = post.actionId || post.id;

        setSelectedPost({
            ...post,
            id: originalPostId,
            mongoId: originalPostId,
            actionId: originalPostId,
            isRepost: false,
            replies: []
        });

        setThreadLoading(true);
        setThreadError('');

        try {
            const response = await fetch(
                `${API_URL}/api/posts/${originalPostId}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch thread');
            }

            const originalPost = data.post || data;
            const replies = data.replies || originalPost.replies || [];

            setSelectedPost({
                ...formatPost(originalPost),
                id: originalPost._id,
                mongoId: originalPost._id,
                actionId: originalPost._id,
                isRepost: false,
                replies: replies.map(formatReply),
                replyCount: replies.length
            });

        } catch (error) {
            console.error('Thread error:', error);
            setThreadError(error.message || 'Unable to load thread');
        } finally {
            setThreadLoading(false);
        }
    }

    async function performPostAction(postId, action, actionName) {
        try {
            const response = await fetch(
                `${API_URL}/api/posts/${postId}/${action}`,
                {
                    method: 'POST',
                    headers: {
                        userid: currentUser._id
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || `Failed to ${actionName} post`
                );
            }

            // Reload the feed so repost entries and all counts stay accurate.
            await fetchFeed(false);

        } catch (error) {
            console.error(`${actionName} error:`, error);
            alert(error.message || `Unable to ${actionName} post`);
        }
    }

    function toggleLike(postId) {
        performPostAction(postId, 'like', 'like');
    }

    function toggleRepost(postId) {
        performPostAction(postId, 'repost', 'repost');
    }

    function toggleBookmark(postId) {
        performPostAction(postId, 'bookmark', 'bookmark');
    }

    if (selectedPost) {
        return (
            <Thread
                post={selectedPost}
                onBack={() => {
                    setSelectedPost(null);
                    setThreadError('');
                }}
                onAddReply={addReply}
                onUserClick={onUserClick}
                loading={threadLoading}
                error={threadError}
            />
        );
    }

    return (
        <div className="home">
            <header className="home-header">
                <h2>Home</h2>
            </header>

            <div className="feed-tabs">
                {["For you", "Following"].map((tab) => (
                    <button
                        key={tab}
                        className={tab === current ? 'active' : ''}
                        onClick={() => change(tab)}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            <PostComposer
                onPost={addPost}
                error={postError}
                currentUser={currentUser}
            />

            <div className="post-feed">
                {loading ? (
                    <p className="empty-feed">Loading posts...</p>
                ) : error ? (
                    <p className="empty-feed">{error}</p>
                ) : posts.length === 0 ? (
                    <p className="empty-feed">
                        No posts yet. Follow some accounts to see their posts here.
                    </p>
                ) : (
                    posts.map((post) => (
                        <Post
                            key={post.id}
                            post={post}
                            currentUser={currentUser}
                            onDelete={deletePost}
                            onReply={handlePostOpen}
                            onLike={toggleLike}
                            onRepost={toggleRepost}
                            onBookmark={toggleBookmark}
                            onUserClick={onUserClick}
                        />
                    ))
                )}
            </div>
        </div>
    );
}

export default Home;