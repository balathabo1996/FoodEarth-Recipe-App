document.addEventListener('DOMContentLoaded', () => {
    // Parse user data from the script tag
    let currentUser = null;
    const userDataScript = document.getElementById('user-data');
    if (userDataScript && userDataScript.textContent) {
        try {
            currentUser = JSON.parse(userDataScript.textContent);
        } catch (e) {
            console.error('Error parsing user data:', e);
        }
    }

    // --- Navbar & Profile Logic ---
    if (currentUser) {
        // Display username in navbar
        if (currentUser.username) {
            const welcomeLink = document.getElementById('navbarDropdown');
            if (welcomeLink) {
                welcomeLink.textContent = `Welcome, ${currentUser.username}`;
            }
        }

        // Populate profile page inputs ONLY if we are on the profile page
        if (window.location.pathname.includes('/user/profile')) {
            const usernameInput = document.getElementById('username');
            const emailInput = document.getElementById('email');
            if (usernameInput) usernameInput.value = currentUser.username;
            if (emailInput) emailInput.value = currentUser.email;
        }

        // Show admin links
        if (currentUser.role === 'admin') {
            const adminLinks = document.querySelectorAll('.admin-only');
            adminLinks.forEach(link => {
                link.style.display = 'block';
            });
        }
    }

    // --- Flash Messages ---
    const flashAlert = document.querySelector('.alert-dismissible');
    if (flashAlert) {
        setTimeout(() => {
            const bsAlert = new bootstrap.Alert(flashAlert);
            bsAlert.close();
        }, 5000); // Changed to 5000ms (5s) to match comment in original code, though code said 1000
    }

    // --- Password Visibility Toggle ---
    document.querySelectorAll('.toggle-password').forEach(toggle => {
        toggle.addEventListener('click', function () {
            const passwordInput = this.closest('.password-wrapper').querySelector('input');
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);

            this.classList.toggle('bi-eye');
            this.classList.toggle('bi-eye-slash');
        });
    });

    // --- Recipe Filter Buttons ---
    const filterButtons = document.querySelectorAll('.filter-btn');
    const recipeCards = document.querySelectorAll('.recipe-card');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const filter = button.getAttribute('data-filter');

            recipeCards.forEach(card => {
                const shouldShow = filter === 'all' ||
                    (filter === 'veg' && card.classList.contains('is-veg')) ||
                    (filter === 'non-veg' && card.classList.contains('is-non-veg'));
                card.style.display = shouldShow ? 'block' : 'none';
            });
        });
    });

    // --- Recipe Detail Modal ---
    const recipeDetailModal = document.getElementById('recipeDetailModal');
    if (recipeDetailModal) {
        recipeDetailModal.addEventListener('show.bs.modal', async (event) => {
            const button = event.relatedTarget;
            const recipeId = button.getAttribute('data-id');
            const modalBody = document.getElementById('modalRecipeBody');
            const modalTitle = document.getElementById('modalRecipeTitle');

            // Reset content and show spinner
            modalTitle.textContent = 'Loading...';
            modalBody.innerHTML = `<div class="text-center"><div class="spinner-border text-success" role="status"><span class="visually-hidden">Loading...</span></div></div>`;

            try {
                const response = await fetch(`/recipes/view/${recipeId}`, {
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest'
                    }
                });
                if (!response.ok) throw new Error('Recipe not found');

                const recipeHtml = await response.text();

                // Parse HTML response
                const parser = new DOMParser();
                const doc = parser.parseFromString(recipeHtml, 'text/html');

                modalTitle.textContent = doc.querySelector('h2').textContent;
                modalBody.innerHTML = doc.querySelector('.card').outerHTML;

            } catch (error) {
                modalTitle.textContent = 'Error';
                modalBody.innerHTML = `<p class="text-danger">${error.message}</p>`;
            }
        });
    }
});
