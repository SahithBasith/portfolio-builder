// ============================================
// REGISTRATION PAGE JAVASCRIPT
// Portfolio Builder Pro - Module 1
// ============================================

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ Registration page loaded successfully');
    
    // ============ DOM ELEMENTS ============
    const registerForm = document.getElementById('registerForm');
    const fullNameInput = document.getElementById('fullName');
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
    
    // Password strength elements
    const strengthFill = document.getElementById('strengthFill');
    const strengthText = document.getElementById('strengthText');
    
    // Error message elements
    const nameError = document.getElementById('nameError');
    const emailError = document.getElementById('emailError');
    const passwordError = document.getElementById('passwordError');
    const confirmPasswordError = document.getElementById('confirmPasswordError');
    const phoneError = document.getElementById('phoneError');
    const termsError = document.getElementById('termsError');
    
    // ============ VALIDATION FUNCTIONS ============
    
    /**
     * Validate full name (minimum 2 characters, allows spaces)
     * @param {string} name - Name to validate
     * @returns {boolean} - True if valid
     */
    function validateName(name) {
        return name.trim().length >= 2 && /^[a-zA-Z\s]+$/.test(name);
    }
    
    /**
     * Validate email format
     * @param {string} email - Email to validate
     * @returns {boolean} - True if valid
     */
    function validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    
    /**
     * Check password strength and update visual indicator
     * @param {string} password - Password to check
     * @returns {object} - Strength score and feedback
     */
    function checkPasswordStrength(password) {
        let score = 0;
        let feedback = '';
        
        if (!password) {
            return { score: 0, feedback: 'Enter a password' };
        }
        
        // Length check
        if (password.length >= 8) score += 1;
        if (password.length >= 12) score += 1;
        
        // Character variety checks
        if (/[A-Z]/.test(password)) score += 1; // Uppercase
        if (/[a-z]/.test(password)) score += 1; // Lowercase
        if (/[0-9]/.test(password)) score += 1; // Numbers
        if (/[^A-Za-z0-9]/.test(password)) score += 1; // Special chars
        
        // Determine strength level
        let strength, color, width;
        
        if (score <= 2) {
            strength = 'Weak';
            color = '#e53e3e';
            width = '33%';
            feedback = 'Add uppercase, numbers, or special characters';
        } else if (score <= 4) {
            strength = 'Fair';
            color = '#ed8936';
            width = '66%';
            feedback = 'Good, but could be stronger';
        } else {
            strength = 'Strong';
            color = '#48bb78';
            width = '100%';
            feedback = 'Excellent password!';
        }
        
        return { 
            score, 
            strength, 
            color, 
            width,
            feedback 
        };
    }
    
    /**
     * Validate phone number (optional, but must be valid if provided)
     * @param {string} phone - Phone number to validate
     * @returns {boolean} - True if valid or empty
     */
    function validatePhone(phone) {
        if (!phone.trim()) return true; // Optional field
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
    }
    
    /**
     * Show error message for a field
     * @param {HTMLElement} errorElement - Error message element
     * @param {string} message - Error message
     */
    function showError(errorElement, message) {
        errorElement.textContent = message;
        errorElement.style.opacity = '1';
        errorElement.parentElement.classList.add('error');
    }
    
    /**
     * Clear error message for a field
     * @param {HTMLElement} errorElement - Error message element
     */
    function clearError(errorElement) {
        errorElement.textContent = '';
        errorElement.style.opacity = '0';
        errorElement.parentElement.classList.remove('error');
    }
    
    /**
     * Highlight input field as valid
     * @param {HTMLInputElement} input - Input element
     */
    function markValid(input) {
        input.style.borderColor = '#48bb78';
        input.style.backgroundColor = '#f0fff4';
    }
    
    /**
     * Reset input field styling
     * @param {HTMLInputElement} input - Input element
     */
    function resetField(input) {
        input.style.borderColor = '#e2e8f0';
        input.style.backgroundColor = '#f8fafc';
    }
    
    // ============ REAL-TIME VALIDATION ============
    
    // Full name validation on input
    fullNameInput.addEventListener('input', function() {
        const name = this.value.trim();
        
        if (name === '') {
            clearError(nameError);
            resetField(this);
            return;
        }
        
        if (!validateName(name)) {
            showError(nameError, 'Please enter a valid name (letters and spaces only)');
            this.style.borderColor = '#e53e3e';
            this.style.backgroundColor = '#fff5f5';
        } else {
            clearError(nameError);
            markValid(this);
        }
    });
    
    // Email validation on input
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
    
    // Password validation and strength check
    passwordInput.addEventListener('input', function() {
        const password = this.value;
        
        if (password === '') {
            clearError(passwordError);
            resetField(this);
            strengthFill.style.width = '0%';
            strengthFill.style.backgroundColor = '#e2e8f0';
            strengthText.textContent = 'Password strength';
            strengthText.style.color = '#718096';
            return;
        }
        
        // Check password strength
        const strength = checkPasswordStrength(password);
        
        // Update strength indicator
        strengthFill.style.width = strength.width;
        strengthFill.style.backgroundColor = strength.color;
        strengthText.textContent = `${strength.strength} password`;
        strengthText.style.color = strength.color;
        
        // Validate minimum requirements
        if (password.length < 8) {
            showError(passwordError, 'Password must be at least 8 characters');
            this.style.borderColor = '#e53e3e';
            this.style.backgroundColor = '#fff5f5';
        } else {
            clearError(passwordError);
            markValid(this);
        }
    });
    
    // Confirm password validation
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
            this.style.borderColor = '#e53e3e';
            this.style.backgroundColor = '#fff5f5';
        } else {
            clearError(confirmPasswordError);
            markValid(this);
        }
    });
    
    // Phone validation on input
    phoneInput.addEventListener('input', function() {
        const phone = this.value.trim();
        
        if (phone === '') {
            clearError(phoneError);
            resetField(this);
            return;
        }
        
        if (!validatePhone(phone)) {
            showError(phoneError, 'Please enter a valid phone number');
            this.style.borderColor = '#e53e3e';
            this.style.backgroundColor = '#fff5f5';
        } else {
            clearError(phoneError);
            markValid(this);
        }
    });
    
    // Terms checkbox validation
    termsCheckbox.addEventListener('change', function() {
        if (!this.checked) {
            showError(termsError, 'You must agree to the terms and conditions');
        } else {
            clearError(termsError);
        }
    });
    
    // ============ PASSWORD VISIBILITY TOGGLE ============
    
    togglePasswordBtn.addEventListener('click', function() {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        // Toggle eye icon
        const icon = this.querySelector('i');
        icon.classList.toggle('fa-eye');
        icon.classList.toggle('fa-eye-slash');
        
        // Add visual feedback
        this.style.transform = 'scale(1.1)';
        setTimeout(() => {
            this.style.transform = 'scale(1)';
        }, 150);
    });
    
    toggleConfirmPasswordBtn.addEventListener('click', function() {
        const type = confirmPasswordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        confirmPasswordInput.setAttribute('type', type);
        
        // Toggle eye icon
        const icon = this.querySelector('i');
        icon.classList.toggle('fa-eye');
        icon.classList.toggle('fa-eye-slash');
        
        // Add visual feedback
        this.style.transform = 'scale(1.1)';
        setTimeout(() => {
            this.style.transform = 'scale(1)';
        }, 150);
    });
    
    // ============ LOADING STATE MANAGEMENT ============
    
    /**
     * Show loading overlay
     */
    function showLoading() {
        loadingOverlay.style.display = 'flex';
        registerButton.disabled = true;
        registerButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating Account...';
        registerButton.style.opacity = '0.7';
    }
    
    /**
     * Hide loading overlay
     */
    function hideLoading() {
        loadingOverlay.style.display = 'none';
        registerButton.disabled = false;
        registerButton.innerHTML = '<i class="fas fa-user-plus"></i> Create Account';
        registerButton.style.opacity = '1';
    }
    
    // ============ FORM SUBMISSION ============
    
    registerForm.addEventListener('submit', async function(event) {
        event.preventDefault();
        
        // Get form values
        const formData = {
            fullName: fullNameInput.value.trim(),
            email: emailInput.value.trim(),
            password: passwordInput.value,
            confirmPassword: confirmPasswordInput.value,
            phone: phoneInput.value.trim(),
            terms: termsCheckbox.checked,
            newsletter: newsletterCheckbox.checked
        };
        
        // Validate all fields
        let isValid = true;
        
        if (!validateName(formData.fullName)) {
            showError(nameError, 'Please enter a valid name (minimum 2 characters)');
            fullNameInput.style.borderColor = '#e53e3e';
            isValid = false;
        }
        
        if (!validateEmail(formData.email)) {
            showError(emailError, 'Please enter a valid email address');
            emailInput.style.borderColor = '#e53e3e';
            isValid = false;
        }
        
        if (formData.password.length < 8) {
            showError(passwordError, 'Password must be at least 8 characters');
            passwordInput.style.borderColor = '#e53e3e';
            isValid = false;
        }
        
        if (formData.password !== formData.confirmPassword) {
            showError(confirmPasswordError, 'Passwords do not match');
            confirmPasswordInput.style.borderColor = '#e53e3e';
            isValid = false;
        }
        
        if (!validatePhone(formData.phone)) {
            showError(phoneError, 'Please enter a valid phone number');
            phoneInput.style.borderColor = '#e53e3e';
            isValid = false;
        }
        
        if (!formData.terms) {
            showError(termsError, 'You must agree to the terms and conditions');
            isValid = false;
        }
        
        if (!isValid) {
            // Shake form for visual feedback
            registerForm.style.transform = 'translateX(10px)';
            setTimeout(() => {
                registerForm.style.transform = 'translateX(-10px)';
                setTimeout(() => {
                    registerForm.style.transform = 'translateX(0)';
                }, 100);
            }, 100);
            
            // Scroll to first error
            const firstError = document.querySelector('.error');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }
        
        // Show loading state
        showLoading();
        
        try {
            console.log('Attempting registration with:', { 
                email: formData.email,
                name: formData.fullName 
            });
            
            // Send registration request
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    full_name: formData.fullName,
                    email: formData.email,
                    password: formData.password,
                    phone: formData.phone || null,
                    newsletter: formData.newsletter
                })
            });
            
            const data = await response.json();
            
            // Hide loading
            hideLoading();
            
            if (response.ok && data.success) {
                // Registration successful
                console.log('✅ Registration successful:', data);
                
                // Show success message
                showNotification('Account created successfully! Redirecting to login...', 'success');
                
                // Clear form
                registerForm.reset();
                strengthFill.style.width = '0%';
                strengthText.textContent = 'Password strength';
                
                // Redirect to login after delay
                setTimeout(() => {
                    window.location.href = '/login?registered=true';
                }, 2000);
                
            } else {
                // Registration failed
                console.error('❌ Registration failed:', data);
                
                // Show error message
                const errorMsg = data.message || 'Registration failed. Please try again.';
                showNotification(errorMsg, 'error');
                
                // Highlight problematic fields
                if (data.field) {
                    const fieldMap = {
                        'email': emailInput,
                        'password': passwordInput,
                        'full_name': fullNameInput
                    };
                    
                    if (fieldMap[data.field]) {
                        fieldMap[data.field].style.borderColor = '#e53e3e';
                        fieldMap[data.field].style.backgroundColor = '#fff5f5';
                        fieldMap[data.field].focus();
                    }
                }
            }
            
        } catch (error) {
            // Network or server error
            console.error('❌ Network error:', error);
            hideLoading();
            showNotification('Network error. Please check your connection.', 'error');
        }
    });
    
    // ============ NOTIFICATION SYSTEM ============
    
    /**
     * Show notification message
     * @param {string} message - Message to display
     * @param {string} type - Type of notification (success, error, info)
     */
    function showNotification(message, type = 'info') {
        // Remove existing notification
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
            <button class="close-notification">&times;</button>
        `;
        
        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 30px;
            right: 30px;
            background: ${type === 'success' ? '#48bb78' : type === 'error' ? '#e53e3e' : '#4299e1'};
            color: white;
            padding: 18px 25px;
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            display: flex;
            align-items: center;
            gap: 15px;
            z-index: 10000;
            animation: slideIn 0.3s ease-out;
            max-width: 400px;
            font-weight: 500;
        `;
        
        // Add close button styles
        const closeBtn = notification.querySelector('.close-notification');
        closeBtn.style.cssText = `
            background: none;
            border: none;
            color: white;
            font-size: 24px;
            cursor: pointer;
            margin-left: auto;
            padding: 0;
            width: 30px;
            height: 30px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            transition: background 0.2s;
        `;
        
        closeBtn.addEventListener('mouseover', function() {
            this.style.background = 'rgba(255,255,255,0.2)';
        });
        
        closeBtn.addEventListener('mouseout', function() {
            this.style.background = 'none';
        });
        
        // Close notification on click
        closeBtn.addEventListener('click', function() {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                notification.remove();
            }, 300);
        });
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (document.body.contains(notification)) {
                notification.style.animation = 'slideOut 0.3s ease-in';
                setTimeout(() => {
                    notification.remove();
                }, 300);
            }
        }, 5000);
        
        // Add to body
        document.body.appendChild(notification);
        
        // Add keyframes for animation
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
    
    // ============ ADDITIONAL FEATURES ============
    
    // Social registration handlers
    document.getElementById('googleRegister').addEventListener('click', function() {
        showNotification('Google registration will be available soon!', 'info');
    });
    
    document.getElementById('githubRegister').addEventListener('click', function() {
        showNotification('GitHub registration will be available soon!', 'info');
    });
    
    // Phone input formatting
    phoneInput.addEventListener('blur', function() {
        let phone = this.value.replace(/\D/g, '');
        if (phone.length > 0) {
            // Simple formatting for demo
            if (phone.length <= 10) {
                phone = phone.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
            }
            this.value = phone;
        }
    });
    
    // Auto-focus name field
    fullNameInput.focus();
    
    // ============ FORM ANIMATIONS ============
    
    // Add subtle animation to form elements
    const formElements = document.querySelectorAll('.form-group, .btn-primary, .divider, .social-login, .auth-link');
    formElements.forEach((element, index) => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            element.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }, 100 + (index * 50));
    });
    
    // ============ CHECK IF COMING FROM SUCCESSFUL REGISTRATION ============
    
    // Check URL for registration success parameter
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('registered') === 'true') {
        showNotification('Registration successful! Please login with your new account.', 'success');
    }
    
    console.log('✅ Registration page initialization complete');
});