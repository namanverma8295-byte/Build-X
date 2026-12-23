import { useState, useEffect } from 'react';
import { Search, MoreHorizontal } from 'lucide-react';
import './SideBar.css';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function SideBar({ Search: search, SetSearch, onTrendClick }) {
    const [trending, setTrending] = useState([]);
    const [loading, setLoading] = useState(true);

    const news = [
        {
            category: "Technology · Trending",
            title: "Latest developments in Artificial Intelligence",
            posts: "2,450 posts",
            time: "2h ago"
        },
        {
            category: "Sports · Trending",
            title: "Cricket World Cup discussions",
            posts: "5,120 posts",
            time: "4h ago"
        },
        {
            category: "Entertainment · Trending",
            title: "Latest movie releases",
            posts: "1,820 posts",
            time: "6h ago"
        }
    ];

    useEffect(() => {
        async function fetchTrends() {
            try {
                const response = await fetch(`${API_URL}/api/trends`);
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Failed to fetch trends');
                }

                setTrending(data.trends || []);
            } catch (error) {
                console.error('Error fetching trends:', error);
            } finally {
                setLoading(false);
            }
        }

        fetchTrends();
    }, []);

    return (
        <div className="SideBar">
            <div className="search-container">
                <Search size={20} />
                <input
                    type="text"
                    placeholder="Search"
                    value={search || ''}
                    title="Try searching for people, lists or keywords"
                    onChange={(e) => SetSearch(e.target.value)}
                />
            </div>

            <div className="today-news">
                <h3>Today's News</h3>

                {news.map((item, index) => (
                    <div className="news-item" key={index}>
                        <h4>{item.title}</h4>
                        <p>
                            {item.time} · {item.category} · {item.posts}
                        </p>
                    </div>
                ))}
            </div>

            <div className="trending-section">
                <h3>What's happening</h3>

                {loading ? (
                    <p>Loading trends...</p>
                ) : trending.length === 0 ? (
                    <p>No trending hashtags yet.</p>
                ) : (
                    trending.map((item) => {
                        const hashtag = item._id.startsWith('#')
                            ? item._id
                            : `#${item._id}`;

                        return (
                            <div className="trending-item" key={item._id}>
                                <div className="trending-content">
                                    <p>Trending</p>

                                    <h4
                                        onClick={() => onTrendClick(hashtag)}
                                        role="button"
                                        tabIndex={0}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                                e.preventDefault();
                                                onTrendClick(hashtag);
                                            }
                                        }}
                                    >
                                        {hashtag}
                                    </h4>

                                    <span>{item.postCount} posts</span>
                                </div>

                                <button className="trending-options">
                                    <MoreHorizontal size={18} />
                                </button>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}

export default SideBar;