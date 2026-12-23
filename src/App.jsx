import { useState } from 'react';

import SideNav from './components/sideNav';
import BottomNav from './components/bottomNav';
import Home from './components/home.jsx';
import Profile from './components/profile.jsx';
import SideBar from './components/SideBar';
import Auth from './components/Auth';
import Onboarding from './components/Onboarding';
import Explore from './components/Explore';
import Thread from './components/Thread';
import BookmarkPage from './components/Bookmark.jsx';
import Notifications from './components/Notifications';

import './App.css';

function App() {
    const [currentUser, setCurrentUser] = useState(null);
    const [onboardingUser, setOnboardingUser] = useState(null);

    const [activeState, changeState] = useState("Home");
    const [Search, SetSearch] = useState("");
    const [exploreSearch, setExploreSearch] = useState("");

    const [selectedPost, setSelectedPost] = useState(null);
    const [selectedProfile, setSelectedProfile] = useState(null);

    const [posts, setPosts] = useState([]);

    function handleAuth(user, isSignup) {
        if (isSignup) {
            setOnboardingUser(user);
        } else {
            setCurrentUser(user);
            changeState("Home");
        }
    }

    function completeOnboarding(user) {
        setCurrentUser(user);
        setOnboardingUser(null);
        changeState("Home");
    }

    function handleNavigation(page) {
        setSelectedPost(null);
        setSelectedProfile(null);
        changeState(page);
    }

    function handleTrendClick(hashtag) {
        setExploreSearch(hashtag);
        setSelectedPost(null);
        setSelectedProfile(null);
        changeState("Explore");
    }

    function handleLogout() {
        setCurrentUser(null);
        setOnboardingUser(null);
        setSelectedPost(null);
        setSelectedProfile(null);
        setActiveState("Home");
    }

    function openPost(post) {
        setSelectedProfile(null);

        const updatedPost = {
            ...post,
            viewCount: (post.viewCount || 0) + 1
        };

        setPosts((previousPosts) =>
            previousPosts.map((item) =>
                item.id === post.id ? updatedPost : item
            )
        );

        setSelectedPost(updatedPost);
    }

    function openProfile(user) {
        if (!user) return;

        const rawHandle = user.handle || user.username || '';
        const handle = rawHandle.replace(/^@/, '');

        setSelectedPost(null);

        setSelectedProfile({
            ...user,
            handle,
            username: user.username?.startsWith('@')
                ? user.username
                : `@${handle}`
        });
    }

    function closeProfile() {
        setSelectedProfile(null);
        changeState("Home");
    }

    function addReply(postId, content) {
        if (!currentUser) return;

        const newReply = {
            id: Date.now(),
            name: currentUser.name,
            username: currentUser.username,
            content
        };

        setPosts((previousPosts) =>
            previousPosts.map((post) =>
                post.id === postId
                    ? {
                        ...post,
                        replies: [...(post.replies || []), newReply]
                    }
                    : post
            )
        );

        setSelectedPost((previousPost) =>
            previousPost && previousPost.id === postId
                ? {
                    ...previousPost,
                    replies: [...(previousPost.replies || []), newReply]
                }
                : previousPost
        );
    }

    function toggleBookmark(postId) {
        setPosts((previousPosts) =>
            previousPosts.map((post) =>
                post.id === postId
                    ? {
                        ...post,
                        bookmarked: !post.bookmarked
                    }
                    : post
            )
        );
    }

    if (onboardingUser) {
        return (
            <Onboarding
                user={onboardingUser}
                onComplete={completeOnboarding}
            />
        );
    }

    if (!currentUser) {
        return <Auth onAuth={handleAuth} />;
    }

    const pages = {
        Home: (
            <Home
                posts={posts}
                setPosts={setPosts}
                currentUser={currentUser}
                onUserClick={openProfile}
            />
        ),

        Explore: (
            <Explore
                onPostClick={openPost}
                onUserClick={openProfile}
                initialSearch={exploreSearch}
            />
        ),

        Profile: (
            <Profile
                posts={posts}
                currentUser={currentUser}
                onBack={() => handleNavigation("Home")}
            />
        ),

        Bookmarks: (
            <BookmarkPage
                posts={posts}
                onPostClick={openPost}
                onBookmark={toggleBookmark}
            />
        ),

        Notifications: (
            <Notifications
                currentUser={currentUser}
                posts={posts}
                onPostClick={openPost}
                onUserClick={openProfile}
            />
        )
    };

    let currentPage;

    if (selectedProfile) {
        currentPage = (
            <Profile
                posts={posts}
                currentUser={currentUser}
                profileUser={selectedProfile}
                onBack={closeProfile}
            />
        );
    } else if (selectedPost) {
        currentPage = (
            <Thread
                post={selectedPost}
                onBack={() => setSelectedPost(null)}
                onAddReply={addReply}
                onUserClick={openProfile}
            />
        );
    } else {
        currentPage = pages[activeState] || pages.Home;
    }

    return (
        <div className="app-container">
            <SideNav
                activeState={activeState}
                changeState={handleNavigation}
                currentUser={currentUser}
                onLogout={handleLogout}
            />

            <main className="main-content">
                {currentPage}
            </main>

            <aside className="right-sidebar">
                <SideBar
                    Search={Search}
                    SetSearch={SetSearch}
                    onTrendClick={handleTrendClick}
                />
            </aside>

            <BottomNav
                activeState={activeState}
                changeState={handleNavigation}
                currentUser={currentUser}
                onLogout={handleLogout}
            />
        </div>
    );
}

export default App;