// Make openShareModal globally available
window.openShareModal = function (url, title, image) {
    console.log('Share button clicked (inline)', { url, title });
    const modalEl = document.getElementById('shareModal');

    // 1. Populate URL and Title in the modal
    if (modalEl) {
        document.getElementById('shareModalTitle').textContent = 'Share "' + title + '"';
        document.getElementById('shareInput').value = url;

        // Setup Native Share Button (Hybrid)
        const btnNative = document.getElementById('btnNativeShare');
        if (btnNative) {
            if (navigator.share) {
                btnNative.classList.remove('d-none');
                btnNative.onclick = async () => {
                    try {
                        await navigator.share({ title, text: 'Check out this recipe!', url });
                    } catch (err) { console.log('Share cancelled', err); }
                };
            } else {
                btnNative.classList.add('d-none');
            }
        }

        // Update Social Buttons
        document.getElementById('btnShareFb').onclick = () => window.openSocialPopup(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`);
        document.getElementById('btnShareTw').onclick = () => window.openSocialPopup(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`);
        document.getElementById('btnSharePin').onclick = () => window.openSocialPopup(`https://pinterest.com/pin/create/button/?url=${encodeURIComponent(url)}&media=${encodeURIComponent(image || '')}&description=${encodeURIComponent(title)}`);
        document.getElementById('btnShareEmail').onclick = () => window.openSocialPopup(`mailto:?subject=${encodeURIComponent(title)}&body=Check out this recipe: ${encodeURIComponent(url)}`);
    }

    // 2. Show Modal
    if (modalEl && typeof bootstrap !== 'undefined') {
        const shareModal = new bootstrap.Modal(modalEl);
        shareModal.show();
    } else {
        console.error('Bootstrap or Modal missing');
        alert('Share feature unavailable. Copy URL: ' + url);
    }
};

document.addEventListener('DOMContentLoaded', function () {
    const copyLinkBtn = document.getElementById('copyLinkBtn');
    const shareInput = document.getElementById('shareInput');

    // Copy Link Handler
    if (copyLinkBtn && shareInput) {
        copyLinkBtn.addEventListener('click', () => {
            shareInput.select();
            shareInput.setSelectionRange(0, 99999); // For mobile

            try {
                navigator.clipboard.writeText(shareInput.value).then(() => {
                    // Visual feedback
                    const originalIcon = copyLinkBtn.innerHTML;
                    copyLinkBtn.innerHTML = '<i class="bi bi-check2"></i> Copied!';
                    copyLinkBtn.classList.remove('btn-outline-secondary');
                    copyLinkBtn.classList.add('btn-success');

                    setTimeout(() => {
                        copyLinkBtn.innerHTML = originalIcon;
                        copyLinkBtn.classList.remove('btn-success');
                        copyLinkBtn.classList.add('btn-outline-secondary');
                    }, 2000);
                });
            } catch (err) {
                console.error('Failed to copy', err);
            }
        });
    }
});

// Helper for popup windows (Facebook/Twitter)
window.openSocialPopup = function (url) {
    const width = 600;
    const height = 400;
    const left = (window.innerWidth - width) / 2;
    const top = (window.innerHeight - height) / 2;

    window.open(
        url,
        'shareWindow',
        `toolbar=no,location=no,status=no,menubar=no,scrollbars=yes,resizable=yes,width=${width},height=${height},top=${top},left=${left}`
    );
    return false;
};
