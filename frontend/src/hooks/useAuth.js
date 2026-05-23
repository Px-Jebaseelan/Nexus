import { useSelector } from 'react-redux';

export const useAuth = () => {
    const { user, isAuthenticated, loading, error, token } = useSelector(state => state.auth);
    return { user, isAuthenticated, loading, error, token };
};
