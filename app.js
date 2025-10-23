// IBNS Digital Directory Form Handler
class BusinessFormHandler {
    constructor() {
        this.form = document.getElementById('businessForm');
        this.modal = document.getElementById('successModal');
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupValidation();
        this.setupFileHandlers();
    }

    setupEventListeners() {
        // Form submission
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        
        // Form reset
        this.form.addEventListener('reset', (e) => this.handleReset(e));
        
        // Real-time validation
        const inputs = this.form.querySelectorAll('.form-control');
        inputs.forEach(input => {
            input.addEventListener('blur', (e) => this.validateField(e.target));
            input.addEventListener('input', (e) => this.clearError(e.target));
        });

        // Radio button validation
        const radioGroups = this.form.querySelectorAll('input[type="radio"]');
        radioGroups.forEach(radio => {
            radio.addEventListener('change', (e) => this.validateRadioGroup(e.target.name));
        });
    }

    setupValidation() {
        // Custom validation messages
        this.validationMessages = {
            businessName: 'Business name is required',
            ownerName: 'Owner/Contact person name is required',
            designation: 'Designation is required',
            mobileNumber: 'Valid mobile number is required',
            emailId: 'Valid email address is required',
            fullAddress: 'Full address is required',
            city: 'City/Town is required',
            district: 'District/State is required',
            businessCategory: 'Please select a business category',
            shortDescription: 'Short description is required',
            fullDescription: 'Business description is required',
            yearEstablished: 'Year of establishment is required',
            mainProducts: 'Main products/services information is required',
            preferredContact: 'Please select preferred contact method',
            workingHours: 'Working hours are required',
            networkingInterested: 'Please select yes or no'
        };
    }

    setupFileHandlers() {
        const fileInputs = this.form.querySelectorAll('input[type="file"]');
        fileInputs.forEach(input => {
            input.addEventListener('change', (e) => this.handleFileUpload(e));
        });
    }

    handleFileUpload(event) {
        const input = event.target;
        const files = input.files;
        
        if (files.length > 0) {
            let fileInfo = '';
            
            if (input.id === 'productPhotos') {
                if (files.length > 5) {
                    this.showError(input, 'Maximum 5 photos allowed');
                    input.value = '';
                    return;
                }
                fileInfo = `${files.length} file(s) selected`;
            } else {
                fileInfo = files[0].name;
            }
            
            // Create or update file info display
            let fileDisplay = input.parentNode.querySelector('.file-info');
            if (!fileDisplay) {
                fileDisplay = document.createElement('div');
                fileDisplay.className = 'file-info';
                fileDisplay.style.cssText = 'margin-top: 8px; font-size: 12px; color: var(--color-success);';
                input.parentNode.appendChild(fileDisplay);
            }
            fileDisplay.textContent = `✓ ${fileInfo}`;
        }
    }

    validateField(field) {
        const value = field.value.trim();
        const fieldName = field.name;
        let isValid = true;
        let message = '';

        // Clear previous errors
        this.clearError(field);

        // Required field validation
        if (field.hasAttribute('required') && !value) {
            isValid = false;
            message = this.validationMessages[fieldName] || 'This field is required';
        }

        // Specific field validations
        if (value && !isValid !== false) {
            switch (field.type) {
                case 'email':
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!emailRegex.test(value)) {
                        isValid = false;
                        message = 'Please enter a valid email address';
                    }
                    break;

                case 'tel':
                    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
                    if (!phoneRegex.test(value.replace(/[\s\-\(\)]/g, ''))) {
                        isValid = false;
                        message = 'Please enter a valid phone number';
                    }
                    break;

                case 'url':
                    if (value) {
                        try {
                            new URL(value);
                        } catch {
                            isValid = false;
                            message = 'Please enter a valid URL';
                        }
                    }
                    break;

                case 'number':
                    if (fieldName === 'yearEstablished') {
                        const year = parseInt(value);
                        const currentYear = new Date().getFullYear();
                        if (year < 1800 || year > currentYear) {
                            isValid = false;
                            message = `Year must be between 1800 and ${currentYear}`;
                        }
                    }
                    break;
            }
        }

        if (!isValid) {
            this.showError(field, message);
        }

