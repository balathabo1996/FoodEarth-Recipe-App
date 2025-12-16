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
                        'X-Requested-With': 'XMLHttpRequest',
                        'Accept': 'text/html'
                    }
                });
                if (!response.ok) throw new Error('Recipe not found');

                const recipeHtml = await response.text();

                // Parse HTML response
                const parser = new DOMParser();
                const doc = parser.parseFromString(recipeHtml, 'text/html');

                modalTitle.textContent = doc.querySelector('h2').textContent;
                modalBody.innerHTML = doc.querySelector('.card').outerHTML;

                // Re-initialize star rating logic for dynamic content
                if (typeof initStarRating === 'function') {
                    initStarRating();
                }

            } catch (error) {
                modalTitle.textContent = 'Error';
                modalBody.innerHTML = `<p class="text-danger">${error.message}</p>`;
            }
        });
    }

    // --- Favorites Functionality (AJAX) ---
    // Listens for clicks on any element with class '.btn-favorite'
    // Uses Event Delegation (document.body) to handle dynamically added elements (like in search results)
    document.body.addEventListener('click', async (e) => {
        const btn = e.target.closest('.btn-favorite');
        if (!btn) return;

        e.preventDefault(); // Prevent default form submission or link follow
        const recipeId = btn.getAttribute('data-id');
        const icon = btn.querySelector('i');

        try {
            // 1. Send asynchronous POST request to toggle favorite
            const response = await fetch(`/user/favorites/${recipeId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json' // Tell server we want JSON back
                }
            });

            if (response.ok) {
                // 2. Parse the JSON response
                const data = await response.json();

                // 3. Update UI instantly based on server response
                if (data.isFavorite) {
                    btn.classList.remove('btn-light', 'btn-outline-danger');
                    btn.classList.add('btn-danger');
                    if (icon) {
                        icon.classList.remove('bi-heart');
                        icon.classList.add('bi-heart-fill');
                    }
                } else {
                    btn.classList.remove('btn-danger');
                    btn.classList.add('btn-light');
                    if (icon) {
                        icon.classList.remove('bi-heart-fill');
                        icon.classList.add('bi-heart');
                    }

                    // Special Case: Remove card if on Favorites page
                    if (document.querySelector('.page-favorites') || location.pathname.includes('/favorites')) {
                        const cardCol = btn.closest('.col');
                        if (cardCol) cardCol.remove();
                        // Reload if list is empty to show "Empty State" message
                        if (document.querySelectorAll('.recipe-card').length === 0) location.reload();
                    }
                }
            } else {
                // Handle Errors (e.g., Not Authorized -> Redirect to Login)
                if (response.status === 401 || response.status === 404) {
                    window.location.href = '/login';
                }
            }
        } catch (err) {
            console.error('Error toggling favorite:', err);
        }
    });
    // --- Star Rating Logic ---
    function initStarRating() {
        const container = document.querySelector('.modal.show .star-rating') || document.querySelector('.star-rating');
        if (!container) return;

        const stars = container.querySelectorAll('.star-icon');
        const ratingInput = container.querySelector('input[name="rating"]');
        const ratingText = container.querySelector('#ratingText'); // ID might be duplicated in modal, be careful

        // Scope queries to the container to handle potential duplicates (one on page, one in modal)

        const ratingLabels = {
            1: 'Poor',
            2: 'Fair',
            3: 'Good',
            4: 'Very Good',
            5: 'Excellent'
        };

        if (stars.length > 0) {
            stars.forEach(star => {
                // Clone to remove old listeners
                const newStar = star.cloneNode(true);
                star.parentNode.replaceChild(newStar, star);
            });

            // Re-select after cloning
            const newStars = container.querySelectorAll('.star-icon');

            newStars.forEach(star => {
                star.addEventListener('mouseover', () => {
                    const value = parseInt(star.getAttribute('data-value'));
                    highlightStars(value, newStars);
                });

                star.addEventListener('mouseout', () => {
                    const currentValue = parseInt(ratingInput.value) || 0;
                    highlightStars(currentValue, newStars);
                });

                star.addEventListener('click', () => {
                    const value = parseInt(star.getAttribute('data-value'));
                    ratingInput.value = value;
                    if (ratingText) {
                        ratingText.textContent = ratingLabels[value];
                        ratingText.classList.remove('text-muted');
                        ratingText.classList.add('text-warning');
                    }
                    highlightStars(value, newStars);
                });
            });
        }
    }

    function highlightStars(value, starsNodeList) {
        starsNodeList.forEach(s => {
            const starValue = parseInt(s.getAttribute('data-value'));
            if (starValue <= value) {
                s.classList.remove('bi-star');
                s.classList.add('bi-star-fill');
                s.style.color = '#ffd700';
            } else {
                s.classList.remove('bi-star-fill');
                s.classList.add('bi-star');
                s.style.color = '#ccc';
            }
        });
    }

    // Initialize on page load
    initStarRating();
});
