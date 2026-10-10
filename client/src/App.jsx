import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Builder from './pages/Builder';
import Analyze from './pages/Analyze';
import Match from './pages/Match';
import Settings from './pages/Settings';
import Privacy from './pages/Privacy';
import LangSwitch from './components/LangSwitch';

const Protected = ({ children }) =>
  localStorage.getItem('token') ? children : <Navigate to="/login" />;

export default function App() {
  return (
    <BrowserRouter>
      <LangSwitch />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/" element={<Protected><Dashboard /></Protected>} />
        <Route path="/builder/:id?" element={<Protected><Builder /></Protected>} />
        <Route path="/analyze/:id" element={<Protected><Analyze /></Protected>} />
        <Route path="/match/:id" element={<Protected><Match /></Protected>} />
        <Route path="/settings" element={<Protected><Settings /></Protected>} />
      </Routes>
    </BrowserRouter>
  );
}
