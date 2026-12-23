import { useState } from 'react';
import './sideNav.css';

import {
    House,
    Search,
    Bell,
    Bot,
    Bookmark,
    UserRound,
    LogOut
} from 'lucide-react';

function SideNav({ activeState, changeState, currentUser, onLogout }) {
    const [showMenu, setShowMenu] = useState(false);

    const navItems = [
        { name: "Home", icon: <House /> },
        { name: "Explore", icon: <Search /> },
        { name: "Notifications", icon: <Bell /> },
        { name: "Grok", icon: <Bot /> },
        { name: "Bookmarks", icon: <Bookmark /> },
        { name: "Profile", icon: <UserRound /> }
    ];

    return (
        <nav className="sideNav">
            <h1 className="logo">𝕏</h1>

            <div className="nav-tabs">
                {navItems.map((item) => (
                    <button
                        key={item.name}
                        onClick={() => changeState(item.name)}
                        className={item.name === activeState ? "active" : ""}
                    >
                        <span>{item.icon}</span>
                        {item.name}
                    </button>
                ))}
            </div>

            <button
                className="post-button"
                onClick={() => changeState("Post")}
            >
                Post
            </button>

            <div className="user-pill">
                <div className="avatar">
                    {currentUser?.name?.[0]?.toUpperCase() || "?"}
                </div>

                <div className="user-info">
                    <p>{currentUser?.name || "Guest"}</p>
                    <p>{currentUser?.username || ""}</p>
                </div>

                {currentUser && (
                    <button
                        onClick={() => setShowMenu(!showMenu)}
                        title="Account options"
                    >
                        •••
                    </button>
                )}

                {showMenu && currentUser && (
                    <div className="logout-menu">
                        <button onClick={onLogout}>
                            <LogOut size={17} />
                            Log out
                        </button>
                    </div>
                )}
            </div>
        </nav>
    );
}

export default SideNav;