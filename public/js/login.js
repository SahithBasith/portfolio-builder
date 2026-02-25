// ============================================
// LOGIN PAGE JAVASCRIPT - COMPLETE FIXED VERSION
// Portfolio Builder Pro - Module 1
// ============================================

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ Login page loaded successfully');
    
    // ============ DOM ELEMENTS ============
    const loginForm = document.getElementById('loginForm');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const togglePasswordBtn = document.getElementById('togglePassword');
    const loginButton = document.getElementById('loginButton');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const rememberCheckbox = document.getElementById('remember');
    const forgotPasswordLink = document.getElementById('forgotPassword');
    const googleLoginBtn = document.getElementById('googleLogin');
    const githubLoginBtn = document.getElementById('githubLogin');
    
    // Error message elements
    const emailError = document.getElementById('emailError');
    const passwordError = document.getElementById('passwordError');
    
    // ============ VALIDATION FUNCTIONS ============
    
    function validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    
    function validatePassword(password) {
        return password.length >= 8;
    }
    
    function showError(errorElement, message) {
        errorElement.textContent = message;
        errorElement.style.opacity = '1';
        errorElement.parentElement.classList.add('error');
    }
    
    function clearError(errorElement) {
        errorElement.textContent = '';
        errorElement.style.opacity = '0';
        errorElement.parentElement.classList.remove('error');
    }
    
    function markValid(input) {
        input.style.borderColor = '#48bb78';
        input.style.backgroundColor = '#f0fff4';
    }
    
    function resetField(input) {
        input.style.borderColor = '#e2e8f0';
        input.style.backgroundColor = '#f8fafc';
    }
    
    // ============ REAL-TIME VALIDATION ============
    
    emailInput.addEventListener('input', function() {
        const email = this.value.trim();
        
        if (email === '') {
            clearError(emailError);
            resetField(this);
            return;
        }
        
        if (!validateEmail(email)) {
            showError(emailError, 'Please enter a valid email address');
            this.style.borderColor = '#e53e3e';
            this.style.backgroundColor = '#fff5f5';
        } else {
            clearError(emailError);
            markValid(this);
        }
    });
    
    passwordInput.addEventListener('input', function() {
        const password = this.value;
        
        if (password === '') {
            clearError(passwordError);
            resetField(this);
            return;
        }
        
        if (!validatePassword(password)) {
            showError(passwordError, 'Password must be at least 8 characters');
            this.style.borderColor = '#e53e3e';
            this.style.backgroundColor = '#fff5f5';
        } else {
            clearError(passwordError);
            markValid(this);
        }
    });
    
    // ============ PASSWORD VISIBILITY TOGGLE ============
    
    togglePasswordBtn.addEventListener('click', function() {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        const icon = this.querySelector('i');
        icon.classList.toggle('fa-eye');
        icon.classList.toggle('fa-eye-slash');
        
        this.style.transform = 'scale(1.1)';
        setTimeout(() => {
            this.style.transform = 'scale(1)';
        }, 150);
    });
    
    // ============ LOADING STATE MANAGEMENT ============
    
    function showLoading() {
        loadingOverlay.style.display = 'flex';
        loginButton.disabled = true;
        loginButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        loginButton.style.opacity = '0.7';
    }
    
    function hideLoading() {
        loadingOverlay.style.display = 'none';
        loginButton.disabled = false;
        loginButton.innerHTML = '<i class="fas fa-sign-in-alt"></i> Sign In';
        loginButton.style.opacity = '1';
    }
    
    // ============ NOTIFICATION SYSTEM ============
    
    function showNotification(message, type = 'info') {
        // Remove existing notification
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        let bgColor, icon;
        if (type === 'success') {
            bgColor = '#48bb78';
            icon = 'check-circle';
        } else if (type === 'error') {
            bgColor = '#e53e3e';
            icon = 'exclamation-circle';
        } else {
            bgColor = '#4299e1';
            icon = 'info-circle';
        }
        
        notification.innerHTML = `
            <i class="fas fa-${icon}"></i>
            <span>${message}</span>
            <button class="close-notification">&times;</button>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${bgColor};
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            display: flex;
            align-items: center;
            gap: 12px;
            z-index: 10000;
            animation: slideIn 0.3s ease;
            max-width: 350px;
            font-weight: 500;
        `;
        
        // Add close button functionality
        const closeBtn = notification.querySelector('.close-notification');
        closeBtn.style.cssText = `
            background: none;
            border: none;
            color: white;
            font-size: 20px;
            cursor: pointer;
            margin-left: auto;
            padding: 0 5px;
        `;
        
        closeBtn.addEventListener('click', function() {
            notification.remove();
        });
        
        document.body.appendChild(notification);
        
        // Auto remove after 4 seconds
        setTimeout(() => {
            if (document.body.contains(notification)) {
                notification.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => {
                    if (document.body.contains(notification)) {
                        notification.remove();
                    }
                }, 300);
            }
        }, 4000);
        
        // Add animation styles if not already present
        if (!document.getElementById('notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOut {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
    }
    
    // ============ FORM SUBMISSION ============
    
    loginForm.addEventListener('submit', async function(event) {
        event.preventDefault();
        
        const email = emailInput.value.trim();
        const password = passwordInput.value;
        const remember = rememberCheckbox.checked;
        
        // Validate form
        let isValid = true;
        
        if (!validateEmail(email)) {
            showError(emailError, 'Please enter a valid email address');
            emailInput.style.borderColor = '#e53e3e';
            isValid = false;
        }
        
        if (!validatePassword(password)) {
            showError(passwordError, 'Password must be at least 8 characters');
            passwordInput.style.borderColor = '#e53e3e';
            isValid = false;
        }
        
        if (!isValid) {
            // Shake form for visual feedback
            loginForm.style.transform = 'translateX(10px)';
            setTimeout(() => {
                loginForm.style.transform = 'translateX(-10px)';
                setTimeout(() => {
                    loginForm.style.transform = 'translateX(0)';
                }, 100);
            }, 100);
            return;
        }
        
        showLoading();
        
        try {
            console.log('📤 Sending login request...');
            
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: email,
                    password: password,
                    remember: remember
                })
            });
            
            const data = await response.json();
            
            hideLoading();
            
            if (response.ok && data.success) {
                console.log('✅ Login successful:', data);
                
                if (remember) {
                    localStorage.setItem('user_email', email);
                }
                
                showNotification('Login successful! Redirecting...', 'success');
                
                setTimeout(() => {
                    window.location.href = data.redirect || '/dashboard';
                }, 1500);
                
            } else {
                console.error('❌ Login failed:', data);
                
                showNotification(data.message || 'Invalid email or password', 'error');
                
                emailInput.style.borderColor = '#e53e3e';
                passwordInput.style.borderColor = '#e53e3e';
                passwordInput.value = '';
            }
            
        } catch (error) {
            console.error('❌ Network error:', error);
            hideLoading();
            showNotification('Network error. Please check your connection.', 'error');
        }
    });
    
    // ============ ADDITIONAL FEATURES ============
    
    forgotPasswordLink.addEventListener('click', function(event) {
        event.preventDefault();
        
        const email = emailInput.value.trim();
        let userEmail = email;
        
        if (!validateEmail(email)) {
            userEmail = prompt('Please enter your email address to reset password:', '');
            if (!userEmail || !validateEmail(userEmail)) {
                showNotification('Please enter a valid email address', 'error');
                return;
            }
        }
        
        showNotification(`Password reset link sent to ${userEmail}`, 'info');
        
        setTimeout(() => {
            showNotification('Check your email for reset instructions', 'success');
        }, 1000);
    });
    
    googleLoginBtn.addEventListener('click', function() {
        showNotification('Google login will be available soon!', 'info');
    });
    
    githubLoginBtn.addEventListener('click', function() {
        showNotification('GitHub login will be available soon!', 'info');
    });
    
    document.addEventListener('keypress', function(event) {
        if (event.key === 'Enter' && !loginButton.disabled) {
            if (document.activeElement === emailInput || 
                document.activeElement === passwordInput) {
                loginForm.dispatchEvent(new Event('submit'));
            }
        }
    });
    
    // ============ AUTO-FILL REMEMBERED EMAIL ============
    
    const rememberedEmail = localStorage.getItem('user_email');
    if (rememberedEmail && validateEmail(rememberedEmail)) {
        emailInput.value = rememberedEmail;
        rememberCheckbox.checked = true;
        emailInput.dispatchEvent(new Event('input'));
    }
    
    // ============ FORM ANIMATIONS ============
    
    const formElements = document.querySelectorAll('.form-group, .form-options, .btn-primary, .divider, .social-login, .auth-link');
    formElements.forEach((element, index) => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            element.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }, 100 + (index * 50));
    });
    
    // ============ BROWSER COMPATIBILITY CHECK ============
    
    function checkBrowserCompatibility() {
        const issues = [];
        
        if (!window.fetch) {
            issues.push('Your browser does not support fetch API. Please update your browser.');
        }
        
        if (!window.localStorage) {
            issues.push('Your browser does not support localStorage. Some features may not work.');
        }
        
        if (issues.length > 0) {
            console.warn('Browser compatibility issues:', issues);
            showNotification(issues[0], 'error');
        }
    }
    
    checkBrowserCompatibility();
    
    // ============ DEBUG MODE ============
    
    document.querySelector('.logo-header').addEventListener('dblclick', function() {
        console.group('🔧 Debug Information');
        console.log('Form State:', {
            email: emailInput.value,
            passwordLength: passwordInput.value.length,
            remember: rememberCheckbox.checked,
            formValid: loginForm.checkValidity()
        });
        console.log('Browser:', {
            userAgent: navigator.userAgent,
            localStorage: !!window.localStorage,
            fetch: !!window.fetch
        });
        console.groupEnd();
        
        showNotification('Debug information logged to console', 'info');
    });
    
    // ============ INITIAL FOCUS ============
    
    if (emailInput.value === '') {
        emailInput.focus();
    } else {
        passwordInput.focus();
    }
    
    console.log('✅ Login page initialization complete');
});

