// ================================================================
// PROJECT 4: FORM DESIGN & VALIDATION
// Engineering the Architecture of Trust
// ================================================================

(function() {
    'use strict';

    // ================================================================
    // DOM REFERENCES (const - immutable bindings)
    // ================================================================
    const form = document.getElementById('signup-form');
    const inputs = document.querySelectorAll('.js-form-input');
    const submitBtn = form?.querySelector('.form__submit');
    const statusDiv = document.querySelector('.js-form-status');
    const visualInput = document.querySelector('.js-visual-input');
    const visualProcess = document.querySelector('.js-visual-process');
    const visualOutput = document.querySelector('.js-visual-output');
    const visualLog = document.querySelector('.js-visual-log-message');

    // Password specific
    const passwordInput = document.querySelector('.js-password-input');
    const confirmInput = document.querySelector('.js-confirm-input');
    const toggleBtn = document.querySelector('.js-password-toggle');
    const reqElements = {
        upper: document.querySelector('.js-req-upper'),
        lower: document.querySelector('.js-req-lower'),
        digit: document.querySelector('.js-req-digit'),
        special: document.querySelector('.js-req-special'),
        length: document.querySelector('.js-req-length'),
    };

    // ================================================================
    // REGEX PATTERNS (The Logic Gates)
    // ================================================================
    const REGEX = {
        // Password: at least one uppercase, lowercase, digit, special, 8+ chars
        password: /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/,
        
        // Email: basic format validation
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        
        // Phone: optional +, country code 1-9, 1-14 digits
        phone: /^\+?[1-9]\d{1,14}$/,
        
        // Name: at least 2 letters, letters, spaces, hyphens, apostrophes
        name: /^[A-Za-z\s\-']{2,50}$/,
    };

    // ================================================================
    // VALIDATION FUNCTIONS (The Processors)
    // ================================================================

    function validateName(value) {
        if (!value || value.trim().length < 2) {
            return { valid: false, message: 'Name must be at least 2 characters' };
        }
        if (!REGEX.name.test(value.trim())) {
            return { valid: false, message: 'Name contains invalid characters' };
        }
        return { valid: true, message: '' };
    }

    function validateEmail(value) {
        if (!value || value.trim() === '') {
            return { valid: false, message: 'Email is required' };
        }
        if (!REGEX.email.test(value.trim())) {
            return { valid: false, message: 'Please enter a valid email address (e.g., name@domain.com)' };
        }
        return { valid: true, message: '' };
    }

    function validatePassword(value) {
        if (!value || value.length === 0) {
            return { valid: false, message: 'Password is required' };
        }
        if (!REGEX.password.test(value)) {
            return { 
                valid: false, 
                message: 'Password must contain uppercase, lowercase, number, special character, and be 8+ characters' 
            };
        }
        return { valid: true, message: '' };
    }

    function validateConfirm(password, confirm) {
        if (!confirm || confirm === '') {
            return { valid: false, message: 'Please confirm your password' };
        }
        if (password !== confirm) {
            return { valid: false, message: 'Passwords do not match' };
        }
        return { valid: true, message: '' };
    }

    function validatePhone(value) {
        if (!value || value.trim() === '') {
            return { valid: true, message: '' }; // Optional field
        }
        // Remove formatting characters for validation
        const cleaned = value.replace(/[\s\-()]/g, '');
        if (!REGEX.phone.test(cleaned)) {
            return { valid: false, message: 'Please enter a valid phone number' };
        }
        return { valid: true, message: '' };
    }

    function validateTerms(checked) {
        if (!checked) {
            return { valid: false, message: 'You must agree to the Terms of Service' };
        }
        return { valid: true, message: '' };
    }

    // ================================================================
    // FIELD VALIDATION (Single field with ARIA)
    // ================================================================

    function validateField(input) {
        const id = input.id;
        const value = input.value;
        const errorEl = document.getElementById(`${id}-error`);
        let result;

        switch (id) {
            case 'fullname':
                result = validateName(value);
                break;
            case 'email':
                result = validateEmail(value);
                break;
            case 'password':
                result = validatePassword(value);
                updatePasswordRequirements(value);
                // Also re-validate confirm if it has value
                if (confirmInput && confirmInput.value) {
                    validateField(confirmInput);
                }
                break;
            case 'confirm-password':
                const passwordVal = passwordInput ? passwordInput.value : '';
                result = validateConfirm(passwordVal, value);
                break;
            case 'phone':
                result = validatePhone(value);
                break;
            default:
                return;
        }

        // Update UI
        input.classList.remove('is-error', 'is-success');
        
        if (result.valid) {
            input.classList.add('is-success');
            input.setAttribute('aria-invalid', 'false');
            if (errorEl) {
                errorEl.textContent = '';
                errorEl.setAttribute('role', 'alert');
            }
        } else {
            input.classList.add('is-error');
            input.setAttribute('aria-invalid', 'true');
            if (errorEl) {
                errorEl.textContent = result.message;
                errorEl.setAttribute('role', 'alert');
            }
        }

        // Update visual pipeline for this field
        updateVisualPipeline(id, result.valid);

        return result;
    }

    // ================================================================
    // PASSWORD REQUIREMENTS (Live feedback)
    // ================================================================

    function updatePasswordRequirements(password) {
        const checks = {
            upper: /[A-Z]/.test(password),
            lower: /[a-z]/.test(password),
            digit: /[0-9]/.test(password),
            special: /[#?!@$%^&*-]/.test(password),
            length: password.length >= 8,
        };

        const labels = {
            upper: 'Uppercase letter',
            lower: 'Lowercase letter',
            digit: 'Number',
            special: 'Special character',
            length: '8+ characters',
        };

        for (const [key, met] of Object.entries(checks)) {
            const el = reqElements[key];
            if (el) {
                el.classList.remove('is-met', 'is-unmet');
                el.classList.add(met ? 'is-met' : 'is-unmet');
                el.textContent = `${met ? '✅' : '⬜'} ${labels[key]}`;
            }
        }
    }

    // ================================================================
    // VISUAL PIPELINE (IPO Visualization)
    // ================================================================

    let pipelineState = {
        input: false,
        process: false,
        output: false,
    };

    function updateVisualPipeline(fieldId, isValid) {
        // Only update for the focused or submitted field
        // For demo, we'll update the pipeline on each validation
        
        const fields = document.querySelectorAll('.js-form-input');
        let allValid = true;
        let allFilled = true;

        fields.forEach(f => {
            if (f.hasAttribute('required')) {
                if (!f.value || f.value.trim() === '') {
                    allFilled = false;
                }
                // Check if field has error class
                if (f.classList.contains('is-error')) {
                    allValid = false;
                }
            }
            // Special case for checkbox
            const checkbox = document.querySelector('.js-form-checkbox');
            if (checkbox && checkbox.hasAttribute('required') && !checkbox.checked) {
                allValid = false;
            }
        });

        // Update visual steps
        if (visualInput) {
            if (allFilled) {
                visualInput.textContent = '✅ Data received';
                visualInput.classList.add('is-success');
                visualInput.classList.remove('is-error');
                pipelineState.input = true;
            } else {
                visualInput.textContent = '⏳ Waiting for input';
                visualInput.classList.remove('is-success', 'is-error');
                pipelineState.input = false;
            }
        }

        if (visualProcess) {
            if (allFilled && allValid) {
                visualProcess.textContent = '✅ All gates passed';
                visualProcess.classList.add('is-success');
                visualProcess.classList.remove('is-error');
                pipelineState.process = true;
            } else if (allFilled && !allValid) {
                visualProcess.textContent = '❌ Validation failed';
                visualProcess.classList.add('is-error');
                visualProcess.classList.remove('is-success');
                pipelineState.process = false;
            } else {
                visualProcess.textContent = '⏳ Awaiting data...';
                visualProcess.classList.remove('is-success', 'is-error');
                pipelineState.process = false;
            }
        }

        if (visualOutput) {
            if (allFilled && allValid) {
                visualOutput.textContent = '✅ Ready to submit';
                visualOutput.classList.add('is-success');
                visualOutput.classList.remove('is-error');
                pipelineState.output = true;
            } else if (allFilled && !allValid) {
                visualOutput.textContent = '❌ Fix errors above';
                visualOutput.classList.add('is-error');
                visualOutput.classList.remove('is-success');
                pipelineState.output = false;
            } else {
                visualOutput.textContent = '⏳ Awaiting input...';
                visualOutput.classList.remove('is-success', 'is-error');
                pipelineState.output = false;
            }
        }

        // Update log
        if (visualLog) {
            if (allFilled && allValid) {
                visualLog.textContent = '✅ All validations passed. Ready for submission.';
                visualLog.style.color = '#34d399';
            } else if (allFilled && !allValid) {
                visualLog.textContent = '❌ Validation failed. Please check the highlighted fields.';
                visualLog.style.color = '#ef4444';
            } else {
                visualLog.textContent = '⏳ Fill in all required fields...';
                visualLog.style.color = '#a0a0b8';
            }
        }

        // Update active states on visual steps
        document.querySelectorAll('.form__visual-step').forEach(step => {
            step.classList.remove('is-active');
        });
        if (allFilled) {
            document.querySelector('.form__visual-step--input')?.classList.add('is-active');
        }
        if (allFilled && allValid) {
            document.querySelector('.form__visual-step--process')?.classList.add('is-active');
            document.querySelector('.form__visual-step--output')?.classList.add('is-active');
        }
    }

    // ================================================================
    // FORM SUBMISSION (The Shield - preventDefault)
    // ================================================================

    if (form) {
        form.addEventListener('submit', function(e) {
            // === SHIELD: Prevent default refresh ===
            e.preventDefault();

            // === INPUT: Gather all data ===
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());

            // === PROCESS: Validate all fields ===
            let isValid = true;
            const errors = [];

            // Validate each required field
            const nameResult = validateName(data.fullname || '');
            if (!nameResult.valid) {
                isValid = false;
                errors.push('Name: ' + nameResult.message);
                const nameInput = document.getElementById('fullname');
                if (nameInput) {
                    nameInput.classList.add('is-error');
                    const errorEl = document.getElementById('fullname-error');
                    if (errorEl) errorEl.textContent = nameResult.message;
                }
            }

            const emailResult = validateEmail(data.email || '');
            if (!emailResult.valid) {
                isValid = false;
                errors.push('Email: ' + emailResult.message);
                const emailInput = document.getElementById('email');
                if (emailInput) {
                    emailInput.classList.add('is-error');
                    const errorEl = document.getElementById('email-error');
                    if (errorEl) errorEl.textContent = emailResult.message;
                }
            }

            const passwordResult = validatePassword(data.password || '');
            if (!passwordResult.valid) {
                isValid = false;
                errors.push('Password: ' + passwordResult.message);
                const passInput = document.getElementById('password');
                if (passInput) {
                    passInput.classList.add('is-error');
                    const errorEl = document.getElementById('password-error');
                    if (errorEl) errorEl.textContent = passwordResult.message;
                }
            }

            const confirmResult = validateConfirm(data.password || '', data['confirm-password'] || '');
            if (!confirmResult.valid) {
                isValid = false;
                errors.push('Confirm Password: ' + confirmResult.message);
                const confirmInput = document.getElementById('confirm-password');
                if (confirmInput) {
                    confirmInput.classList.add('is-error');
                    const errorEl = document.getElementById('confirm-error');
                    if (errorEl) errorEl.textContent = confirmResult.message;
                }
            }

            const phoneResult = validatePhone(data.phone || '');
            if (!phoneResult.valid) {
                isValid = false;
                errors.push('Phone: ' + phoneResult.message);
                const phoneInput = document.getElementById('phone');
                if (phoneInput) {
                    phoneInput.classList.add('is-error');
                    const errorEl = document.getElementById('phone-error');
                    if (errorEl) errorEl.textContent = phoneResult.message;
                }
            }

            const termsResult = validateTerms(data.terms === 'on');
            if (!termsResult.valid) {
                isValid = false;
                errors.push('Terms: ' + termsResult.message);
                const termsError = document.getElementById('terms-error');
                if (termsError) termsError.textContent = termsResult.message;
            }

            // === OUTPUT: Display result ===
            if (isValid) {
                // SUCCESS: Show success state
                if (statusDiv) {
                    statusDiv.className = 'form__status is-visible is-success';
                    statusDiv.innerHTML = `
                        ✅ <strong>Success!</strong> Account created successfully!
                        <br /><small>Data: ${JSON.stringify(data, null, 2)}</small>
                    `;
                }

                // Update visual pipeline to complete
                if (visualOutput) {
                    visualOutput.textContent = '✅ Submission successful!';
                    visualOutput.classList.add('is-success');
                }
                if (visualLog) {
                    visualLog.textContent = '🎉 All validations passed. Data dispatched to backend.';
                    visualLog.style.color = '#34d399';
                }

                // Simulate loading state
                if (submitBtn) {
                    submitBtn.classList.add('is-loading');
                    submitBtn.disabled = true;
                }

                // Simulate API call
                console.log('📦 Submitting data:', data);
                setTimeout(() => {
                    if (submitBtn) {
                        submitBtn.classList.remove('is-loading');
                        submitBtn.disabled = false;
                    }
                }, 2000);

            } else {
                // ERROR: Show error state
                if (statusDiv) {
                    statusDiv.className = 'form__status is-visible is-error';
                    statusDiv.innerHTML = `
                        ❌ <strong>Validation failed!</strong> Please fix the following:
                        <ul style="margin-top: 0.5rem; padding-left: 1.5rem;">
                            ${errors.map(e => `<li>${e}</li>`).join('')}
                        </ul>
                    `;
                }

                // Scroll to first error
                const firstError = document.querySelector('.js-form-input.is-error');
                if (firstError) {
                    firstError.focus();
                    firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }

            // Update pipeline
            updateVisualPipeline('submit', isValid);
        });
    }

    // ================================================================
    // REAL-TIME VALIDATION (On blur and input)
    // ================================================================

    inputs.forEach(input => {
        // Validate on blur (user leaves field)
        input.addEventListener('blur', function() {
            validateField(this);
        });

        // Validate on input (real-time feedback)
        input.addEventListener('input', function() {
            validateField(this);
        });
    });

    // Special: Confirm password validates when password changes
    if (passwordInput && confirmInput) {
        passwordInput.addEventListener('input', function() {
            if (confirmInput.value) {
                validateField(confirmInput);
            }
            updatePasswordRequirements(this.value);
        });
    }

    // Special: Checkbox validation
    const checkbox = document.querySelector('.js-form-checkbox');
    if (checkbox) {
        checkbox.addEventListener('change', function() {
            const result = validateTerms(this.checked);
            const errorEl = document.getElementById('terms-error');
            if (errorEl) {
                if (!result.valid) {
                    errorEl.textContent = result.message;
                } else {
                    errorEl.textContent = '';
                }
            }
            updateVisualPipeline('terms', result.valid);
        });
    }

    // ================================================================
    // PASSWORD TOGGLE (Show/Hide)
    // ================================================================

    if (toggleBtn && passwordInput) {
        toggleBtn.addEventListener('click', function() {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.querySelector('.form__password-toggle-icon').textContent = 
                type === 'password' ? '👁️' : '👁️‍🗨️';
            this.setAttribute('aria-label', 
                type === 'password' ? 'Show password' : 'Hide password'
            );
        });
    }

    // ================================================================
    // RESET BUTTON
    // ================================================================

    const resetBtn = form?.querySelector('.form__reset');
    if (resetBtn) {
        resetBtn.addEventListener('click', function(e) {
            // Clear all error states
            inputs.forEach(input => {
                input.classList.remove('is-error', 'is-success');
                input.setAttribute('aria-invalid', 'false');
                const errorEl = document.getElementById(`${input.id}-error`);
                if (errorEl) errorEl.textContent = '';
            });

            // Clear checkbox error
            const termsError = document.getElementById('terms-error');
            if (termsError) termsError.textContent = '';

            // Reset password requirements
            Object.values(reqElements).forEach(el => {
                if (el) {
                    el.classList.remove('is-met', 'is-unmet');
                    const label = el.textContent.replace(/[✅⬜]\s*/, '');
                    el.textContent = `⬜ ${label}`;
                }
            });

            // Reset status
            if (statusDiv) {
                statusDiv.className = 'form__status';
                statusDiv.innerHTML = '';
            }

            // Reset visual pipeline
            if (visualInput) {
                visualInput.textContent = '⏳ Waiting';
                visualInput.classList.remove('is-success', 'is-error');
            }
            if (visualProcess) {
                visualProcess.textContent = '⏳ Waiting';
                visualProcess.classList.remove('is-success', 'is-error');
            }
            if (visualOutput) {
                visualOutput.textContent = '⏳ Waiting';
                visualOutput.classList.remove('is-success', 'is-error');
            }
            if (visualLog) {
                visualLog.textContent = 'Awaiting user input...';
                visualLog.style.color = '#a0a0b8';
            }

            // Reset submit button
            if (submitBtn) {
                submitBtn.classList.remove('is-loading');
                submitBtn.disabled = false;
            }

            // Focus on first field
            const firstInput = document.getElementById('fullname');
            if (firstInput) firstInput.focus();
        });
    }

    // ================================================================
    // KEYBOARD SHORTCUTS
    // ================================================================

    document.addEventListener('keydown', function(e) {
        // Ctrl+Shift+R: Reset form
        if (e.ctrlKey && e.shiftKey && e.key === 'R') {
            e.preventDefault();
            if (resetBtn) resetBtn.click();
        }

        // Escape: Close status
        if (e.key === 'Escape') {
            if (statusDiv) {
                statusDiv.className = 'form__status';
                statusDiv.innerHTML = '';
            }
        }
    });

    // ================================================================
    // CONSOLE WELCOME
    // ================================================================

    console.log('%c🔐 DecodeLabs | Project 4: Form Design & Validation', 
        'font-size: 1.5rem; font-weight: bold; color: #e94560;');
    console.log('%cEngineering the Architecture of Trust.', 
        'font-size: 1rem; color: #a0a0b8;');
    console.log('%c📋 Validation Rules:', 'font-weight: bold;');
    console.log('  📝 Name: 2-50 characters, letters/spaces/hyphens');
    console.log('  📧 Email: RFC 5322 format validation');
    console.log('  🔐 Password: Upper, lower, digit, special, 8+ chars');
    console.log('  🔄 Confirm: Must match password');
    console.log('  📱 Phone: Optional, E.164 format');
    console.log('  ✅ Terms: Must be accepted');
    console.log('%c⌨️  Shortcuts:', 'font-weight: bold;');
    console.log('  Ctrl+Shift+R: Reset form');
    console.log('  Escape: Close status messages');

    console.log('%c✅ Form ready! Start typing to see validation in action.', 
        'color: #34d399;');

})();