
import React, { useState } from "react";
import "./Login.css";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    // Add authentication logic here
    console.log("Login submitted");
  };

  return (
    <div className="login-page">

      <div className="login-glow glow-one"></div>
      <div className="login-glow glow-two"></div>

      <div className="login-card">

        <div className="login-brand">
          <div className="brand-icon">A</div>
          <span>AGENTRA</span>
        </div>

        <div className="login-heading">
          <span className="welcome-tag">WELCOME BACK</span>
          <h1>Sign in to your <span>workspace.</span></h1>
          <p>
            Manage your AI agents and automate your
            workflows from one place.
          </p>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-group">
            <div className="password-label">
              <label>Password</label>
              <a href="/forgot-password">Forgot password?</a>
            </div>

            <div className="password-input">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                required
              />

              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="login-options">
            <label className="remember-me">
              <input type="checkbox" />
              <span>Remember me</span>
            </label>
          </div>

          <button type="submit" className="login-button">
            Sign In <span>→</span>
          </button>

        </form>

        <div className="login-divider">
          <span>SECURE ACCESS</span>
        </div>

        <div className="login-footer">
          Don't have an account?
          <a href="/signup">Create an account</a>
        </div>

        <div className="security-note">
          <span className="security-dot"></span>
          Your workspace is protected and encrypted.
        </div>

      </div>

      <div className="page-footer">
        © 2026 AGENTRA. POWERED BY INTELLIGENCE.
      </div>

    </div>
  );
};

export default Login;
