/* main.js */

document.addEventListener('DOMContentLoaded', () => {
    console.log('Online Auction System - Main JS loaded');
    
    // Check user authentication state
    checkAuthStatus();
    
    // Setup logout functionality
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }

    // Dynamic behavior for auction cards (hover, timer, etc.)
    updateAuctionTimers();
});

function checkAuthStatus() {
    const user = JSON.parse(localStorage.getItem('auctionUser'));
    const loginLink = document.getElementById('login-link');
    const registerLink = document.getElementById('register-link');
    const userMenu = document.querySelector('.user-menu');
    const usernameDisplay = document.getElementById('username-display');

    if (user && user.isLoggedIn) {
        if (loginLink) loginLink.style.display = 'none';
        if (registerLink) registerLink.style.display = 'none';
        if (userMenu) {
            userMenu.style.display = 'block';
            if (usernameDisplay) usernameDisplay.textContent = user.username;
        }
    } else {
        if (loginLink) loginLink.style.display = 'block';
        if (registerLink) registerLink.style.display = 'block';
        if (userMenu) userMenu.style.display = 'none';
    }
}

function logout() {
    localStorage.removeItem('auctionUser');
    window.location.href = 'index.html';
}

function updateAuctionTimers() {
    // This would normally update timers in real-time
    // For this prototype, we'll just simulate the effect
    const timers = document.querySelectorAll('.time-left span');
    
    setInterval(() => {
        timers.forEach(timer => {
            // Logic to decrement time would go here
            // console.log('Updating timer...');
        });
    }, 1000);
}

// Helper to format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Helper to get URL parameters
function getUrlParam(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
}
