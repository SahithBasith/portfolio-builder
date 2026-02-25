// ============================================
// REGISTRATION PAGE JAVASCRIPT - FINAL FIXED VERSION
// Portfolio Builder Pro - Module 1
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ Registration page loaded successfully');
    
    // ============ DOM ELEMENTS ============
    const registerForm = document.getElementById('registerForm');
    
    // FIXED: Match HTML IDs exactly
    const fullNameInput = document.getElementById('fullname');      // Changed from 'fullName' to 'fullname'
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const phoneInput = document.getElementById('phone');
    const termsCheckbox = document.getElementById('terms');
    const newsletterCheckbox = document.getElementById('newsletter');
    const togglePasswordBtn = document.getElementById('togglePassword');
    const toggleConfirmPasswordBtn = document.getElementById('toggleConfirmPassword');
    const registerButton = document.getElementById('registerButton');
    const loadingOverlay = document.getElementById('loadingOverlay');
    
    // Password strength elements - FIXED: Match HTML IDs
    const strengthBar = document.getElementById('strengthBar');     // Changed from 'strengthFill'
    // strengthText element doesn't exist in HTML, so we'll create it or remove references
    
    // Error message elements - FIXED: Match HTML IDs
    const nameError = document.getElementById('fullnameError');     // Changed from 'nameError'
    const emailError = document.getElementById('emailError');
    const passwordError = document.getElementById('passwordError');
    const confirmPasswordError = document.getElementById('confirmPasswordError');
    const phoneError = document.getElementById('phoneError');
    const termsError = document.getElementById('termsError');
    
    // Check if elements exist before using them
    if (!registerForm || !fullNameInput || !emailInput || !passwordInput) {
        console.error('❌ Required form elements not found');
        return;
    }
    
    // ============ VALIDATION FUNCTIONS ============
    
    function validateName(name) {
        if (!name) return false;
        return name.trim().length >= 2 && /^[a-zA-Z\s]+$/.test(name.trim());
    }
    
    function validateEmail(email) {
        if (!email) return false;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email.trim());
    }
    
    function checkPasswordStrength(password) {
        if (!password) {
            return { score: 0, strength: 'None', color: '#e2e8f0', width: '0%' };
        }
        
        let score = 0;
        
        if (password.length >= 8) score += 1;
        if (password.length >= 12) score += 1;
        if (/[A-Z]/.test(password)) score += 1;
        if (/[a-z]/.test(password)) score += 1;
        if (/[0-9]/.test(password)) score += 1;
        if (/[^A-Za-z0-9]/.test(password)) score += 1;
        
        let strength, color, width;
        
        if (score <= 2) {
            strength = 'Weak';
            color = '#e53e3e';
            width = '33%';
        } else if (score <= 4) {
            strength = 'Medium';
            color = '#ed8936';
            width = '66%';
        } else {
            strength = 'Strong';
            color = '#48bb78';
            width = '100%';
        }
        
        return { score, strength, color, width };
    }
    
    function validatePhone(phone) {
        if (!phone || !phone.trim()) return true;
        const phoneRegex = /^[\+]?[0-9\-\s\(\)]{7,20}$/;
        return phoneRegex.test(phone.trim());
    }
    
    function showError(errorElement, message) {
        if (!errorElement) return;
        errorElement.textContent = message;
        errorElement.style.opacity = '1';
    }
    
    function clearError(errorElement) {
        if (!errorElement) return;
        errorElement.textContent = '';
        errorElement.style.opacity = '0';
    }
    
    function markValid(input) {
        if (!input) return;
        input.style.borderColor = '#48bb78';
        input.style.backgroundColor = '#f0fff4';
    }
    
    function resetField(input) {
        if (!input) return;
        input.style.borderColor = '#e2e8f0';
        input.style.backgroundColor = '#f8fafc';
    }
    
    function markInvalid(input) {
        if (!input) return;
        input.style.borderColor = '#e53e3e';
        input.style.backgroundColor = '#fff5f5';
    }
    
    // ============ REAL-TIME VALIDATION ============
    
    if (fullNameInput) {
        fullNameInput.addEventListener('input', function() {
            const name = this.value.trim();
            
            if (name === '') {
                clearError(nameError);
                resetField(this);
                return;
            }
            
            if (!validateName(name)) {
                showError(nameError, 'Please enter a valid name (letters and spaces only)');
                markInvalid(this);
            } else {
                clearError(nameError);
                markValid(this);
            }
        });
    }
    
    if (emailInput) {
        emailInput.addEventListener('input', function() {
            const email = this.value.trim();
            
            if (email === '') {
                clearError(emailError);
                resetField(this);
                return;
            }
            
            if (!validateEmail(email)) {
                showError(emailError, 'Please enter a valid email address');
                markInvalid(this);
            } else {
                clearError(emailError);
                markValid(this);
            }
        });
    }
    
    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            const password = this.value;
            
            if (password === '') {
                clearError(passwordError);
                resetField(this);
                if (strengthBar) {
                    strengthBar.style.width = '0%';
                    strengthBar.style.backgroundColor = '#e2e8f0';
                }
                return;
            }
            
            const strength = checkPasswordStrength(password);
            
            if (strengthBar) {
                strengthBar.style.width = strength.width;
                strengthBar.style.backgroundColor = strength.color;
            }
            
            if (password.length < 8) {
                showError(passwordError, 'Password must be at least 8 characters');
                markInvalid(this);
            } else {
                clearError(passwordError);
                markValid(this);
            }
        });
    }
    
    if (confirmPasswordInput && passwordInput) {
        confirmPasswordInput.addEventListener('input', function() {
            const password = passwordInput.value;
            const confirmPassword = this.value;
            
            if (confirmPassword === '') {
                clearError(confirmPasswordError);
                resetField(this);
                return;
            }
            
            if (password !== confirmPassword) {
                showError(confirmPasswordError, 'Passwords do not match');
                markInvalid(this);
            } else {
                clearError(confirmPasswordError);
                markValid(this);
            }
        });
    }
    
    if (phoneInput) {
        phoneInput.addEventListener('input', function() {
            const phone = this.value.trim();
            
            if (phone === '') {
                clearError(phoneError);
                resetField(this);
                return;
            }
            
            if (!validatePhone(phone)) {
                showError(phoneError, 'Please enter a valid phone number');
                markInvalid(this);
            } else {
                clearError(phoneError);
                markValid(this);
            }
        });
    }
    
    if (termsCheckbox) {
        termsCheckbox.addEventListener('change', function() {
            if (!this.checked) {
                showError(termsError, 'You must agree to the terms and conditions');
            } else {
                clearError(termsError);
            }
        });
    }
    
    // ============ PASSWORD VISIBILITY TOGGLE ============
    
    if (togglePasswordBtn && passwordInput) {
        togglePasswordBtn.addEventListener('click', function() {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            
            const icon = this.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-eye');
                icon.classList.toggle('fa-eye-slash');
            }
        });
    }
    
    if (toggleConfirmPasswordBtn && confirmPasswordInput) {
        toggleConfirmPasswordBtn.addEventListener('click', function() {
            const type = confirmPasswordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            confirmPasswordInput.setAttribute('type', type);
            
            const icon = this.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-eye');
                icon.classList.toggle('fa-eye-slash');
            }
        });
    }
    
    // ============ LOADING STATE MANAGEMENT ============
    
    function showLoading() {
        if (loadingOverlay) loadingOverlay.style.display = 'flex';
        if (registerButton) {
            registerButton.disabled = true;
            registerButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating Account...';
        }
    }
    
    function hideLoading() {
        if (loadingOverlay) loadingOverlay.style.display = 'none';
        if (registerButton) {
            registerButton.disabled = false;
            registerButton.innerHTML = '<i class="fas fa-user-plus"></i> Create Account';
        }
    }
    
    // ============ FORM SUBMISSION ============
    
    if (registerForm) {
        registerForm.addEventListener('submit', async function(event) {
            event.preventDefault();
            
            const formData = {
                fullName: fullNameInput ? fullNameInput.value.trim() : '',
                email: emailInput ? emailInput.value.trim() : '',
                password: passwordInput ? passwordInput.value : '',
                confirmPassword: confirmPasswordInput ? confirmPasswordInput.value : '',
                phone: phoneInput ? phoneInput.value.trim() : '',
                terms: termsCheckbox ? termsCheckbox.checked : false,
                newsletter: newsletterCheckbox ? newsletterCheckbox.checked : false
            };
            
            // Validate all fields
            let isValid = true;
            
            if (!validateName(formData.fullName)) {
                showError(nameError, 'Please enter a valid name (minimum 2 characters)');
                if (fullNameInput) markInvalid(fullNameInput);
                isValid = false;
            }
            
            if (!validateEmail(formData.email)) {
                showError(emailError, 'Please enter a valid email address');
                if (emailInput) markInvalid(emailInput);
                isValid = false;
            }
            
            if (formData.password.length < 8) {
                showError(passwordError, 'Password must be at least 8 characters');
                if (passwordInput) markInvalid(passwordInput);
                isValid = false;
            }
            
            if (formData.password !== formData.confirmPassword) {
                showError(confirmPasswordError, 'Passwords do not match');
                if (confirmPasswordInput) markInvalid(confirmPasswordInput);
                isValid = false;
            }
            
            if (formData.phone && !validatePhone(formData.phone)) {
                showError(phoneError, 'Please enter a valid phone number');
                if (phoneInput) markInvalid(phoneInput);
                isValid = false;
            }
            
            if (!formData.terms) {
                showError(termsError, 'You must agree to the terms and conditions');
                isValid = false;
            }
            
            if (!isValid) {
                registerForm.style.transform = 'translateX(10px)';
                setTimeout(() => {
                    registerForm.style.transform = 'translateX(-10px)';
                    setTimeout(() => {
                        registerForm.style.transform = 'translateX(0)';
                    }, 100);
                }, 100);
                return;
            }
            
            showLoading();
            
            try {
                console.log('Attempting registration with:', { 
                    email: formData.email,
                    name: formData.fullName 
                });
                
                const response = await fetch('/api/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        fullName: formData.fullName,
                        email: formData.email,
                        password: formData.password,
                        phone: formData.phone || null,
                        newsletter: formData.newsletter
                    })
                });
                
                const data = await response.json();
                hideLoading();
                
                if (response.ok && data.success) {
                    console.log('✅ Registration successful:', data);
                    showNotification('Account created successfully! Redirecting to login...', 'success');
                    
                    registerForm.reset();
                    if (strengthBar) {
                        strengthBar.style.width = '0%';
                        strengthBar.style.backgroundColor = '#e2e8f0';
                    }
                    
                    setTimeout(() => {
                        window.location.href = '/login.html?registered=true';
                    }, 2000);
                    
                } else {
                    console.error('❌ Registration failed:', data);
                    showNotification(data.message || 'Registration failed. Please try again.', 'error');
                }
                
            } catch (error) {
                console.error('❌ Network error:', error);
                hideLoading();
                showNotification('Network error. Please check your connection.', 'error');
            }
        });
    }
    
    // ============ NOTIFICATION SYSTEM ============
    
    function showNotification(message, type = 'info') {
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) existingNotification.remove();
        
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
        
        notification.innerHTML = `<i class="fas fa-${icon}"></i><span>${message}</span>`;
        notification.style.cssText = `
            position: fixed;
            top: 30px;
            right: 30px;
            background: ${bgColor};
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.2);
            display: flex;
            align-items: center;
            gap: 12px;
            z-index: 10000;
            animation: slideIn 0.3s ease-out;
            max-width: 350px;
            font-weight: 500;
        `;
        
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 5000);
        
        if (!document.getElementById('notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `@keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }`;
            document.head.appendChild(style);
        }
    }
    
    // ============ ADDITIONAL FEATURES ============
    
    const googleBtn = document.getElementById('googleRegister');
    if (googleBtn) {
        googleBtn.addEventListener('click', () => showNotification('Google registration coming soon!', 'info'));
    }
    
    const githubBtn = document.getElementById('githubRegister');
    if (githubBtn) {
        githubBtn.addEventListener('click', () => showNotification('GitHub registration coming soon!', 'info'));
    }
    
    if (fullNameInput) fullNameInput.focus();
    
    console.log('✅ Registration page initialization complete');
});