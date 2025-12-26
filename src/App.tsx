import Room from './components/Room.tsx';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home.tsx';
import Login from './pages/LoginPage.tsx';
import LandingPage from './pages/LandingPage.tsx';
import Leaderboard from './components/Leaderboard.tsx';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/home" element={<Home />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/login" element={<Login />} />
        <Route path="/game/:roomId" element={<Room />} />
      </Routes>
    </Router>
  );
}

export default App;
