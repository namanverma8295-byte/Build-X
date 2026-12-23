import { useState } from 'react';
import { House } from 'lucide-react';
import './Onboarding.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function Onboarding({ user, onComplete }) {
    const [bio, setBio] = useState('');
    const [location, setLocation] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(e) {
        e.preventDefault();

        if (loading) return;

        setLoading(true);
        setError('');

        const name =
            user.name?.trim() ||
            user.username?.trim() ||
            user.handle;

        try {
            const response = await fetch(
                `${API_URL}/api/users/onboarding`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        userid: user._id
                    },
                    body: JSON.stringify({
                        name,
                        bio: bio.trim()
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to complete onboarding.'
                );
            }

            const updatedUser = {
                ...user,
                ...(data.user || {}),
                name,
                bio: bio.trim(),
                location: location.trim(),
                onboarded: true
            };

            onComplete(updatedUser);

        } catch (err) {
            setError(err.message || 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="onboarding-page">
            <div className="onboarding-card">
                <House size={35} color="#1D9BF0" />

                <h1>Set up your profile</h1>

                <p className="onboarding-subtitle">
                    Tell people a little about yourself.
                </p>

                <form onSubmit={handleSubmit}>
                    <div className="onboarding-user">
                        <strong>
                            {user.name || user.username || 'New user'}
                        </strong>

                        <span>
                            @{user.handle || user.username}
                        </span>
                    </div>

                    <label htmlFor="bio">Bio</label>

                    <textarea
                        id="bio"
                        placeholder="Write a little about yourself..."
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        maxLength={160}
                    />

                    <label htmlFor="location">Location</label>

                    <input
                        id="location"
                        type="text"
                        placeholder="Where are you based?"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                    />

                    {error && (
                        <p className="onboarding-error">
                            {error}
                        </p>
                    )}

                    <button type="submit" disabled={loading}>
                        {loading ? 'Creating profile...' : 'Create profile'}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default Onboarding;