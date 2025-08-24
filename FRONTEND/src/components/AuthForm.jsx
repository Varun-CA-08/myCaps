import React, { useEffect, useState } from 'react'; // ✅ added useEffect
import {
  Box,
  Button,
  TextField,
  Typography,
  Tabs,
  Tab,
  Paper,
  Slide,
  Fade,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';

const AuthForm = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showContent, setShowContent] = useState(true);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const navigate = useNavigate();

  // ✅ Show logout alert once when redirected to /auth
  useEffect(() => {
    if (localStorage.getItem('loggedOut')) {
      alert('You have been logged out.');
      localStorage.removeItem('loggedOut');
    }
  }, []);

  const handleTabChange = (event, newValue) => {
    setShowContent(false);
    setTimeout(() => {
      setIsLogin(newValue === 0);
      setShowContent(true);
    }, 200);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (!form.email || !form.password) {
      alert("Email and Password are required");
      return;
    }

    try {
      if (isLogin) {
        // LOGIN FLOW
        const res = await fetch('http://localhost:4000/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: form.email, password: form.password }),
        });

        const data = await res.json();

        if (!res.ok) {
          alert(data.error || 'Login failed');
          return;
        }

        // Store token + user info
        localStorage.setItem('token', data.token);
        localStorage.setItem('role', data.role);
        localStorage.setItem('name', data.name);

        // Only allow admin to access dashboard
        if (data.role === 'admin') {
          navigate('/dashboard');
        } else {
          alert('Only admin can access this dashboard.');
        }

      } else {
        // REGISTER FLOW
        if (!form.name) return alert('Name is required');
        if (form.password !== form.confirmPassword) {
          return alert('Passwords do not match');
        }

        const token = localStorage.getItem('token');
        if (!token) {
          alert("Only admin can register new users. Please login as admin first.");
          return;
        }

        const res = await fetch('http://localhost:5000/api/auth/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            password: form.password,
            role: 'airline',
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          alert(data.error || 'Registration failed');
          return;
        }

        alert('User registered successfully!');
        setIsLogin(true);
      }

    } catch (err) {
      console.error(err);
      alert('Something went wrong');
    }
  };

  const leftPanelImage = isLogin ? '/Flight5.jpg' : '/Flight6.jpg';

  return (
    <Box
      sx={{
        width: '100vw',
        height: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#e4bbf39e',
      }}
    >
      <Paper
        elevation={10}
        sx={{
          display: 'flex',
          flexDirection: 'row',
          width: '900px',
          height: '550px',
          borderRadius: '20px',
          overflow: 'hidden',
          transform: showContent ? 'scale(1)' : 'scale(0.98)',
          transition: 'transform 0.4s ease-in-out',
          boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
          backgroundColor: '#fcfbfbff',
          backdropFilter: 'blur(15px)',
          WebkitBackdropFilter: 'blur(15px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
        }}
      >
        {/* Left image */}
        <Box
          sx={{
            flex: 1,
            backgroundImage: `url(${leftPanelImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            position: 'relative',
            transition: 'background-image 0.4s ease-in-out',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              backgroundColor: 'rgba(0,0,0,0.3)',
            }}
          />
        </Box>

        {/* Right form */}
        <Box
          sx={{
            flex: 1,
            px: 6,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <Fade in={showContent} timeout={500}>
            <Slide
              direction={isLogin ? 'left' : 'right'}
              in={showContent}
              timeout={500}
              mountOnEnter
              unmountOnExit
            >
              <Box>
                <Typography variant="h5" fontWeight="bold" mb={2} align="center" sx={{ color: '#5011a3' }}>
                  {isLogin ? 'Welcome to Airline' : 'Create your account'}
                </Typography>

                <Tabs
                  value={isLogin ? 0 : 1}
                  onChange={handleTabChange}
                  textColor="secondary"
                  indicatorColor="secondary"
                  sx={{ mb: 2 }}
                >
                  <Tab label="Login" sx={{ color: '#5011a3' }} />
                  <Tab label="Register" sx={{ color: '#5011a3' }} />
                </Tabs>

                {!isLogin && (
                  <TextField
                    label="Full Name"
                    name="name"
                    fullWidth
                    margin="normal"
                    value={form.name}
                    onChange={handleChange}
                    sx={{ input: { color: '#5011a3' }, label: { color: '#5011a3' } }}
                  />
                )}

                <TextField
                  label="Email"
                  name="email"
                  fullWidth
                  margin="normal"
                  value={form.email}
                  onChange={handleChange}
                  sx={{ input: { color: '#5011a3' }, label: { color: '#5011a3' } }}
                />

                <TextField
                  label="Password"
                  type="password"
                  name="password"
                  fullWidth
                  margin="normal"
                  value={form.password}
                  onChange={handleChange}
                  sx={{ input: { color: '#5011a3' }, label: { color: '#5011a3' } }}
                />

                {!isLogin && (
                  <TextField
                    label="Confirm Password"
                    type="password"
                    name="confirmPassword"
                    fullWidth
                    margin="normal"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    sx={{ input: { color: '#5011a3' }, label: { color: '#5011a3' } }}
                  />
                )}

                <Box sx={{ height: '16px' }} />

                <Button
                  variant="contained"
                  fullWidth
                  onClick={handleSubmit}
                  sx={{
                    backgroundColor: '#6a11cb',
                    color: '#fff',
                    fontWeight: 'bold',
                    py: 1.2,
                    borderRadius: '10px',
                    textTransform: 'none',
                    '&:hover': { backgroundColor: '#5011a3' },
                  }}
                >
                  {isLogin ? 'Login' : 'Register'}
                </Button>

                <Typography
                  variant="body2"
                  mt={2}
                  textAlign="center"
                  color="#5011a3"
                  sx={{ cursor: 'pointer' }}
                  onClick={() => handleTabChange(null, isLogin ? 1 : 0)}
                >
                  {isLogin ? 'Create Account' : 'Already have an account?'}
                </Typography>
              </Box>
            </Slide>
          </Fade>
        </Box>
      </Paper>
    </Box>
  );
};

export default AuthForm;
