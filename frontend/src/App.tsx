import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ProfileProvider, useProfile } from './contexts/ProfileContext';
import ProfileSelection from './routes/ProfileSelection';
import PinUnlock from './routes/PinUnlock';
import AddProfile from './routes/AddProfile';
import ChatPage from './routes/ChatPage';
import SettingsPage from './routes/SettingsPage';

// Protected Route Wrapper
const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const { isAuthenticated } = useProfile();
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<ProfileSelection />} />
      <Route path="/add-profile" element={<AddProfile />} />
      <Route path="/unlock/:profileId" element={<PinUnlock />} />
      <Route
        path="/chat"
        element={
          <ProtectedRoute>
            <ChatPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <ProfileProvider>
      <Router>
        <AppRoutes />
      </Router>
    </ProfileProvider>
  );
}