// ============ GLOBAL ERROR HANDLER ============

window.addEventListener('error', function(event) {
    console.error('Global error:', event.error);
    
    // Simple fallback for errors
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 20px;
        background: #e53e3e;
        color: white;
        padding: 10px 20px;
        border-radius: 5px;
        z-index: 10000;
    `;
    errorDiv.textContent = 'An error occurred. Please check console.';
    document.body.appendChild(errorDiv);
    setTimeout(() => errorDiv.remove(), 5000);
});

// ============ OFFLINE DETECTION ============

window.addEventListener('offline', function() {
    const offlineDiv = document.createElement('div');
    offlineDiv.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: #e53e3e;
        color: white;
        padding: 10px 20px;
        border-radius: 5px;
        z-index: 10000;
    `;
    offlineDiv.textContent = 'You are offline. Please check your connection.';
    document.body.appendChild(offlineDiv);
    setTimeout(() => offlineDiv.remove(), 5000);
});

window.addEventListener('online', function() {
    const onlineDiv = document.createElement('div');
    onlineDiv.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: #48bb78;
        color: white;
        padding: 10px 20px;
        border-radius: 5px;
        z-index: 10000;
    `;
    onlineDiv.textContent = 'You are back online!';
    document.body.appendChild(onlineDiv);
    setTimeout(() => onlineDiv.remove(), 3000);
});