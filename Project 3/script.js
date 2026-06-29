// ================================================================
// PROJECT 3: INTERACTIVE WEB ELEMENTS
// Engineering the Client-Side Nervous System
// ================================================================

// ================================================================
// 1. DARK MODE TOGGLE (State Management + DOM Manipulation)
// ================================================================

(function initTheme() {
    const themeToggle = document.querySelector('.js-theme-toggle');
    const body = document.body;
    const icon = themeToggle?.querySelector('.theme-toggle__icon');

    // Check localStorage for saved theme
    let isDark = localStorage.getItem('theme') === 'dark';

    function applyTheme() {
        if (isDark) {
            body.style.backgroundColor = '#0a0a14';
            body.style.color = '#e0e0e0';
            icon.textContent = '☀️';
        } else {
            body.style.backgroundColor = '';
            body.style.color = '';
            icon.textContent = '🌙';
        }
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            isDark = !isDark;
            applyTheme();
        });
    }

    // Apply saved theme on load
    applyTheme();
})();


// ================================================================
// 2. HERO CTA BUTTON (Event Listener + DOM Update)
// ================================================================

(function initHeroCTA() {
    const ctaBtn = document.querySelector('.js-hero-cta');
    const feedback = document.querySelector('.js-feedback');
    const feedbackText = document.querySelector('.js-feedback-text');

    if (ctaBtn && feedback && feedbackText) {
        ctaBtn.addEventListener('click', function() {
            const messages = [
                '✨ You clicked the button! The DOM responded.',
                '🚀 JavaScript is listening to your every move.',
                '🎯 Event listeners are the sensory receptors of the web.',
                '💡 This is the OUTPUT phase of the IPO loop.',
                '🔥 You\'re engineering the client-side nervous system!'
            ];
            const randomIndex = Math.floor(Math.random() * messages.length);
            feedbackText.textContent = messages[randomIndex];
            feedback.classList.remove('is-hidden');

            // Auto-hide after 4 seconds
            clearTimeout(feedback._timeout);
            feedback._timeout = setTimeout(function() {
                feedback.classList.add('is-hidden');
            }, 4000);
        });
    }
})();


// ================================================================
// 3. COUNTER (let + DOM Manipulation)
// ================================================================

(function initCounter() {
    const display = document.querySelector('.js-counter-display');
    const incrementBtn = document.querySelector('.js-counter-increment');
    const decrementBtn = document.querySelector('.js-counter-decrement');
    const resetBtn = document.querySelector('.js-counter-reset');

    let count = 0; // Mutable state using 'let'

    function updateDisplay() {
        if (display) {
            display.textContent = count;
            // Visual feedback
            display.style.transform = 'scale(1.1)';
            setTimeout(() => {
                display.style.transform = 'scale(1)';
            }, 150);
        }
    }

    if (incrementBtn) {
        incrementBtn.addEventListener('click', function() {
            count++;
            updateDisplay();
        });
    }

    if (decrementBtn) {
        decrementBtn.addEventListener('click', function() {
            count--;
            updateDisplay();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', function() {
            count = 0;
            updateDisplay();
        });
    }
})();


// ================================================================
// 4. TOGGLE (classList.toggle() + CSS Transitions)
// ================================================================

(function initToggle() {
    const toggleBtn = document.querySelector('.js-toggle-button');
    const light = document.querySelector('.js-toggle-light');
    const label = document.querySelector('.js-toggle-label');

    if (toggleBtn && light && label) {
        toggleBtn.addEventListener('click', function() {
            // classList.toggle() - the professional standard
            const isOn = light.classList.toggle('is-on');
            label.classList.toggle('is-on');
            label.textContent = isOn ? 'ON' : 'OFF';
            toggleBtn.textContent = isOn ? 'Turn Off' : 'Turn On';
        });
    }
})();


// ================================================================
// 5. DYNAMIC LIST (createElement + appendChild)
// ================================================================

