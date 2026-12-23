
import { useState } from 'react';
import { House } from 'lucide-react';
import './Auth.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function Auth({ onAuth }) {
    const [isLogin, setIsLogin] = useState(true);
    const [name, setName] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');

        if (!username.trim() || !password.trim()) {
            setError('Username and password are required.');
            return;
        }

        if (!isLogin && !name.trim()) {
            setError('Full name is required.');
            return;
        }

        const enteredUsername = username.trim().replace(/^@/, '');

        try {
            setLoading(true);

            const response = await fetch(
                `${API_URL}/api/auth/${isLogin ? 'login' : 'signup'}`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        username: isLogin ? enteredUsername : name.trim(),
                        handle: enteredUsername.toLowerCase(),
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Authentication failed');
            }

            onAuth(data.user, !isLogin);

        } catch (error) {
            setError(error.message || 'Unable to connect to the server.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-card">
                <House size={35} fill="#1D9BF0" color="#1D9BF0" />

                <h1>{isLogin ? 'Log in to Build X' : 'Join Build X today'}</h1>

                <form onSubmit={handleSubmit}>
                    {!isLogin && (
                        <input
                            type="text"
                            placeholder="Full name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    )}

                    <input
                        type="text"
                        placeholder="Username or handle"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    {error && <p className="auth-error">{error}</p>}

                    <button type="submit" disabled={loading}>
                        {loading
                            ? 'Please wait...'
                            : isLogin
                                ? 'Log in'
                                : 'Create account'}
                    </button>
                </form>

                <p>
                    {isLogin
                        ? "Don't have an account?"
                        : "Already have an account?"}

                    <button
                        type="button"
                        className="auth-switch"
                        onClick={() => {
                            setIsLogin(!isLogin);
                            setError('');
                        }}
                    >
                        {isLogin ? 'Sign up' : 'Log in'}
                    </button>
                </p>
            </div>
        </div>
    );
}

export default Auth;
