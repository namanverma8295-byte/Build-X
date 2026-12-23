
import { useState, useEffect } from 'react';
import './Profile.css';
import { ArrowLeft, CalendarDays, MapPin } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function Profile({ currentUser, profileUser, onBack }) {
    const [activeTab, setActiveTab] = useState('Posts');
    const [user, setUser] = useState(profileUser || currentUser);
    const [profilePosts, setProfilePosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [followLoading, setFollowLoading] = useState(false);

    const handle = (
        profileUser?.handle ||
        profileUser?.username ||
        currentUser?.handle ||
        currentUser?.username ||
        ''
    ).replace(/^@/, '').toLowerCase();

    const isOwnProfile =
        !profileUser ||
        profileUser._id === currentUser._id;

    const isFollowing = user?.followers?.some((follower) => {
        const followerId = follower?._id || follower;
        return String(followerId) === String(currentUser._id);
    }) || false;

    const tabs = isOwnProfile
        ? ['Posts', 'Replies', 'Media', 'Likes', 'Bookmarks']
        : ['Posts', 'Replies', 'Media', 'Likes'];

    useEffect(() => {
        let ignore = false;

        async function fetchProfile() {
            if (!handle) {
                setError('User handle not found.');
                setLoading(false);
                return;
            }

            setLoading(true);
            setError('');

            try {
                const headers = {
                    userid: currentUser._id
                };

                const [userResponse, postsResponse] = await Promise.all([
                    fetch(`${API_URL}/api/users/${handle}`, {
                        headers
                    }),

                    activeTab === 'Media'
                        ? Promise.resolve(null)
                        : fetch(
                            `${API_URL}/api/users/${handle}/posts?tab=${activeTab.toLowerCase()}`,
                            { headers }
                        )
                ]);

                const userData = await userResponse.json();

                if (!userResponse.ok) {
                    throw new Error(
                        userData.message || 'Unable to load profile.'
                    );
                }

                let postsData = { posts: [] };

                if (postsResponse) {
                    postsData = await postsResponse.json();

                    if (!postsResponse.ok) {
                        throw new Error(
                            postsData.message || 'Unable to load posts.'
                        );
                    }
                }

                if (!ignore) {
                    setUser(userData.user || userData);
                    setProfilePosts(postsData.posts || []);
                }

            } catch (err) {
                if (!ignore) {
                    setError(err.message || 'Something went wrong.');
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        fetchProfile();

        return () => {
            ignore = true;
        };
    }, [handle, activeTab, currentUser._id]);

    async function handleFollow() {
        if (!user?._id || followLoading) return;

        setFollowLoading(true);

        try {
            const response = await fetch(
                `${API_URL}/api/users/${user._id}/follow`,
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
                    data.message || 'Unable to update follow status.'
                );
            }

            // Fetch the updated profile from MongoDB.
            const profileResponse = await fetch(
                `${API_URL}/api/users/${handle}`,
                {
                    headers: {
                        userid: currentUser._id
                    }
                }
            );

            const profileData = await profileResponse.json();

            if (!profileResponse.ok) {
                throw new Error(
                    profileData.message || 'Unable to refresh profile.'
                );
            }

            setUser(profileData.user || profileData);

        } catch (err) {
            alert(err.message || 'Something went wrong.');
        } finally {
            setFollowLoading(false);
        }
    }

    function formatUsername(author) {
        if (!author) return '@unknown';

        return author.handle
            ? `@${author.handle}`
            : '@unknown';
    }

    function renderPost(post) {
        const author = post.author || {};

        return (
            <div className="profile-post" key={post._id}>
                <strong>{author.name || 'Unknown user'}</strong>
                <span>{formatUsername(author)}</span>
                <p>{post.content}</p>
            </div>
        );
    }

    return (
        <div className="profile">
            <header className="profile-header">
                <button onClick={onBack}>
                    <ArrowLeft size={20} />
                </button>

                <h2>{user?.name || 'Profile'}</h2>
            </header>

            <div className="profile-cover"></div>

            <div className="profile-info">
                <div className="profile-avatar">
                    {user?.name?.[0]?.toUpperCase() || '?'}
                </div>

                {isOwnProfile ? (
                    <button className="edit-profile">
                        Edit profile
                    </button>
                ) : (
                    <button
                        className="profile-follow-button"
                        onClick={handleFollow}
                        disabled={followLoading}
                    >
                        {followLoading
                            ? 'Please wait...'
                            : isFollowing
                                ? 'Following'
                                : 'Follow'}
                    </button>
                )}

                <h2>{user?.name || 'Unknown user'}</h2>

                <span>
                    @{user?.handle || handle}
                </span>

                {user?.bio && <p>{user.bio}</p>}

                <div className="profile-details">
                    {user?.location && (
                        <span>
                            <MapPin size={15} />
                            {user.location}
                        </span>
                    )}

                    {user?.createdAt && (
                        <span>
                            <CalendarDays size={15} />
                            Joined {new Date(user.createdAt).toLocaleDateString(
                                'en-US',
                                { month: 'long', year: 'numeric' }
                            )}
                        </span>
                    )}
                </div>

                <div className="profile-followers">
                    <span>
                        <strong>
                            {user?.following?.length ?? 0}
                        </strong>{' '}
                        Following
                    </span>

                    <span>
                        <strong>
                            {user?.followers?.length ?? 0}
                        </strong>{' '}
                        Followers
                    </span>
                </div>
            </div>

            <div className="profile-tabs">
                {tabs.map((tab) => (
                    <button
                        key={tab}
                        className={activeTab === tab ? 'active' : ''}
                        onClick={() => setActiveTab(tab)}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            <div className="profile-posts">
                {loading ? (
                    <p className="profile-empty">
                        Loading...
                    </p>
                ) : error ? (
                    <p className="profile-empty">
                        {error}
                    </p>
                ) : activeTab === 'Media' ? (
                    <p className="profile-empty">
                        No media posts yet.
                    </p>
                ) : profilePosts.length === 0 ? (
                    <p className="profile-empty">
                        {activeTab === 'Posts' && 'No posts yet.'}
                        {activeTab === 'Replies' && 'No replies yet.'}
                        {activeTab === 'Likes' && 'No liked posts yet.'}
                        {activeTab === 'Bookmarks' && 'No bookmarked posts yet.'}
                    </p>
                ) : (
                    profilePosts.map(renderPost)
                )}
            </div>
        </div>
    );
}

export default Profile;
