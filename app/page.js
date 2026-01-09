'use client'
import React, { useState, useEffect } from 'react';

const ClinicSystem = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const [appointments, setAppointments] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const API_BASE_URL = 'http://localhost:8080/api';

  const [billingForm, setBillingForm] = useState({
    patientId: '',
    patientName: '',
    phoneNumber: '',
    doctorAssigned: '',
    fee: ''
  });

  const [appointmentForm, setAppointmentForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    doctor: 'Doc Chi',
    hour: '1',
    period: 'AM',
    date: '1',
    month: 'January'
  });

  const [loginForm, setLoginForm] = useState({
    username: '',
    password: ''
  });

  const [signupForm, setSignupForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
    phoneNumber: '',
    role: 'ADMIN'
  });

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 5000);
  };

  useEffect(() => {
    setShowPassword(false);
    setReceipt(null);
  }, [currentPage]);

  const fetchAppointments = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/appointments`);
      if (response.ok) {
        const data = await response.json();
        setAppointments(data);
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
      showMessage('Failed to load appointments', 'error');
    }
  };

  useEffect(() => {
    if (currentPage === 'dashboard' && currentUser) {
      fetchAppointments();
    }
  }, [currentPage, currentUser]);

  const handleAppointmentSubmit = async () => {
    if (!appointmentForm.firstName || !appointmentForm.lastName || !appointmentForm.phone) {
      showMessage('Please fill in all required fields', 'error');
      return;
    }

    setLoading(true);
    const timeString = `${appointmentForm.hour}${appointmentForm.period}`;
    const dateString = `${appointmentForm.month}${appointmentForm.date}`;

    try {
      const response = await fetch(`${API_BASE_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName: appointmentForm.firstName,
          lastName: appointmentForm.lastName,
          phone: appointmentForm.phone,
          doctor: appointmentForm.doctor,
          time: timeString,
          date: dateString
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        showMessage('Appointment booked successfully!', 'success');
        setAppointmentForm({
          firstName: '',
          lastName: '',
          phone: '',
          doctor: 'Doc Chi',
          hour: '1',
          period: 'AM',
          date: '1',
          month: 'January'
        });
        setTimeout(() => setCurrentPage('home'), 2000);
      } else {
        showMessage(data.message || 'Failed to book appointment', 'error');
      }
    } catch (error) {
      console.error('Error booking appointment:', error);
      showMessage('Error connecting to server. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReceipt = () => {
    if (!billingForm.patientId || !billingForm.patientName || !billingForm.phoneNumber || 
        !billingForm.doctorAssigned || !billingForm.fee) {
      showMessage('Please fill in all fields', 'error');
      return;
    }

    const currentDate = new Date();
    const formattedDate = currentDate.toLocaleString('en-US', {
      weekday: 'short',
      month: 'short', 
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZoneName: 'short',
      year: 'numeric'
    });

    setReceipt({
      ...billingForm,
      dateTime: formattedDate
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleLogin = async () => {
    if (!loginForm.username || !loginForm.password) {
      showMessage('Please enter username and password', 'error');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginForm)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setCurrentUser({ userId: data.userId, role: data.role });
        showMessage('Login successful!', 'success');
        setTimeout(() => setCurrentPage('dashboard'), 1000);
      } else {
        showMessage(data.message || 'Login failed', 'error');
      }
    } catch (error) {
      console.error('Error logging in:', error);
      showMessage('Error connecting to server. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async () => {
    if (!signupForm.firstName || !signupForm.lastName || !signupForm.email || 
        !signupForm.username || !signupForm.password || !signupForm.phoneNumber) {
      showMessage('Please fill in all fields', 'error');
      return;
    }

    if (signupForm.password !== signupForm.confirmPassword) {
      showMessage('Passwords do not match', 'error');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName: signupForm.firstName,
          lastName: signupForm.lastName,
          email: signupForm.email,
          username: signupForm.username,
          password: signupForm.password,
          phoneNumber: signupForm.phoneNumber,
          role: signupForm.role
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        showMessage('Account created successfully!', 'success');
        setTimeout(() => setCurrentPage('login'), 1500);
      } else {
        showMessage(data.message || 'Signup failed', 'error');
      }
    } catch (error) {
      console.error('Error signing up:', error);
      showMessage('Error connecting to server. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const MessageAlert = () => {
    if (!message.text) return null;
    
    return (
      <div className={`fixed top-4 right-4 p-4 rounded shadow-lg z-50 ${
        message.type === 'success' ? 'bg-green-500' : 'bg-red-500'
      } text-white`}>
        {message.text}
      </div>
    );
  };

  if (currentPage === 'home') {
    return (
      <div>
        <MessageAlert />
        <div className="min-h-screen flex items-center justify-center bg-[#D4D1C3]">
          <div className="flex items-start gap-32">
            <div className="flex flex-col items-center gap-8">
              <div className="flex items-center gap-6">
                <div className="w-48 h-64 border-4 border-black rounded-3xl flex items-center justify-center bg-transparent">
                  <svg width="120" height="140" viewBox="0 0 120 140" fill="none">
                    <path d="M60 20 L60 60 M50 30 Q52 28 54 30 L56 35 Q58 37 60 35 L62 30 Q64 28 66 30 L68 40 Q70 42 72 40 L74 35 Q76 33 78 35 L80 45" 
                          stroke="black" strokeWidth="2" fill="none"/>
                  </svg>
                </div>
                <div>
                  <div className="text-6xl font-thin tracking-wider text-[#4A5244]" style={{ fontFamily: 'serif' }}>GLOBAL</div>
                  <div className="text-6xl font-thin tracking-wider text-[#4A5244]" style={{ fontFamily: 'serif' }}>CARE</div>
                  <div className="text-xs tracking-widest mt-2 text-[#4A5244]" style={{ fontFamily: 'sans-serif' }}>YOUR HEALTH IS OUR PRIORITY</div>
                </div>
              </div>
              <button 
                onClick={() => setCurrentPage('appointment')}
                className="px-16 py-4 text-white text-lg hover:opacity-90 bg-[#4A5244]"
              >
                Book an Appointment
              </button>
            </div>

            <div className="flex flex-col gap-6">
              <div className="bg-white p-8 shadow-lg">
                <div className="text-center mb-6 font-serif text-[#4A5244]">Not a client?</div>
                <button 
                  onClick={() => setCurrentPage('login')}
                  className="w-full border-2 border-gray-400 px-8 py-3 bg-white hover:bg-gray-50 text-[#4A5244]"
                >
                  Login as Doctor
                </button>
              </div>
              <div className="flex justify-center gap-8 text-sm">
                <button className="hover:underline text-[#4A5244]">About Us</button>
                <button className="hover:underline text-[#4A5244]">Terms of Use</button>
                <button className="hover:underline text-[#4A5244]">Follow us!</button>
              </div>
            </div>
          </div>

          <div className="absolute bottom-4 right-4 flex gap-4">
            <div className="w-10 h-10 bg-gray-600"></div>
            <div className="w-10 h-10 bg-gray-600"></div>
            <div className="w-10 h-10 bg-gray-600"></div>
          </div>
          <div className="absolute bottom-4 right-4 text-xs" style={{ marginRight: '160px' }}>
            ©2024 Global Care Philippines
          </div>
        </div>
      </div>
    );
  }

  if (currentPage === 'appointment') {
    return (
      <div>
        <MessageAlert />
        <div className="min-h-screen flex bg-[#D4D1C3]">
          <div className="w-1/2 flex items-center justify-center">
            <div className="flex items-center gap-6">
              <div className="w-40 h-56 border-4 border-black rounded-3xl flex items-center justify-center bg-transparent">
                <svg width="100" height="120" viewBox="0 0 100 120" fill="none">
                  <path d="M50 20 L50 50 M42 25 Q44 23 46 25 L48 30 Q50 32 52 30 L54 25 Q56 23 58 25 L60 35 Q62 37 64 35 L66 30 Q68 28 70 30 L72 40" 
                        stroke="black" strokeWidth="2" fill="none"/>
                </svg>
              </div>
              <div>
                <div className="text-6xl font-thin tracking-wider text-[#4A5244]" style={{ fontFamily: 'serif' }}>GLOBAL</div>
                <div className="text-6xl font-thin tracking-wider text-[#4A5244]" style={{ fontFamily: 'serif' }}>CARE</div>
                <div className="text-xs tracking-widest mt-2 text-[#4A5244]" style={{ fontFamily: 'sans-serif' }}>YOUR HEALTH IS OUR PRIORITY</div>
              </div>
            </div>
          </div>

          <div className="w-1/2 flex items-center justify-center">
            <div className="bg-white p-12 shadow-lg w-full max-w-2xl">
              <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">Fill up the form:</h2>
              
              <div className="grid grid-cols-2 gap-6 mb-8">
                <div>
                  <label className="block mb-2 text-gray-700">Patient First Name</label>
                  <input 
                    type="text" 
                    className="w-full border-2 border-gray-400 p-2 text-white bg-[#4A5244]"
                    value={appointmentForm.firstName}
                    onChange={(e) => setAppointmentForm({...appointmentForm, firstName: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block mb-2 text-gray-700">Patient Last Name</label>
                  <input 
                    type="text" 
                    className="w-full border-2 border-gray-400 p-2 text-white bg-[#4A5244]"
                    value={appointmentForm.lastName}
                    onChange={(e) => setAppointmentForm({...appointmentForm, lastName: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block mb-2 text-gray-700">Phone Number</label>
                  <input 
                    type="text" 
                    className="w-full border-2 border-gray-400 p-2 text-white bg-[#4A5244]"
                    value={appointmentForm.phone}
                    onChange={(e) => setAppointmentForm({...appointmentForm, phone: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block mb-2 text-gray-700">Choose Doctor</label>
                  <select 
                    className="w-full border-2 border-gray-400 p-2 text-white bg-[#4A5244]"
                    value={appointmentForm.doctor}
                    onChange={(e) => setAppointmentForm({...appointmentForm, doctor: e.target.value})}
                  >
                    <option>Doc Chi</option>
                    <option>Doc CJ</option>
                    <option>Doc Kyle</option>
                  </select>
                </div>
              </div>

              <h3 className="text-2xl font-bold text-center mb-6 text-gray-800">Book your Preferred Schedule</h3>
              
              <div className="grid grid-cols-3 gap-6 mb-8">
                <div>
                  <label className="block mb-2 text-gray-700">Time</label>
                  <select 
                    className="w-full border-2 border-gray-400 p-2 mb-2 text-white bg-[#4A5244]"
                    value={appointmentForm.hour}
                    onChange={(e) => setAppointmentForm({...appointmentForm, hour: e.target.value})}
                  >
                    {[1,2,3,4,5,6,7,8,9,10,11,12].map((i) => <option key={i} value={i}>{i}</option>)}
                  </select>
                  <select 
                    className="w-full border-2 border-gray-400 p-2 text-white bg-[#4A5244]"
                    value={appointmentForm.period}
                    onChange={(e) => setAppointmentForm({...appointmentForm, period: e.target.value})}
                  >
                    <option>AM</option>
                    <option>PM</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-2 text-gray-700">Date</label>
                  <select 
                    className="w-full border-2 border-gray-400 p-2 text-white bg-[#4A5244]"
                    value={appointmentForm.date}
                    onChange={(e) => setAppointmentForm({...appointmentForm, date: e.target.value})}
                  >
                    {[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31].map((i) => <option key={i} value={i}>{i}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block mb-2 text-gray-700">Month</label>
                  <select 
                    className="w-full border-2 border-gray-400 p-2 text-white bg-[#4A5244]"
                    value={appointmentForm.month}
                    onChange={(e) => setAppointmentForm({...appointmentForm, month: e.target.value})}
                  >
                    {['January', 'February', 'March', 'April', 'May', 'June', 
                      'July', 'August', 'September', 'October', 'November', 'December'].map(m => 
                      <option key={m}>{m}</option>
                    )}
                  </select>
                </div>
              </div>

              <div className="flex justify-between">
                <button 
                  onClick={() => setCurrentPage('home')}
                  className="px-8 py-2 text-gray-700 hover:opacity-80 bg-[#D4D1C3]"
                >
                  Back
                </button>
                <button 
                  onClick={handleAppointmentSubmit}
                  disabled={loading}
                  className="px-8 py-2 text-gray-700 hover:opacity-80 disabled:opacity-50 bg-[#D4D1C3]"
                >
                  {loading ? 'Booking...' : 'Confirm'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentPage === 'login') {
    return (
      <div>
        <MessageAlert />
        <div className="min-h-screen flex bg-[#D4D1C3]">
          <div className="w-1/2 flex items-center justify-center">
            <div className="flex items-center gap-6">
              <div className="w-40 h-56 border-4 border-black rounded-3xl flex items-center justify-center bg-transparent">
                <svg width="100" height="120" viewBox="0 0 100 120" fill="none">
                  <path d="M50 20 L50 50 M42 25 Q44 23 46 25 L48 30 Q50 32 52 30 L54 25 Q56 23 58 25 L60 35 Q62 37 64 35 L66 30 Q68 28 70 30 L72 40" 
                        stroke="black" strokeWidth="2" fill="none"/>
                </svg>
              </div>
              <div>
                <div className="text-6xl font-thin tracking-wider text-[#4A5244]" style={{ fontFamily: 'serif' }}>GLOBAL</div>
                <div className="text-6xl font-thin tracking-wider text-[#4A5244]" style={{ fontFamily: 'serif' }}>CARE</div>
                <div className="text-xs tracking-widest mt-2 text-[#4A5244]" style={{ fontFamily: 'sans-serif' }}>YOUR HEALTH IS OUR PRIORITY</div>
              </div>
            </div>
          </div>

          <div className="w-1/2 flex items-center justify-center">
            <div className="bg-white p-12 shadow-lg w-96">
              <h2 className="text-4xl font-bold text-center mb-12 text-gray-800">Sign In</h2>
              
              <div className="mb-6">
                <label className="block mb-2 text-gray-700">Username</label>
                <input 
                  type="text" 
                  className="w-full border-2 border-gray-400 p-3 text-white bg-[#4A5244]"
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({...loginForm, username: e.target.value})}
                />
              </div>
              
              <div className="mb-6">
                <label className="block mb-2 text-gray-700">Password</label>
                <input 
                  type={showPassword ? "text" : "password"} 
                  className="w-full border-2 border-gray-400 p-3 text-white bg-[#4A5244]"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                />
                <div className="flex items-center mt-2">
                  <input 
                    type="checkbox" 
                    className="mr-2" 
                    checked={showPassword}
                    onChange={(e) => setShowPassword(e.target.checked)}
                  />
                  <label className="text-sm text-gray-600">Show Password</label>
                </div>
              </div>

              <button 
                onClick={handleLogin}
                disabled={loading}
                className="w-full py-3 mb-4 text-gray-700 hover:bg-gray-300 disabled:opacity-50 bg-[#D4D1C3]"
              >
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
              
              <div className="text-center">
                <button 
                  onClick={() => setCurrentPage('signup')}
                  className="text-gray-700 hover:underline"
                >
                  Create new account?
                </button>
              </div>
            </div>
          </div>

          <button 
            onClick={() => setCurrentPage('home')}
            className="text-gray-700 absolute bottom-8 left-8 px-6 py-2 border-2 border-gray-400 bg-white hover:bg-gray-50"
          >
            Exit
          </button>
        </div>
      </div>
    );
  }

  if (currentPage === 'signup') {
    return (
      <div>
        <MessageAlert />
        <div className="min-h-screen flex items-center justify-center bg-[#D4D1C3]">
          <div className="bg-white p-12 shadow-lg w-full max-w-3xl relative">
            <h2 className="text-4xl font-bold text-center mb-8 text-gray-800">Sign Up</h2>
            
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block mb-2 text-gray-700">First Name</label>
                <input 
                  type="text" 
                  className="w-full border-2 border-gray-400 p-2 text-white bg-[#4A5244]"
                  value={signupForm.firstName}
                  onChange={(e) => setSignupForm({...signupForm, firstName: e.target.value})}
                />
              </div>
              <div>
                <label className="block mb-2 text-gray-700">Email Address</label>
                <input 
                  type="email" 
                  className="w-full border-2 border-gray-400 p-2 text-white bg-[#4A5244]"
                  value={signupForm.email}
                  onChange={(e) => setSignupForm({...signupForm, email: e.target.value})}
                />
              </div>
              <div>
                <label className="block mb-2 text-gray-700">Last Name</label>
                <input 
                  type="text" 
                  className="w-full border-2 border-gray-400 p-2 text-white bg-[#4A5244]"
                  value={signupForm.lastName}
                  onChange={(e) => setSignupForm({...signupForm, lastName: e.target.value})}
                />
              </div>
              <div>
                <label className="block mb-2 text-gray-700">Username</label>
                <input 
                  type="text" 
                  className="w-full border-2 border-gray-400 p-2 text-white bg-[#4A5244]"
                  value={signupForm.username}
                  onChange={(e) => setSignupForm({...signupForm, username: e.target.value})}
                />
              </div>
              <div>
                <label className="block mb-2 text-gray-700">Phone Number</label>
                <input 
                  type="text" 
                  className="w-full border-2 border-gray-400 p-2 text-white bg-[#4A5244]"
                  value={signupForm.phoneNumber}
                  onChange={(e) => setSignupForm({...signupForm, phoneNumber: e.target.value})}
                />
              </div>
              <div>
                <label className="block mb-2 text-gray-700">Password</label>
                <input 
                  type={showPassword ? "text" : "password"} 
                  className="w-full border-2 border-gray-400 p-2 text-white bg-[#4A5244]"
                  value={signupForm.password}
                  onChange={(e) => setSignupForm({...signupForm, password: e.target.value})}
                />
              </div>
              <div>
                <label className="block mb-2 text-gray-700">Role</label>
                <select 
                  className="w-full border-2 border-gray-400 p-2 text-white bg-[#4A5244]"
                  value={signupForm.role}
                  onChange={(e) => setSignupForm({...signupForm, role: e.target.value})}
                >
                  <option>DOCTOR</option>
                </select>
              </div>
              <div>
                <label className="block mb-2 text-gray-700">Confirm Password</label>
                <input 
                  type={showPassword ? "text" : "password"} 
                  className="w-full border-2 border-gray-400 p-2 text-white bg-[#4A5244]"
                  value={signupForm.confirmPassword}
                  onChange={(e) => setSignupForm({...signupForm, confirmPassword: e.target.value})}
                />
                <div className="flex items-center mt-2">
                  <input 
                    type="checkbox" 
                    className="mr-2" 
                    checked={showPassword}
                    onChange={(e) => setShowPassword(e.target.checked)}
                  />
                  <label className="text-sm text-gray-600">Show Password</label>
                </div>
              </div>
            </div>

            <div className="flex justify-between mt-8">
              <button 
                onClick={() => setCurrentPage('login')}
                className="px-8 py-2 text-gray-700 hover:opacity-80 bg-[#D4D1C3]"
              >
                Back
              </button>
              <button 
                onClick={handleSignup}
                disabled={loading}
                className="px-8 py-2 text-gray-700 hover:opacity-80 disabled:opacity-50 bg-[#D4D1C3]"
              >
                {loading ? 'Creating...' : 'Sign Up'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentPage === 'dashboard') {
    return (
      <div>
        <MessageAlert />
        <div className="min-h-screen p-8 bg-[#D4D1C3]">
          <div className="bg-white p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-3xl font-bold text-gray-800">Appointments</h2>
              {currentUser && (
                <div className="text-sm text-gray-600">
                  Logged in as: <span className="font-semibold">{currentUser.role}</span>
                </div>
              )}
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border-2 border-gray-400">
                <thead>
                  <tr className="bg-[#4A5244]">
                    <th className="border-2 border-gray-400 p-2 text-white">ID</th>
                    <th className="border-2 border-gray-400 p-2 text-white">First Name</th>
                    <th className="border-2 border-gray-400 p-2 text-white">Last Name</th>
                    <th className="border-2 border-gray-400 p-2 text-white">Phone Number</th>
                    <th className="border-2 border-gray-400 p-2 text-white">Doctor</th>
                    <th className="border-2 border-gray-400 p-2 text-white">Time</th>
                    <th className="border-2 border-gray-400 p-2 text-white">Date</th>
                    <th className="border-2 border-gray-400 p-2 text-white">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="border-2 border-gray-400 p-4 text-center text-gray-500">
                        No appointments found
                      </td>
                    </tr>
                  ) : (
                    appointments.map((apt) => (
                      <tr key={apt.id} className="bg-white">
                        <td className="border-2 border-gray-400 p-2 text-gray-800">{apt.id}</td>
                        <td className="border-2 border-gray-400 p-2 text-gray-800">{apt.firstName}</td>
                        <td className="border-2 border-gray-400 p-2 text-gray-800">{apt.lastName}</td>
                        <td className="border-2 border-gray-400 p-2 text-gray-800">{apt.phone}</td>
                        <td className="border-2 border-gray-400 p-2 text-gray-800">{apt.doctor}</td>
                        <td className="border-2 border-gray-400 p-2 text-gray-800">{apt.time}</td>
                        <td className="border-2 border-gray-400 p-2 text-gray-800">{apt.date}</td>
                        <td className="border-2 border-gray-400 p-2 text-gray-800">{apt.status}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              <div className="flex justify-end gap-4 mt-6">
                <button 
                  onClick={() => setCurrentPage('billing')}
                  className="text-gray-700 px-6 py-2 border-2 border-gray-400 bg-white hover:bg-gray-50"
                >
                  Go to Billing
                </button>
                <button 
                  onClick={fetchAppointments}
                  className="text-gray-700 px-6 py-2 border-2 border-gray-400 bg-white hover:bg-gray-50"
                >
                  Refresh
                </button>
                <button 
                  onClick={() => {
                    setCurrentUser(null);
                    setCurrentPage('home');
                  }}
                  className="text-gray-700 px-6 py-2 border-2 border-gray-400 bg-white hover:bg-gray-50"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentPage === 'billing') {
    return (
      <div>
        <MessageAlert />
        <style>{`
          @media print {
            body * {
              visibility: hidden;
            }
            #printable-receipt, #printable-receipt * {
              visibility: visible;
            }
            #printable-receipt {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
            }
          }
        `}</style>
        <div className="min-h-screen flex items-center justify-center bg-[#D4D1C3] p-8">
          <div className="bg-white p-12 shadow-lg w-full max-w-4xl">
            <div className="flex gap-8">
              <div className="w-1/2">
                <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">Summary of Bill</h2>
                
                <div className="space-y-4 mb-6">
                  <div className="flex items-center gap-4">
                    <label className="w-48 text-gray-700 font-semibold">Patient ID</label>
                    <input 
                      type="text" 
                      className="text-gray-700 flex-1 border-2 border-gray-400 p-2"
                      value={billingForm.patientId}
                      onChange={(e) => setBillingForm({...billingForm, patientId: e.target.value})}
                    />
                  </div>
                  
                  <div className="text-gray-700 flex items-center gap-4">
                    <label className="w-48 text-gray-700 font-semibold">Patient Name:</label>
                    <input 
                      type="text" 
                      className="flex-1 border-2 border-gray-400 p-2"
                      value={billingForm.patientName}
                      onChange={(e) => setBillingForm({...billingForm, patientName: e.target.value})}
                    />
                  </div>
                  
                  <div className="text-gray-700 flex items-center gap-4">
                    <label className="w-48 text-gray-700 font-semibold">Phone Number:</label>
                    <input 
                      type="text" 
                      className="flex-1 border-2 border-gray-400 p-2"
                      value={billingForm.phoneNumber}
                      onChange={(e) => setBillingForm({...billingForm, phoneNumber: e.target.value})}
                    />
                  </div>
                  
                  <div className="text-gray-700 flex items-center gap-4">
                    <label className="w-48 text-gray-700 font-semibold">Doctor assigned</label>
                    <input 
                      type="text" 
                      className="flex-1 border-2 border-gray-400 p-2"
                      value={billingForm.doctorAssigned}
                      onChange={(e) => setBillingForm({...billingForm, doctorAssigned: e.target.value})}
                    />
                  </div>
                  
                  <div className="border-t-2 border-gray-400 my-4"></div>
                  
                  <div className="flex items-center gap-4">
                    <label className="w-48 text-gray-700 font-semibold">Fee:</label>
                    <input 
                      type="text" 
                      className="text-gray-700 flex-1 border-2 border-gray-400 p-2"
                      value={billingForm.fee}
                      onChange={(e) => setBillingForm({...billingForm, fee: e.target.value})}
                    />
                  </div>
                </div>

                <div className="flex gap-4 mt-8">
                  <button 
                    onClick={handleGenerateReceipt}
                    className="flex-1 py-2 border-2 border-gray-400 bg-white hover:bg-gray-50 text-gray-700"
                  >
                    Generate receipt
                  </button>
                </div>
              </div>

              <div className="w-1/2 flex flex-col">
                <div id="printable-receipt" className="text-gray-700 flex-1 border-2 border-gray-400 p-8 bg-white">
                  {receipt ? (
                    <div className="text-sm font-mono">
                      <div className="text-center mb-4">
                        ***********************
                        <br />
                        * Order Summary *
                      </div>
                      
                      <div className="mb-4 text-xs">{receipt.dateTime}</div>
                      
                      <div className="space-y-1">
                        <div>Patient ID: {receipt.patientId}</div>
                        <div>Patient Name: {receipt.patientName}</div>
                        <div>Patient Phone Number: {receipt.phoneNumber}</div>
                        <div>Doctor Assigned: {receipt.doctorAssigned}</div>
                        <div className="text-gray-700 border-t border-gray-400 my-2"></div>
                        <div>Fee: {receipt.fee}</div>
                      </div>
                      
                      <div className="mt-6 text-xs text-center">
                        Note: Please present this receipt on the cashier
                      </div>
                    </div>
                  ) : (
                    <div className="text-gray-700 flex items-center justify-center h-full text-gray-400">
                      Receipt will appear here
                    </div>
                  )}
                </div>
                
                {receipt && (
                  <button 
                    onClick={handlePrint}
                    className="mt-4 py-2 border-2 border-gray-400 bg-white hover:bg-gray-50 text-gray-700"
                  >
                    Print
                  </button>
                )}
              </div>
            </div>

            <div className="flex justify-start mt-6">
              <button 
                onClick={() => setCurrentPage('dashboard')}
                className="px-8 py-2 border-2 border-gray-400 bg-white hover:bg-gray-50 text-gray-700"
              >
                Back
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default ClinicSystem;