(function initList() {
    const input = document.querySelector('.js-list-input');
    const addBtn = document.querySelector('.js-list-add');
    const list = document.querySelector('.js-list-items');
    const clearBtn = document.querySelector('.js-list-clear');

    if (addBtn && input && list) {
        // Add item on button click
        addBtn.addEventListener('click', function() {
            addItem();
        });

        // Add item on Enter key
        input.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                addItem();
            }
        });

        function addItem() {
            const text = input.value.trim();
            if (text === '') {
                input.focus();
                input.style.borderColor = '#e94560';
                setTimeout(() => {
                    input.style.borderColor = '';
                }, 1000);
                return;
            }

            // Create new list item using DOM methods (no innerHTML)
            const li = document.createElement('li');
            li.className = 'list__item';
            li.textContent = text;

            // Add delete button to each item
            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = '×';
            deleteBtn.style.cssText = `
                margin-left: 0.75rem;
                background: transparent;
                border: none;
                color: #a0a0b8;
                cursor: pointer;
                font-size: 1.125rem;
                padding: 0 0.25rem;
                min-height: 32px;
                min-width: 32px;
            `;
            deleteBtn.addEventListener('click', function() {
                li.remove();
            });

            li.appendChild(deleteBtn);

            // Remove placeholder if present
            const placeholder = list.querySelector('.list__item:first-child');
            if (placeholder && placeholder.textContent.includes('Click "Add"')) {
                placeholder.remove();
            }

            list.appendChild(li);
            input.value = '';
            input.focus();

            // Scroll to new item
            li.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

        // Clear all items
        if (clearBtn) {
            clearBtn.addEventListener('click', function() {
                list.innerHTML = '';
                // Add placeholder back
                const placeholder = document.createElement('li');
                placeholder.className = 'list__item';
                placeholder.textContent = 'List cleared. Add new items below.';
                list.appendChild(placeholder);
            });
        }
    }
})();


// ================================================================
// 6. THEME PREVIEW (localStorage + State Persistence)
// ================================================================

(function initThemePreview() {
    const colorBtns = document.querySelectorAll('.js-theme-color');
    const sample = document.querySelector('.js-theme-sample');
    const statusValue = document.querySelector('.js-theme-status-value');

    // Load saved theme
    const savedTheme = localStorage.getItem('user-theme');
    if (savedTheme && sample && statusValue) {
        sample.style.backgroundColor = savedTheme;
        document.documentElement.style.setProperty('--theme-color', savedTheme);
        statusValue.textContent = savedTheme;
        // Highlight active color
        colorBtns.forEach(btn => {
            btn.classList.toggle('is-active', btn.dataset.color === savedTheme);
        });
    }

    colorBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const color = this.dataset.color;

            // Update UI
            if (sample) sample.style.backgroundColor = color;
            if (statusValue) statusValue.textContent = color;

            // Update CSS custom property
            document.documentElement.style.setProperty('--theme-color', color);

            // Save to localStorage
            localStorage.setItem('user-theme', color);

            // Update active state
            colorBtns.forEach(b => b.classList.remove('is-active'));
            this.classList.add('is-active');

            // Visual feedback
            if (sample) {
                sample.style.transform = 'scale(1.05)';
                setTimeout(() => {
                    sample.style.transform = 'scale(1)';
                }, 200);
            }
        });
    });
})();


// ================================================================
// 7. IPO LOOP SHOWCASE (Event Flow Visualization)
// ================================================================

