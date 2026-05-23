export const getDiceBearAvatar = (name = '', email = '') => {
    const seed = encodeURIComponent(email || name || 'default');
    return `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`;
};

export const getInitials = (name = '') => {
    return name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
};

export const getAvatarColor = (name = '') => {
    const mods = [
        'orange', 'indigo', 'emerald', 'pink',
        'purple', 'cyan', 'amber', 'rose',
    ];
    const index = name.charCodeAt(0) % mods.length;
    return `avatar-color--${mods[index]}`;
};