        return isValid;
    }

    validateRadioGroup(groupName) {
        const radios = this.form.querySelectorAll(`input[name="${groupName}"]`);
        const isChecked = Array.from(radios).some(radio => radio.checked);
        
        if (!isChecked) {
            const firstRadio = radios[0];
            this.showError(firstRadio, this.validationMessages[groupName] || 'Please select an option');
            return false;
        } else {
            const firstRadio = radios[0];
            this.clearError(firstRadio);
            return true;
        }
    }

    showError(field, message) {
        field.classList.add('error');
        
        let errorElement = field.parentNode.querySelector('.error-message');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'error-message';
            field.parentNode.appendChild(errorElement);
        }
        
        errorElement.textContent = message;
        errorElement.classList.add('show');
    }

    clearError(field) {
        field.classList.remove('error');
        const errorElement = field.parentNode.querySelector('.error-message');
        if (errorElement) {
            errorElement.classList.remove('show');
        }
    }

    validateForm() {
        let isValid = true;
        
        // Validate all required fields
        const requiredFields = this.form.querySelectorAll('[required]');
        requiredFields.forEach(field => {
            if (!this.validateField(field)) {
                isValid = false;
            }
        });

        // Validate radio groups
        const radioGroups = ['networkingInterested'];
        radioGroups.forEach(groupName => {
            if (!this.validateRadioGroup(groupName)) {
                isValid = false;
            }
        });

        return isValid;
    }

    collectFormData() {
        const formData = new FormData(this.form);
        const data = {};
        
        // Collect all form data
        for (let [key, value] of formData.entries()) {
            if (data[key]) {
                // Handle multiple values (like file uploads)
                if (Array.isArray(data[key])) {
                    data[key].push(value);
                } else {
                    data[key] = [data[key], value];
                }
            } else {
                data[key] = value;
            }
        }

        // Get radio button values
        const radioInputs = this.form.querySelectorAll('input[type="radio"]:checked');
        radioInputs.forEach(radio => {
            data[radio.name] = radio.value;
        });

        return data;
    }

    async handleSubmit(event) {
        event.preventDefault();
        
        // Validate form
        if (!this.validateForm()) {
            this.scrollToFirstError();
            return;
        }

        const submitButton = this.form.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;
        
        try {
            // Show loading state
            submitButton.classList.add('loading');
            submitButton.disabled = true;
            
            // Collect form data
            const formData = this.collectFormData();
            
            // Simulate API call
            await this.simulateSubmission(formData);
            
            // Show success modal
            this.showSuccessModal();
            
            // Reset form
            this.form.reset();
            this.clearAllErrors();
            this.clearFileDisplays();
            
        } catch (error) {
            console.error('Submission error:', error);
            alert('There was an error submitting your form. Please try again.');
        } finally {
            // Restore button state
            submitButton.classList.remove('loading');
            submitButton.disabled = false;
            submitButton.textContent = originalText;
        }
    }

    async simulateSubmission(data) {
        // Simulate API call delay
        return new Promise((resolve) => {
            setTimeout(() => {
                console.log('Business profile submitted:', data);
                resolve();
            }, 2000);
        });
    }

    handleReset(event) {
        // Clear all errors and file displays
        setTimeout(() => {
            this.clearAllErrors();
            this.clearFileDisplays();
        }, 0);
    }

    clearAllErrors() {
        const errorFields = this.form.querySelectorAll('.error');
        errorFields.forEach(field => this.clearError(field));
    }

    clearFileDisplays() {
        const fileDisplays = this.form.querySelectorAll('.file-info');
        fileDisplays.forEach(display => display.remove());
    }

    scrollToFirstError() {
        const firstError = this.form.querySelector('.error');
        if (firstError) {
            firstError.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'center' 
            });
            firstError.focus();
        }
    }

    showSuccessModal() {
        this.modal.classList.remove('hidden');
        // Focus on close button for accessibility
        const closeButton = this.modal.querySelector('.btn');
        if (closeButton) {
            closeButton.focus();
        }
    }

    closeModal() {
        this.modal.classList.add('hidden');
    }
}

// Modal close function (global scope for onclick handler)
function closeModal() {
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.classList.add('hidden');
    }
}

// Initialize form handler when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new BusinessFormHandler();
});

// Close modal on escape key
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        const modal = document.getElementById('successModal');
        if (modal && !modal.classList.contains('hidden')) {
            closeModal();
        }
    }
});

// Close modal on backdrop click
document.addEventListener('click', (event) => {
    const modal = document.getElementById('successModal');
    if (event.target === modal) {
        closeModal();
    }
});

// Form field enhancements
document.addEventListener('DOMContentLoaded', () => {
    // Auto-format phone numbers
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    phoneInputs.forEach(input => {
        input.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 10) {
                value = value.substring(0, 10);
            }
            e.target.value = value;
        });
    });

    // Auto-capitalize business name and owner name
    const nameInputs = document.querySelectorAll('#businessName, #ownerName');
    nameInputs.forEach(input => {
        input.addEventListener('input', (e) => {
            const words = e.target.value.split(' ');
            const capitalizedWords = words.map(word => 
                word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
            );
            e.target.value = capitalizedWords.join(' ');
        });
    });

    // URL validation helper
    const urlInputs = document.querySelectorAll('input[type="url"]');
    urlInputs.forEach(input => {
        input.addEventListener('blur', (e) => {
            let value = e.target.value.trim();
            if (value && !value.startsWith('http://') && !value.startsWith('https://')) {
                e.target.value = 'https://' + value;
            }
        });
    });
});

// Accessibility enhancements
document.addEventListener('DOMContentLoaded', () => {
    // Add ARIA labels to form sections
    const sections = document.querySelectorAll('.form-section');
    sections.forEach((section, index) => {
        const title = section.querySelector('.section-title');
        if (title) {
            const titleId = `section-title-${index}`;
            title.id = titleId;
            section.setAttribute('aria-labelledby', titleId);
        }
    });

    // Enhance file input accessibility
    const fileInputs = document.querySelectorAll('input[type="file"]');
    fileInputs.forEach(input => {
        input.setAttribute('aria-describedby', input.id + '-help');
        
        const helpText = document.createElement('div');
        helpText.id = input.id + '-help';
        helpText.className = 'sr-only';
        helpText.textContent = 'Choose file to upload. Supported formats: JPG, PNG, GIF';
        input.parentNode.appendChild(helpText);
    });
});