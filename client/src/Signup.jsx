import React, { useState } from 'react'
import { Link,useNavigate} from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'

function Signup() {
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const navigate = useNavigate()


    const handleSubmit = (e) => {
    e.preventDefault()

    axios.post('http://localhost:5001/register', { name, email, password })
    if (!name.trim()) {
            toast.error("Please enter your name!");
            return;
        }
    
    if (!email.trim()) {
        toast.error("Please enter your email!");
        return;
        }
        
    if (!password.trim()) {
        toast.error("Please enter your password!");
        return;
        }    

    if (password.length < 6) {
        toast.error("Minimum 6 characters required");
        return;
        }    

    axios.post('http://localhost:3001/register', { name, email, password })
    .then(result => {
    console.log(result)
    toast.success('Registration successful!')
    navigate('/login')
    })

    .catch(err => console.log(err))
   toast.error(err.response?.data?.message || 'Registration failed')


    }
  return (
    <div>
  <div className='d-flex justify-content-center align-items-center bg-secondary vh-100'>
    <div className='bg-white p-3 rounded w-25'>
      <h2>Register</h2>
      <p className='text-muted small mb-3'>Create an account to get started</p>

      <form onSubmit={handleSubmit}>
        <div className='mb-3'>
          <label htmlFor="Name">
            <strong>Name</strong>
          </label>
          <input type="text"
            placeholder='Enter Name'
            autoComplete='off'
            name='name'
            className='form-control rounded-0'
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className='mb-3'>
          <label htmlFor="email">
            <strong>Email</strong>
          </label>
          <input type="email"
            placeholder='Enter Email'
            autoComplete='off'
            name='email'
            className='form-control rounded-0' 
             onChange={(e) => setEmail(e.target.value)}
            />
            </div>
           <div className='mb-3'>
          <label htmlFor="email">
          <strong>Password</strong>
          </label>
          <input type="password"
          placeholder='Enter Password'
          autoComplete='new-password'
          name='password'
          className='form-control rounded-0'
           onChange={(e) => setPassword(e.target.value)}
          />
          </div>
          
          <button type='submit' className='btn btn-primary w-100 rounded-2'>
            Register
           </button>

           <p></p>
          <p className='text-center'>Already have an account</p>
          <Link to="/login" className='btn btn-default border w-100 bg-secondary text-white rounded-2 text-decoration-none'>
  Login
</Link>
 
      </form>
    </div>
  </div>
</div>
  )
}

export default Signup