(function initIPO() {
    const triggerBtn = document.querySelector('.js-ipo-trigger');
    const resetBtn = document.querySelector('.js-ipo-reset');
    const counter = document.querySelector('.js-ipo-counter');
    const log = document.querySelector('.js-ipo-log');
    const inputEl = document.querySelector('.js-flow-input');
    const processEl = document.querySelector('.js-flow-process');
    const outputEl = document.querySelector('.js-flow-output');

    let ipoCount = 0;

    function updateIPOFlow(stage, message) {
        // INPUT stage
        if (inputEl && stage === 'input') {
            inputEl.textContent = `⬅️ ${message}`;
            inputEl.style.borderColor = '#4a9eff';
            setTimeout(() => { inputEl.style.borderColor = ''; }, 500);
        }

        // PROCESS stage
        if (processEl && stage === 'process') {
            processEl.textContent = `⏳ ${message}`;
            processEl.style.borderColor = '#fbbf24';
            setTimeout(() => { processEl.style.borderColor = ''; }, 500);
        }

        // OUTPUT stage
        if (outputEl && stage === 'output') {
            outputEl.textContent = `📦 ${message}`;
            outputEl.style.borderColor = '#34d399';
            setTimeout(() => { outputEl.style.borderColor = ''; }, 500);
        }
    }

    if (triggerBtn && counter && log) {
        triggerBtn.addEventListener('click', function() {
            // === INPUT ===
            ipoCount++;
            updateIPOFlow('input', 'User clicked the trigger button');

            // === PROCESS ===
            updateIPOFlow('process', `Processing count: ${ipoCount}`);

            // === OUTPUT ===
            counter.textContent = ipoCount;
            counter.style.transform = 'scale(1.3)';
            setTimeout(() => {
                counter.style.transform = 'scale(1)';
            }, 200);

            const messages = [
                'IPO loop complete!',
                'State updated successfully!',
                'DOM mutated with new value.',
                'Event → Logic → Render cycle finished.',
                'The nervous system fired!'
            ];
            const randomMsg = messages[Math.floor(Math.random() * messages.length)];
            updateIPOFlow('output', randomMsg);

            log.textContent = `✅ Cycle ${ipoCount}: ${randomMsg}`;
            log.style.color = '#34d399';
        });
    }

    if (resetBtn && counter && log) {
        resetBtn.addEventListener('click', function() {
            ipoCount = 0;
            counter.textContent = '0';
            log.textContent = '🔄 Reset. System ready.';
            log.style.color = '';
            updateIPOFlow('input', '⬅️ Ready for input');
            updateIPOFlow('process', '⏳ Waiting...');
            updateIPOFlow('output', '📦 Ready');
        });
    }
})();


// ================================================================
// 8. KEYBOARD SHORTCUTS (Keyboard Inputs)
// ================================================================

(function initKeyboard() {
    document.addEventListener('keydown', function(e) {
        // Ctrl+Shift+D: Toggle dark mode
        if (e.ctrlKey && e.shiftKey && e.key === 'D') {
            e.preventDefault();
            const toggle = document.querySelector('.js-theme-toggle');
            if (toggle) toggle.click();
        }

        // Escape: Close any open feedback
        if (e.key === 'Escape') {
            const feedback = document.querySelector('.js-feedback');
            if (feedback && !feedback.classList.contains('is-hidden')) {
                feedback.classList.add('is-hidden');
            }
        }
    });
})();


// ================================================================
// 9. CONSOLE WELCOME (Developer Experience)
// ================================================================

console.log('%c🧠 DecodeLabs | Project 3: Interactive Web Elements', 
    'font-size: 1.5rem; font-weight: bold; color: #e94560;');
console.log('%cEngineering the client-side nervous system.', 
    'font-size: 1rem; color: #a0a0b8;');
console.log('%c📋 Available interactions:', 'font-weight: bold;');
console.log('  🔢 Counter (let + DOM manipulation)');
console.log('  💡 Toggle (classList.toggle)');
console.log('  📋 Dynamic List (createElement + appendChild)');
console.log('  🎨 Theme Preview (localStorage)');
console.log('  ⚡ IPO Loop Showcase');
console.log('  ⌨️  Keyboard shortcuts: Ctrl+Shift+D for dark mode');