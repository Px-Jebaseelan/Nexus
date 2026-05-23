import { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import SearchPalette from '../components/SearchPalette';
import { loadTheme } from '../features/themeSlice';
import { fetchWorkspaces } from '../features/workspaceSlice';
import './Layout.css';

const Layout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { isAuthenticated } = useSelector(state => state.auth);
    const { workspaces, currentWorkspace } = useSelector(state => state.workspace);

    useEffect(() => {
        dispatch(loadTheme());
    }, [dispatch]);

    return (
        <div className="layout">
            <div className="layout__ambient">
                <div className="layout__glow-1" />
                <div className="layout__glow-2" />
            </div>

            <SearchPalette />

            <Sidebar isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />
            
            <div className="layout__content">
                <Navbar isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />
                <main className="layout__main custom-scrollbar">
                    <div className="layout__inner animate-in">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Layout;
