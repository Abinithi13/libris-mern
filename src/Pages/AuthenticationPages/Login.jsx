import React, { useState } from "react"
import "./UserAuth.css"
import { Link, useNavigate } from "react-router-dom"
import { useToast, useUserLogin } from "../../index"
import { BsEnvelope, BsLock, BsEye, BsEyeSlash, BsGoogle, BsGithub } from "react-icons/bs"

function Login()
{
    const { login } = useUserLogin()
    const { showToast } = useToast()
    const navigate = useNavigate()

    const [userEmail    , setUserEmail]    = useState('')
    const [userPassword , setUserPassword] = useState('')
    const [showPassword , setShowPassword] = useState(false)
    const [rememberMe   , setRememberMe]   = useState(false)
    const [submitting   , setSubmitting]   = useState(false)

    async function loginUser(event)
    {
        event.preventDefault();
        if (!userEmail || !userEmail.includes('@')) {
            showToast("error","","Please enter a valid email address");
            return;
        }
        setSubmitting(true);
        try {
            const res = await login(userEmail, userPassword, rememberMe);
            showToast("success","","Welcome back!");
            const role = res?.data?.user?.role;
            if (role === 'admin') {
                navigate('/admin');
            } else if (role === 'delivery_staff') {
                navigate('/delivery/dashboard');
            } else {
                navigate('/');
            }
        } catch (err) {
            const errorMsg = err.response?.data?.message || "Error logging in user.";
            showToast("error","", errorMsg);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="user-auth-page">
            <div className="auth-image-side" style={{ backgroundImage: "url('/images/auth_bg.png')" }}>
                <div className="auth-image-content">
                    <h1>DISCOVER <br/>NEW WORLDS</h1>
                    <p>Unlock thousands of amazing books, audiobooks, and exclusive rentals. Your next great adventure begins here.</p>
                </div>
            </div>

            <div className="auth-form-side">
                <div className="auth-card">
                    <div className="auth-header">
                        <h2>Welcome Back</h2>
                        <p>Login to your account to continue</p>
                    </div>

                    <form onSubmit={loginUser} className="auth-form">
                        <div className="input-group">
                            <label>Email Address</label>
                            <div className="input-wrapper">
                                <BsEnvelope className="input-icon" />
                                <input 
                                    type="email" 
                                    placeholder="name@example.com" 
                                    value={userEmail}
                                    onChange={(e)=>setUserEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="input-group">
                            <label>Password</label>
                            <div className="input-wrapper">
                                <BsLock className="input-icon" />
                                <input 
                                    type={showPassword ? "text" : "password"} 
                                    placeholder="••••••••" 
                                    value={userPassword}
                                    onChange={(e)=>setUserPassword(e.target.value)}
                                    required
                                />
                                <button 
                                    type="button" 
                                    className="password-toggle" 
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? <BsEyeSlash /> : <BsEye />}
                                </button>
                            </div>
                        </div>

                        <div className="form-options">
                            <label className="remember-me">
                                <input 
                                    type="checkbox" 
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                />
                                <span>Remember Me</span>
                            </label>
                            <Link to="#" className="forgot-link">Forgot Password?</Link>
                        </div>

                        <button type="submit" disabled={submitting} className="auth-submit-btn">
                            {submitting ? "Signing in..." : "Login"}
                        </button>
                    </form>

                    <p className="auth-footer" style={{ marginTop: '2rem' }}>
                        Don't have an account? <Link to="/signup">Sign up for free</Link>
                    </p>
                </div>
            </div>
        </div>
    )
}

export { Login }
