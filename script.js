(function() {
    'use strict';

    // --------------------- Configuration ---------------------
    const WHATSAPP_NUMBER = '+96560904010';
    const STORAGE_KEY_LANG = 'mahrat-lang';
    const STORAGE_KEY_MODAL_LANG = 'reg-form-lang';

    // --------------------- DOM References ---------------------
    const htmlEl = document.documentElement;
    const mainContainer = document.body; // or any parent of main translatable elements

    // Main language buttons
    const langArBtn = document.getElementById('langAr');
    const langEnBtn = document.getElementById('langEn');

    // Modal elements
    const modalOverlay = document.getElementById('registrationModal');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    const regForm = document.getElementById('registrationFormEl');
    const selectedPlanNameEl = document.getElementById('selectedPlanName');
    const selectedPlanPriceEl = document.getElementById('selectedPlanPrice');
    const langArSm = document.getElementById('langArSm');
    const langEnSm = document.getElementById('langEnSm');

    // All translatable elements (main page)
    const mainTranslatable = document.querySelectorAll('[data-ar][data-en]');
    // Modal translatable elements (text)
    const modalTranslatable = modalOverlay.querySelectorAll('[data-ar][data-en]');
    // Modal placeholders
    const modalPlaceholders = modalOverlay.querySelectorAll('[data-ar-placeholder][data-en-placeholder]');
    // Modal grade options
    const modalGradeOptions = document.querySelectorAll('#regGrade option[data-ar][data-en]');

    // --------------------- State ---------------------
    let currentMainLang = 'ar';
    let currentModalLang = 'ar';
    let selectedPlan = {
        id: 'regular',
        nameAr: 'الدورة العادية (١٥ ساعة)',
        nameEn: 'Regular Course (15 hours)',
        price: '160'
    };

    // --------------------- Helper Functions ---------------------
    function setElementContent(el, lang) {
        const text = el.getAttribute('data-' + lang);
        if (text !== null && text !== undefined) {
            // If it's a button with an icon, preserve the icon
            if (el.tagName === 'BUTTON' && el.querySelector('i')) {
                const icon = el.querySelector('i');
                el.innerHTML = icon.outerHTML + ' ' + text;
            } else {
                el.textContent = text;
            }
        }
    }

    function setPlaceholder(el, lang) {
        const ph = el.getAttribute('data-' + lang + '-placeholder');
        if (ph !== null && ph !== undefined) {
            el.setAttribute('placeholder', ph);
        }
    }

    function setOptionText(option, lang) {
        const text = option.getAttribute('data-' + lang);
        if (text !== null && text !== undefined) {
            option.textContent = text;
        }
    }

    function setLanguageForContainer(container, lang, options = {}) {
        // options: { translatable, placeholders, gradeOptions, buttons, dir, langAttr }
        const {
            translatable = [],
            placeholders = [],
            gradeOptions = [],
            buttons = {},
            dir = 'ltr',
            langAttr = 'en'
        } = options;

        // Update content
        translatable.forEach(el => setElementContent(el, lang));
        placeholders.forEach(el => setPlaceholder(el, lang));
        gradeOptions.forEach(el => setOptionText(el, lang));

        // Update direction and lang attribute if container is html
        if (container === htmlEl) {
            container.setAttribute('dir', dir);
            container.setAttribute('lang', langAttr);
        }

        // Update active button classes
        if (buttons.ar) buttons.ar.classList.toggle('active', lang === 'ar');
        if (buttons.en) buttons.en.classList.toggle('active', lang === 'en');
    }

    // --------------------- Main Language Switcher ---------------------
    function setMainLanguage(lang) {
        if (lang === currentMainLang) return;
        currentMainLang = lang;

        const dir = lang === 'ar' ? 'rtl' : 'ltr';
        const langAttr = lang;

        setLanguageForContainer(htmlEl, lang, {
            translatable: mainTranslatable,
            buttons: { ar: langArBtn, en: langEnBtn },
            dir: dir,
            langAttr: langAttr
        });

        // If modal is open, also update modal language to match
        if (modalOverlay.classList.contains('active')) {
            setModalLanguage(lang);
        }

        try { localStorage.setItem(STORAGE_KEY_LANG, lang); } catch (e) {}
    }

    // --------------------- Modal Language Switcher ---------------------
    function setModalLanguage(lang) {
        if (lang === currentModalLang) return;
        currentModalLang = lang;

        setLanguageForContainer(modalOverlay, lang, {
            translatable: modalTranslatable,
            placeholders: modalPlaceholders,
            gradeOptions: modalGradeOptions,
            buttons: { ar: langArSm, en: langEnSm }
        });

        // Update selected plan name (within modal)
        if (selectedPlanNameEl) {
            const name = lang === 'ar' ? selectedPlan.nameAr : selectedPlan.nameEn;
            selectedPlanNameEl.textContent = name;
        }

        // Update language dropdown
        const langSelect = document.getElementById('regLang');
        if (langSelect) langSelect.value = lang;

        try { localStorage.setItem(STORAGE_KEY_MODAL_LANG, lang); } catch (e) {}
    }

    // --------------------- Modal Open / Close ---------------------
    function openRegistrationModal(planId, price) {
        // Set plan details
        let nameAr = '';
        let nameEn = '';
        if (planId === 'regular') {
            nameAr = 'الدورة العادية (١٥ ساعة)';
            nameEn = 'Regular Course (15 hours)';
        } else if (planId === 'premium') {
            nameAr = 'الدورة مع تأسيس ومتابعة (٢٠ ساعة)';
            nameEn = 'Course with Foundation & Follow-up (20 hours)';
        } else {
            nameAr = 'الدورة';
            nameEn = 'Course';
        }
        selectedPlan = { id: planId, nameAr, nameEn, price };

        // Sync modal language with main before showing
        setModalLanguage(currentMainLang);

        if (selectedPlanNameEl) {
            selectedPlanNameEl.textContent = currentModalLang === 'ar' ? nameAr : nameEn;
        }
        if (selectedPlanPriceEl) {
            selectedPlanPriceEl.textContent = price + ' د.ك';
        }

        modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeRegistrationModal() {
        modalOverlay.classList.remove('active');
        document.body.style.overflow = '';
        regForm.reset();
    }

    // --------------------- Event Listeners ---------------------
    // Main language buttons
    langArBtn.addEventListener('click', () => setMainLanguage('ar'));
    langEnBtn.addEventListener('click', () => setMainLanguage('en'));

    // Modal language buttons
    langArSm.addEventListener('click', () => setModalLanguage('ar'));
    langEnSm.addEventListener('click', () => setModalLanguage('en'));

    // Modal close
    modalCloseBtn.addEventListener('click', closeRegistrationModal);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeRegistrationModal();
    });

    // "Select" buttons (plan selection)
    document.querySelectorAll('.btn-select').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const plan = this.getAttribute('data-plan');
            const price = this.getAttribute('data-price');
            if (plan && price) {
                openRegistrationModal(plan, price);
            } else {
                // Fallback: WhatsApp inquiry
                const msg = currentMainLang === 'ar' ?
                    'مرحباً، أرغب في الاستفسار عن الدورات التدريبية.' :
                    'Hello, I would like to inquire about the training courses.';
                window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
            }
        });
    });

    // Floating WhatsApp button
    const whatsappFloat = document.getElementById('whatsappFloat');
    if (whatsappFloat) {
        whatsappFloat.addEventListener('click', function(e) {
            e.preventDefault();
            const msg = currentMainLang === 'ar' ?
                'مرحباً، أرغب في الاستفسار عن الدورات التدريبية.' :
                'Hello, I would like to inquire about the training courses.';
            window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
        });
    }

    // Registration form submission
    regForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const fullName = document.getElementById('regFullName').value.trim();
        const civilId = document.getElementById('regCivilId').value.trim();
        const parentPhone = document.getElementById('regParentPhone').value.trim();
        const school = document.getElementById('regSchool').value.trim();
        const gradeSelect = document.getElementById('regGrade');
        const grade = gradeSelect.options[gradeSelect.selectedIndex]?.text || '';
        const langSelect = document.getElementById('regLang');
        const preferredLang = langSelect.options[langSelect.selectedIndex]?.text || '';

        if (!fullName || !civilId || !parentPhone || !grade) {
            const msg = currentModalLang === 'ar' ?
                '! يرجى ملء جميع الحقول المطلوبة (*)' :
                '! Please fill in all required fields (*)';
            alert(msg);
            return;
        }

        const planName = currentModalLang === 'ar' ? selectedPlan.nameAr : selectedPlan.nameEn;
        let message = '';
        if (currentModalLang === 'ar') {
            message =
                `*طلب تسجيل جديد*%0A` +
                `─────────────────%0A` +
                `1. *الاسم الثلاثي:* ${fullName}%0A` +
                `2. *الرقم المدني:* ${civilId}%0A` +
                `3. *هاتف الأهل:* ${parentPhone}%0A` +
                `4. *المدرسة:* ${school || 'غير مذكور'}%0A` +
                `5. *الصف:* ${grade}%0A` +
                `6. *اللغة المفضلة:* ${preferredLang || 'غير مذكور'}%0A` +
                `─────────────────%0A` +
                ` *الدورة المختارة:* ${planName}%0A` +
                ` *السعر:* ${selectedPlan.price} د.ك%0A`;
        } else {
            message =
                `*New Registration Request*%0A` +
                `─────────────────%0A` +
                `1. *Full Name:* ${fullName}%0A` +
                `2. *Civil ID:* ${civilId}%0A` +
                `3. *Parent's Phone:* ${parentPhone}%0A` +
                `4. *School:* ${school || 'Not specified'}%0A` +
                `5. *Grade:* ${grade}%0A` +
                `6. *Preferred Language:* ${preferredLang || 'Not specified'}%0A` +
                `─────────────────%0A` +
                ` *Selected Course:* ${planName}%0A` +
                ` *Price:* ${selectedPlan.price} KWD%0A`;
        }

        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, '_blank');
        setTimeout(closeRegistrationModal, 500);
    });

    // --------------------- Initialization ---------------------
    // Restore saved main language
    try {
        const saved = localStorage.getItem(STORAGE_KEY_LANG);
        if (saved === 'en' || saved === 'ar') {
            setMainLanguage(saved);
        } else {
            setMainLanguage('ar');
        }
    } catch (e) {
        setMainLanguage('ar');
    }

    // Restore saved modal language (only if it exists, but we'll let setModalLanguage be called when modal opens)
    try {
        const savedModal = localStorage.getItem(STORAGE_KEY_MODAL_LANG);
        if (savedModal === 'en' || savedModal === 'ar') {
            // We don't set modal language yet, because modal isn't open.
            // Store it and apply when modal opens.
            currentModalLang = savedModal; // but we also need to set it if modal opens
            // Actually we can set it now, but modal content may not be visible.
            // Better to just store and apply on open.
            // We'll keep the value in a variable and apply when modal opens.
            currentModalLang = savedModal;
        } else {
            currentModalLang = 'ar';
        }
    } catch (e) {
        currentModalLang = 'ar';
    }

    // Ensure modal language is applied if modal is already open (unlikely)
    if (modalOverlay.classList.contains('active')) {
        setModalLanguage(currentModalLang);
    }

    // Expose functions globally if needed (optional)
    window.openRegistrationModal = openRegistrationModal;
    window.closeRegistrationModal = closeRegistrationModal;

    console.log('Mahrat.Learning website loaded successfully.');
    console.log('WhatsApp number: +965 6090 4010');
})();