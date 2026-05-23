export const getPriorityColor = (priority) => {
    const map = {
        urgent: { bg: 'bg-red-500/10', text: 'text-red-500', border: 'border-red-500/20', dot: 'bg-red-500' },
        high: { bg: 'bg-orange-500/10', text: 'text-orange-500', border: 'border-orange-500/20', dot: 'bg-orange-500' },
        medium: { bg: 'bg-yellow-500/10', text: 'text-yellow-500', border: 'border-yellow-500/20', dot: 'bg-yellow-500' },
        low: { bg: 'bg-emerald-500/10', text: 'text-emerald-500', border: 'border-emerald-500/20', dot: 'bg-emerald-500' },
    };
    return map[priority] || map.medium;
};

export const getStatusColor = (status) => {
    const map = {
        'todo': { bg: 'bg-zinc-500/10', text: 'text-zinc-500', border: 'border-zinc-500/20' },
        'in-progress': { bg: 'bg-blue-500/10', text: 'text-blue-500', border: 'border-blue-500/20' },
        'in-review': { bg: 'bg-purple-500/10', text: 'text-purple-500', border: 'border-purple-500/20' },
        'done': { bg: 'bg-emerald-500/10', text: 'text-emerald-500', border: 'border-emerald-500/20' },
        'active': { bg: 'bg-blue-500/10', text: 'text-blue-500', border: 'border-blue-500/20' },
        'completed': { bg: 'bg-emerald-500/10', text: 'text-emerald-500', border: 'border-emerald-500/20' },
        'on-hold': { bg: 'bg-yellow-500/10', text: 'text-yellow-500', border: 'border-yellow-500/20' },
        'cancelled': { bg: 'bg-red-500/10', text: 'text-red-500', border: 'border-red-500/20' },
        'archived': { bg: 'bg-zinc-500/10', text: 'text-zinc-500', border: 'border-zinc-500/20' },
    };
    return map[status] || map.todo;
};
