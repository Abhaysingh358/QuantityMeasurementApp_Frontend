'use strict';

// redirect to dashboard if already logged in
redirectIfLoggedIn();

// DOM References 
const loginForm   = document.getElementById('loginForm');
const emailInput  = document.getElementById('email');
const passwordInput = document.getElementById('password');

// Password show/hide toggle
document.querySelectorAll('.toggle-password').forEach(btn => {
    btn.addEventListener('click', () => {
        const targetId = btn.dataset.target;
        const input    = document.getElementById(targetId);
        if (!input) return;
        const isPassword = input.type === 'password';
        input.type       = isPassword ? 'text' : 'password';
        btn.textContent  = isPassword ? '🙈' : '👁';
    });
});

// Field validation 
const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
        showFieldError('emailError', 'Email is required');
        return false;
    }
    if (!regex.test(email)) {
        showFieldError('emailError', 'Enter a valid email address');
        return false;
    }
    clearFieldError('emailError');
    return true;
};

const validatePassword = (password) => {
    if (!password) {
        showFieldError('passwordError', 'Password is required');
        return false;
    }
    clearFieldError('passwordError');
    return true;
};

// Form submit 
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAllBanners();

    const email    = emailInput.value.trim();
    const password = passwordInput.value;

    const isEmailValid    = validateEmail(email);
    const isPasswordValid = validatePassword(password);

    if (!isEmailValid || !isPasswordValid) return;

    try {
        setLoading(true);

        const response = await ApiService.login(email, password);

        // save JWT token
        TokenManager.save(response.token);

        showSuccess('Login successful! Redirecting...');

        // redirect to dashboard
        setTimeout(() => window.location.href = 'dashboard.html', 1000);

    } catch (error) {
        showError(error.message || 'Login failed. Please try again.');
    } finally {
        setLoading(false);
    }
});

// Google Login callback 
async function handleGoogleLogin(googleResponse) {
    hideAllBanners();

    try {
        setLoading(true);

        const idToken  = googleResponse.credential;
        const response = await ApiService.googleLogin(idToken);

        // save JWT token
        TokenManager.save(response.token);

        showSuccess('Google login successful! Redirecting...');

        setTimeout(() => window.location.href = 'dashboard.html', 1000);

    } catch (error) {
        showError(error.message || 'Google login failed. Please try again.');
    } finally {
        setLoading(false);
    }
}

// Live validation on blur 
emailInput.addEventListener('blur',    () => validateEmail(emailInput.value.trim()));
passwordInput.addEventListener('blur', () => validatePassword(passwordInput.value));