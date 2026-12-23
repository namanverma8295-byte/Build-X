import { useState } from 'react';
import './bottomNav.css';

import {
    Edit,
    House,
    Search,
    Bell,
    UserRound,
    LogOut,
    Bookmark
} from 'lucide-react';

function BottomNav({ activeState, changeState, currentUser, onLogout }) {
    const [showMenu, setShowMenu] = useState(false);

    const navItems = [
        { name: "Home", icon: <House /> },
        { name: "Explore", icon: <Search /> },
        { name: "Notifications", icon: <Bell /> },
        { name: "Profile", icon: <UserRound /> }
    ];

    function navigateTo(page) {
        changeState(page);
        setShowMenu(false);
    }

    return (
        <>
            <nav className="bottom-nav">
                {navItems.map((item) => (
                    <button
                        key={item.name}
                        onClick={() => navigateTo(item.name)}
                        className={activeState === item.name ? "active" : ""}
                    >
                        {item.icon}
                    </button>
                ))}

                <button
                    className="mobile-account-button"
                    onClick={() => currentUser && setShowMenu(!showMenu)}
                    title="Account options"
                >
                    {currentUser?.name?.[0]?.toUpperCase() || <UserRound />}
                </button>
            </nav>

            {showMenu && currentUser && (
                <div className="mobile-logout-menu">
                    <div className="mobile-user-info">
                        <strong>{currentUser.name}</strong>
                        <span>{currentUser.username}</span>
                    </div>

                    <button onClick={() => navigateTo("Bookmarks")}>
                        <Bookmark size={18} />
                        Bookmarks
                    </button>

                    <button onClick={() => {
                        setShowMenu(false);
                        onLogout();
                    }}>
                        <LogOut size={18} />
                        Log out
                    </button>
                </div>
            )}

            <button
                className="floating-post"
                onClick={() => navigateTo("Post")}
            >
                <Edit size={24} />
            </button>
        </>
    );
}

export default BottomNav;