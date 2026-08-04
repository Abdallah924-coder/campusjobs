import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './pages/App.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Missions from './pages/Missions.jsx';
import CreateMission from './pages/CreateMission.jsx';
import MissionDetail from './pages/MissionDetail.jsx';
import Profile from './pages/Profile.jsx';
import Courses from './pages/Courses.jsx';
import Premium from './pages/Premium.jsx';
import Payment from './pages/Payment.jsx';
import Messages from './pages/Messages.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route path="/student/dashboard" element={<Dashboard type="student" />} />
      <Route path="/client/dashboard" element={<Dashboard type="client" />} />
      <Route path="/company/dashboard" element={<Dashboard type="company" />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/missions" element={<Missions />} />
      <Route path="/missions/new" element={<CreateMission />} />
      <Route path="/mission/:id" element={<MissionDetail />} />
      <Route path="/profile/:id" element={<Profile />} />
      <Route path="/courses" element={<Courses />} />
      <Route path="/premium" element={<Premium />} />
      <Route path="/payment" element={<Payment />} />
      <Route path="/messages" element={<Messages />} />
    </Routes>
  </BrowserRouter>
);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}
