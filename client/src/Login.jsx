
import React, { useState, useEffect } from 'react';
import bgImage from './assets/loging_background.jpg';
import { Link, useNavigate } from 'react-router-dom';
import api, { errMsg } from './api.js';
import toast from 'react-hot-toast';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const navigate = useNavigate();

  // Show login instructions when the page loads
  useEffect(() => {
    toast('Please enter your registered email & password', {
      id: 'login-email-hint',
      duration: 1000,
    });
  }, []);

  // Handle login form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate email
    if (!email.trim()) {
      toast.error('Please enter your email');
      return;
    }

    // Validate password
    if (!password.trim()) {
      toast.error('Please enter your password');
      return;
    }

    try {
      // Send login request to backend
      const { data } = await api.post('/auth/login', {
        email: email.trim(),
        password,
      });

      // Save authentication details
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      toast.success('Login successful!');

      // Redirect based on user role
      if (data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }

    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center vh-100"
      style={{
        backgroundImage: `url(${bgImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <div className="bg-white p-4 rounded w-25 shadow">

        <h2>Login</h2>

        <p className="text-muted small mb-1">
          Use your registered email to continue
        </p>

        <form onSubmit={handleSubmit}>

          {/* Email field */}
          <div className="mb-3">
            <label htmlFor="email">
              <strong>Email</strong>
            </label>

            <input
              id="email"
              type="email"
              placeholder="Enter Email"
              autoComplete="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-control rounded-0"
            />
          </div>

          {/* Password field */}
          <div className="mb-3">
            <label htmlFor="password">
              <strong>Password</strong>
            </label>

            <input
              id="password"
              type="password"
              placeholder="Enter Password"
              autoComplete="current-password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-control rounded-0"
            />
          </div>

          {/* Login button */}
          <button
            type="submit"
            className="btn btn-primary w-100 rounded-2"
          >
            Login
          </button>

          {/* Forgot password */}
          <p className="forgot-password text-end mt-2">
            <small>
              <Link to="/forgot-password">
                Forgot password?
              </Link>
            </small>
          </p>

        </form>

        {/* Sign up */}
        <p className="text-center mt-2">
          Don't have an account?
        </p>

        <Link
          to="/register"
          className="btn btn-default border w-100 bg-secondary text-white rounded-2 text-decoration-none"
        >
          Sign Up
        </Link>

        <hr className="my-3" />

        {/* Footer */}
        <div className="text-center text-muted small">
          <strong>UniEdTrack</strong>
        </div>

        <div className="text-center text-muted small">
          Student Progress Tracking System
        </div>

      </div>
    </div>
  );
}

export default Login;
