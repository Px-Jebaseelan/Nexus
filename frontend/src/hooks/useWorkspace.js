import { useSelector, useDispatch } from 'react-redux';
import { setCurrentWorkspace, fetchWorkspaces, fetchWorkspace } from '../features/workspaceSlice';

export const useWorkspace = () => {
    const dispatch = useDispatch();
    const { workspaces, currentWorkspace, loading, analytics, activity } = useSelector(state => state.workspace);

    const switchWorkspace = (id) => dispatch(setCurrentWorkspace(id));
    const loadWorkspaces = () => dispatch(fetchWorkspaces());
    const loadWorkspace = (id) => dispatch(fetchWorkspace(id));

    return { workspaces, currentWorkspace, loading, analytics, activity, switchWorkspace, loadWorkspaces, loadWorkspace };
};
