// Theme toggle functionality
(function() {
    const body = document.body;
    const toggleBtn = document.getElementById('themeToggle');
    if (!toggleBtn) return;

    // Load saved theme
    const savedTheme = localStorage.getItem('theme') || 'light';
    body.className = savedTheme === 'dark' ? 'dark-mode' : '';
    toggleBtn.innerHTML = savedTheme === 'dark'
        ? '<span>☀️</span> Light Mode'
        : '<span>🌙</span> Dark Mode';

    toggleBtn.addEventListener('click', () => {
        const isDark = body.classList.contains('dark-mode');
        body.className = isDark ? '' : 'dark-mode';
        localStorage.setItem('theme', isDark ? 'light' : 'dark');
        toggleBtn.innerHTML = isDark
            ? '<span>🌙</span> Dark Mode'
            : '<span>☀️</span> Light Mode';
    });
})();