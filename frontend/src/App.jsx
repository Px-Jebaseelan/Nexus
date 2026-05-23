import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import { fetchWorkspaces } from './features/workspaceSlice';
import { fetchMe } from './features/authSlice';
import { loadTheme } from './features/themeSlice';
import Spinner from './components/ui/Spinner';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Onboarding from './pages/Onboarding';
import Layout from './pages/Layout';
import Dashboard from './pages/Dashboard';
import Insights from './pages/Insights';
import Projects from './pages/Projects';
import ProjectDetails from './pages/ProjectDetails';
import TaskDetails from './pages/TaskDetails';
import Team from './pages/Team';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Billing from './pages/Billing';
import SearchResults from './pages/SearchResults';
import MyTasks from './pages/MyTasks';
import Calendar from './pages/Calendar';
import Notifications from './pages/Notifications';
import Messages from './pages/Messages';


// Protected route wrapper
const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, loading } = useSelector(state => state.auth);
    if (loading) return <Spinner variant="overlay" label="Authenticating..." />;
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    return children;
};

// Public route — redirect if logged in
const PublicRoute = ({ children }) => {
    const { isAuthenticated, loading } = useSelector(state => state.auth);
    // Don't redirect until we are sure it's not loading
    if (loading) return null; 
    if (isAuthenticated) return <Navigate to="/dashboard" replace />;
    return children;
};

const PageWrapper = ({ children }) => (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
        {children}
    </motion.div>
);

const AppContent = () => {
    const dispatch = useDispatch();
    const { isAuthenticated, token, loading } = useSelector(state => state.auth);
    const location = useLocation();

    // 1. Initial Authentication Check & Theme Loading (Bridge for OAuth)
    useEffect(() => {
        dispatch(loadTheme());
        const storedToken = localStorage.getItem('token');
        if (storedToken && !isAuthenticated) {
            dispatch(fetchMe());
        }
    }, [dispatch, isAuthenticated]);

    // 2. Global Data Synchronization
    useEffect(() => {
        if (isAuthenticated && token) {
            dispatch(fetchWorkspaces());
        }
    }, [isAuthenticated, token, dispatch]);

    // Global loading state for initial auth check
    if (loading && !isAuthenticated && location.pathname !== '/') {
        return <Spinner variant="overlay" label="Starting Nexus..." />;
    }

    return (
        <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
                {/* Public routes */}
                <Route path="/" element={<PageWrapper><Landing /></PageWrapper>} />
                <Route path="/login" element={<PublicRoute><PageWrapper><Login /></PageWrapper></PublicRoute>} />
                <Route path="/signup" element={<PublicRoute><PageWrapper><Signup /></PageWrapper></PublicRoute>} />
                <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
                <Route path="/reset-password" element={<ResetPassword />} />

                {/* Protected routes */}
                <Route path="/onboarding" element={<ProtectedRoute><PageWrapper><Onboarding /></PageWrapper></ProtectedRoute>} />
                <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                    <Route path="dashboard" element={<PageWrapper><Dashboard /></PageWrapper>} />
                    <Route path="insights" element={<PageWrapper><Insights /></PageWrapper>} />
                    <Route path="projects" element={<PageWrapper><Projects /></PageWrapper>} />
                    <Route path="projects/:id" element={<PageWrapper><ProjectDetails /></PageWrapper>} />
                    <Route path="tasks" element={<PageWrapper><TaskDetails /></PageWrapper>} />
                    <Route path="team" element={<PageWrapper><Team /></PageWrapper>} />
                    <Route path="messages" element={<PageWrapper><Messages /></PageWrapper>} />
                    <Route path="profile" element={<PageWrapper><Profile /></PageWrapper>} />
                    <Route path="settings" element={<PageWrapper><Settings /></PageWrapper>} />
                    <Route path="billing" element={<PageWrapper><Billing /></PageWrapper>} />
                    <Route path="search" element={<PageWrapper><SearchResults /></PageWrapper>} />
                    <Route path="my-tasks" element={<PageWrapper><MyTasks /></PageWrapper>} />
                    <Route path="calendar" element={<PageWrapper><Calendar /></PageWrapper>} />
                    <Route path="notifications" element={<PageWrapper><Notifications /></PageWrapper>} />
                </Route>

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </AnimatePresence>
    );
};

function App() {
    return <AppContent />;
}

export default App;
