import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const AuthPage = () => {
    const [loginMethod, setLoginMethod] = useState('phone'); // 'phone' or 'email'
    const [countryCode, setCountryCode] = useState('+1');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    
    // OTP states
    const [otpSent, setOtpSent] = useState(false);
    const [otp, setOtp] = useState('');
    const [timer, setTimer] = useState(0);

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    
    const { login } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        let interval;
        if (timer > 0) {
            interval = setInterval(() => setTimer(t => t - 1), 1000);
        }
        return () => clearInterval(interval);
    }, [timer]);

    const handleSendOtp = async (e) => {
        e.preventDefault();
        setError('');
        if (phone.length < 10) {
            setError('Invalid Phone Number. Please enter 10 digits.');
            return;
        }
        
        setLoading(true);
        try {
            const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
            const fullNumber = `${countryCode}${phone.replace(/\D/g, '')}`;
            const res = await fetch(`${backendUrl}/api/auth/send-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone: fullNumber })
            });
            const data = await res.json();
            
            if (res.ok) {
                setOtpSent(true);
                setTimer(60);
            } else {
                setError(data.error || 'Failed to dispatch SMS.');
            }
        } catch(err) {
            setError('Network error syncing with Twilio wrapper.');
        } finally {
            setLoading(false);
        }
    };

    const handleMockSync = async (uid, identifier) => {
        try {
            const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
            const res = await fetch(`${backendUrl}/api/auth/sync`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    firebaseUid: uid, 
                    identifier, 
                    authMethod: loginMethod === 'phone' ? 'Phone' : 'Email' 
                })
            });
            const data = await res.json();
            if (res.ok) {
                login(data.token, data.user);
                // "Success Toast" simulation via CSS or alert
                alert(`Welcome back! Successfully authenticated via ${loginMethod === 'phone' ? 'Phone' : 'Email'}.`);
                navigate(-1); // Return to cart/checkout
            } else {
                setError('Failed to sync authentication profile.');
            }
        } catch (err) {
            setError('Auth API Network Error');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setError('');
        if (otp.length !== 6) {
            setError('Incorrect OTP. Must be 6 digits.');
            return;
        }
        setLoading(true);
        try {
            const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
            const res = await fetch(`${backendUrl}/api/auth/verify-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone, otp })
            });
            const data = await res.json();
            
            if (res.ok && data.token) {
                login(data.token, data.user);
                alert('Welcome back! Successfully verified via SMS.');
                navigate(-1);
            } else {
                setError(data.error || 'Invalid or Expired OTP.');
            }
        } catch(err) {
            setError('Network error validating OTP.');
        } finally {
            setLoading(false);
        }
    };

    const handleEmailLogin = (e) => {
        e.preventDefault();
        setError('');
        if (!email.includes('@') || password.length < 6) {
            setError('Invalid email or password too short.');
            return;
        }
        setLoading(true);
        // Mock Firebase Email/Pass
        setTimeout(() => {
            const mockFirebaseUid = `email_mock_${email}`;
            handleMockSync(mockFirebaseUid, email);
        }, 1000);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <div onClick={() => navigate('/')} className="cursor-pointer text-center mb-6">
                    <h1 className="text-3xl font-extrabold italic tracking-tight text-[#2874f0]">RESIN<span className="text-[#ffe11b]">kart</span></h1>
                </div>
            </div>

            <div className="sm:mx-auto sm:w-full sm:max-w-[400px]">
                <div className="bg-white py-8 px-4 shadow sm:rounded-sm sm:px-10 border border-gray-100">
                    
                    {/* Toggle */}
                    <div className="flex bg-gray-100 p-1 rounded-sm mb-6 shadow-inner">
                        <button 
                            onClick={() => { setLoginMethod('phone'); setError(''); setOtpSent(false); }}
                            className={`flex-1 py-2 text-sm font-bold rounded-sm transition ${loginMethod === 'phone' ? 'bg-white shadow text-[#2874f0]' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            Phone (OTP)
                        </button>
                        <button 
                            onClick={() => { setLoginMethod('email'); setError(''); }}
                            className={`flex-1 py-2 text-sm font-bold rounded-sm transition ${loginMethod === 'email' ? 'bg-white shadow text-[#2874f0]' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            Email & Password
                        </button>
                    </div>

                    {error && (
                        <div className="mb-4 bg-red-50 border border-red-200 text-red-600 text-xs font-bold px-3 py-2 rounded-sm shadow-sm">
                            {error}
                        </div>
                    )}

                    {loginMethod === 'phone' ? (
                        !otpSent ? (
                            <form onSubmit={handleSendOtp} className="space-y-5">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">Mobile Number</label>
                                    <div className="flex">
                                        <select 
                                            value={countryCode} 
                                            onChange={e => setCountryCode(e.target.value)} 
                                            className="inline-flex items-center px-1 border border-r-0 border-gray-300 rounded-l-sm bg-gray-50 text-gray-500 font-bold text-sm focus:outline-none"
                                        >
                                            <option value="+1">+1 (US)</option>
                                            <option value="+91">+91 (IN)</option>
                                            <option value="+44">+44 (UK)</option>
                                            <option value="+61">+61 (AU)</option>
                                        </select>
                                        <input 
                                            type="tel" 
                                            pattern="[0-9]*"
                                            maxLength="10"
                                            value={phone}
                                            onChange={e => setPhone(e.target.value)}
                                            className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-r-sm shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#2874f0] focus:border-[#2874f0] sm:text-sm font-medium" 
                                            placeholder="Enter 10 digit number" 
                                        />
                                    </div>
                                    <p className="text-[10px] text-gray-400 mt-2">By continuing, you agree to Resinkart's Terms of Use and Privacy Policy.</p>
                                </div>
                                <button type="submit" disabled={loading} className={`w-full flex justify-center py-2.5 px-4 border border-transparent rounded-sm shadow-sm text-sm font-bold text-white uppercase tracking-wide transition ${loading ? 'bg-gray-400' : 'bg-[#fb641b] hover:bg-[#e05615]'}`}>
                                    {loading ? 'Requesting...' : 'Request OTP'}
                                </button>
                            </form>
                        ) : (
                            <form onSubmit={handleVerifyOtp} className="space-y-5">
                                <div className="bg-blue-50 border border-blue-100 p-3 rounded-sm text-center mb-4 cursor-pointer hover:bg-blue-100 transition" onClick={() => setOtpSent(false)}>
                                    <p className="text-xs text-blue-700 font-medium">OTP sent to <span className="font-bold">{countryCode} {phone}</span></p>
                                    <p className="text-[10px] text-blue-500 mt-1 uppercase font-bold tracking-wider">Change Number</p>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">Enter 6-digit OTP</label>
                                    <input 
                                        type="text" 
                                        maxLength="6"
                                        value={otp}
                                        onChange={e => setOtp(e.target.value)}
                                        className="appearance-none block w-full text-center tracking-[1em] px-3 py-2 border border-gray-300 rounded-sm shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#2874f0] focus:border-[#2874f0] sm:text-lg font-bold" 
                                        placeholder="------" 
                                    />
                                    <div className="flex justify-end mt-2">
                                        <button 
                                            type="button"
                                            disabled={timer > 0} 
                                            onClick={() => setTimer(60)}
                                            className={`text-[11px] font-bold ${timer > 0 ? 'text-gray-400' : 'text-[#2874f0] hover:text-blue-800'}`}
                                        >
                                            {timer > 0 ? `Resend OTP in ${timer}s` : 'Resend OTP now'}
                                        </button>
                                    </div>
                                </div>
                                <button type="submit" disabled={loading} className={`w-full flex justify-center py-2.5 px-4 border border-transparent rounded-sm shadow-sm text-sm font-bold text-white uppercase tracking-wide transition ${loading ? 'bg-gray-400' : 'bg-[#fb641b] hover:bg-[#e05615]'}`}>
                                    {loading ? 'Verifying...' : 'Verify & Login'}
                                </button>
                            </form>
                        )
                    ) : (
                        <form onSubmit={handleEmailLogin} className="space-y-5">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">Email Address</label>
                                <input 
                                    type="email" 
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-sm shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#2874f0] focus:border-[#2874f0] sm:text-sm font-medium" 
                                    placeholder="Enter your email" 
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">Password</label>
                                <input 
                                    type="password" 
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-sm shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[#2874f0] focus:border-[#2874f0] sm:text-sm font-medium" 
                                    placeholder="Enter password" 
                                />
                            </div>
                            <button type="submit" disabled={loading} className={`w-full flex justify-center py-2.5 px-4 border border-transparent rounded-sm shadow-sm text-sm font-bold text-white uppercase tracking-wide transition ${loading ? 'bg-gray-400' : 'bg-[#fb641b] hover:bg-[#e05615]'}`}>
                                {loading ? 'Authenticating...' : 'Sign In'}
                            </button>
                        </form>
                    )}
                </div>
            </div>
            
            {/* Visual Auth Protector Hook Indicator */}
            <div className="absolute top-4 right-4 text-[10px] font-mono text-gray-300 select-none">
                TWILIO_LIVE_SMS_ACTIVE
            </div>
        </div>
    );
};

export default AuthPage;
