import React, { useState } from "react"
import "./UserAuth.css"
import { Link, useNavigate } from "react-router-dom"
import { useToast, useUserLogin } from "../../index"
import { BsPerson, BsEnvelope, BsLock, BsEye, BsEyeSlash } from "react-icons/bs"

function Signup()
{
    const { register } = useUserLogin()
    const { showToast } = useToast()
    const navigate = useNavigate()

    const [firstName   , setFirstName]    = useState('')
    const [lastName    , setLastName]     = useState('')
    const [userEmail   , setUserEmail]    = useState('')
    const [userPassword, setUserPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [submitting  , setSubmitting]   = useState(false)

    async function registerUser(event)
    {
        event.preventDefault();
        if (!firstName.trim()) {
            showToast("error","","Name must not be empty");
            return;
        }
        if (!userEmail || !userEmail.includes('@')) {
            showToast("error","","Please enter a valid email address");
            return;
        }
        if (!userPassword || userPassword.length < 6) {
            showToast("error","","Password must be at least 6 characters");
            return;
        }

        const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
        setSubmitting(true);
        try {
            await register(fullName, userEmail, userPassword);
            showToast("success","","Registration successful! Welcome to Libris.");
            navigate('/');
        } catch (err) {
            const errorMsg = err.response?.data?.message || "Error registering user.";
            showToast("error","", errorMsg);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="user-auth-page">
            <div className="auth-image-side" style={{ backgroundImage: "url('/images/auth_bg.png')" }}>
                <div className="auth-image-content">
                    <h1>BEGIN YOUR <br/>JOURNEY</h1>
                    <p>Join our community of book lovers. Discover personalized recommendations and exclusive rentals.</p>
                </div>
            </div>

            <div className="auth-form-side">
                <div className="auth-card">
                    <div className="auth-header">
                        <h2>Join Libris</h2>
                        <p>Create an account to start your reading journey</p>
                    </div>

                    <form onSubmit={registerUser} className="auth-form">
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="input-group">
                                <label>First Name</label>
                                <div className="input-wrapper">
                                    <BsPerson className="input-icon" />
                                    <input 
                                        type="text" 
                                        placeholder="John" 
                                        value={firstName}
                                        onChange={(e)=>setFirstName(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="input-group">
                                <label>Last Name</label>
                                <div className="input-wrapper">
                                    <BsPerson className="input-icon" />
                                    <input 
                                        type="text" 
                                        placeholder="Doe" 
                                        value={lastName}
                                        onChange={(e)=>setLastName(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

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
                                    placeholder="Min. 6 characters" 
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

                        <label className="remember-me" style={{ marginTop: '0.5rem' }}>
                            <input type="checkbox" required />
                            <span>I agree to the Terms & Conditions</span>
                        </label>

                        <button type="submit" disabled={submitting} className="auth-submit-btn">
                            {submitting ? "Creating Account..." : "Create Account"}
                        </button>
                    </form>

                    <p className="auth-footer">
                        Already have an account? <Link to="/login">Sign in here</Link>
                    </p>
                </div>
            </div>
        </div>
    )
}

export { Signup }
