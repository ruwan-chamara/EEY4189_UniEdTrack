import bgImage from './assets/loging_background.jpg';
import React, { useState,useEffect } from 'react';
import { Link, useNavigate } from "react-router-dom";
import axios from 'axios';
import toast from 'react-hot-toast';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

 useEffect(() => {
 toast("Please enter your registered email & password", {
 id: "login-email-hint",
 duration: 1000,
  });
}, []);

  const handleSubmit = (e) => {
    e.preventDefault();

     if (!email.trim()) {
            toast.error("Please enter your email");
            return;
            }

     if (!password.trim()) {
            toast.error("Please enter your password");
            return;
            }        

    axios.post('http://localhost:3001/login', { email, password })
      .then(result => {
        console.log(result);
        
    const testAdminEmail = "admin@uni.com";

        if (result.data === "success") {
          toast.success("Login Successfully!");
          //navigate('/dashboard');
          const enteredEmail = email.trim().toLowerCase();
      if (enteredEmail === testAdminEmail.toLowerCase()) {
        navigate('/admin-dashboard');
      } else {
        navigate('/dashboard');
      }
         
        }else{
          toast.error("Login failed! Check them and try again");

        }
      })
      .catch(err => console.log(err));
     
  };

  return (
    <div 
      className="d-flex justify-content-center align-items-center vh-100"
      style={{
        backgroundImage: `url(${bgImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <div className="bg-white p-4 rounded w-25 shadow">
        <h2>Login</h2>
        <p className="text-muted small mb-1">Use your registered email to continue</p>
        <p></p>
        <form onSubmit={handleSubmit}>
          
          <div className='mb-3'>
            <label htmlFor="email">
              <strong>Email</strong>
            </label>
            <input 
              type="email"
              placeholder='Enter Email'
              autoComplete='email'
              name='email'
              className='form-control rounded-0'
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className='mb-3'>
            <label htmlFor="password">
              <strong>Password</strong>
            </label>
            <input 
              type="password"
              placeholder='Enter Password'
              autoComplete='new-password'
              name='password'
              className='form-control rounded-0'
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary w-100 rounded-2">
            Login
          </button>
          
          <p className="forgot-password text-end mt-2">
            <small>
              <Link to={'/forgot-password'}>Forgot password?</Link>
            </small>
          </p>
        </form>

        <p className='text-center mt-2'>Don't have an account</p>
        <Link to="/register" className="btn btn-default border w-100 bg-secondary text-white rounded-2 text-decoration-none">
          Sign Up
        </Link>
        <hr className="my-3" />
        <div className="text-center text-muted small">
        <div><strong>UniEdTrack</strong></div>
        </div>
        <div className="text-center text-muted small">
        <div>Student Progress Tracking System</div>
        </div>
        </div>
      </div>
    
  );
}

export default Login;