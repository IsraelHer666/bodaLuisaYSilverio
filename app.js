document.addEventListener('DOMContentLoaded', () => {

    // Core DOM Elements
    const body = document.body;
    const bgMusic = document.getElementById('bg-music');
    const envelopeOverlay = document.getElementById('envelope-overlay');
    const openBtn = document.getElementById('open-btn');
    const invitationContainer = document.getElementById('invitation-container');
    const musicToggle = document.getElementById('music-toggle');
    const rsvpForm = document.getElementById('rsvp-form');
    const attendanceRadios = document.getElementsByName('attendance');

    // Config Variables
    const EVENT_DATE = new Date('2027-01-02T15:00:00-06:00').getTime();
    const WHATSAPP_NUMBER = '525551680794'; // Luisa & Silverio contact number (Mexico format)
    const MUSIC_START_OFFSET = 4; // Seconds to skip at the start of the music (skip initial noise)

    // Lock scroll initially
    body.classList.add('locked');

    /* -------------------------------------------------------------
       1. ENVELOPE OPENING FUNCTIONALITY
       ------------------------------------------------------------- */
    openBtn.addEventListener('click', () => {
        // Play music (must happen on direct user click/interaction)
        startMusic();

        // Load map iframe dynamically to improve initial loading speed
        const eventMap = document.getElementById('event-map');
        if (eventMap && eventMap.getAttribute('data-src')) {
            eventMap.src = eventMap.getAttribute('data-src');
        }

        // Trigger opening animation
        envelopeOverlay.classList.add('opened');
        invitationContainer.classList.remove('locked');
        body.classList.remove('locked');

        // Start countdown immediately
        initializeCountdown();

        // Trigger scroll animation check for visible content on load
        setTimeout(checkScrollReveals, 300);

        // Remove overlay from DOM after animation completes to avoid overlap issues
        setTimeout(() => {
            envelopeOverlay.style.display = 'none';
        }, 1300);
    });

    /* -------------------------------------------------------------
       2. MUSIC / AUDIO PLAYER CONTROLS
       ------------------------------------------------------------- */
    // Helper to start music
    function startMusic() {
        // Skip unpleasant start only if playing from the very beginning
        if (bgMusic.currentTime === 0 || bgMusic.currentTime < MUSIC_START_OFFSET) {
            bgMusic.currentTime = MUSIC_START_OFFSET;
        }
        bgMusic.play().then(() => {
            musicToggle.classList.add('playing');
        }).catch(err => {
            console.log("Audio play failed or blocked: ", err);
        });
    }

    // Toggle Music Play State
    musicToggle.addEventListener('click', () => {
        if (bgMusic.paused) {
            if (bgMusic.currentTime === 0 || bgMusic.currentTime < MUSIC_START_OFFSET) {
                bgMusic.currentTime = MUSIC_START_OFFSET;
            }
            bgMusic.play();
            musicToggle.classList.add('playing');
        } else {
            bgMusic.pause();
            musicToggle.classList.remove('playing');
        }
    });

    // Custom loop: when audio ends, loop back to the clean start time
    bgMusic.addEventListener('ended', () => {
        bgMusic.currentTime = MUSIC_START_OFFSET;
        bgMusic.play().catch(err => {
            console.log("Audio loop play failed: ", err);
        });
    });

    /* -------------------------------------------------------------
       3. COUNTDOWN TIMER LOGIC
       ------------------------------------------------------------- */
    let countdownInterval;

    function initializeCountdown() {
        updateCountdown(); // Run once immediately
        countdownInterval = setInterval(updateCountdown, 1000);
    }

    function updateCountdown() {
        const now = new Date().getTime();
        const distance = EVENT_DATE - now;

        const daysVal = document.getElementById('days');
        const hoursVal = document.getElementById('hours');
        const minutesVal = document.getElementById('minutes');
        const secondsVal = document.getElementById('seconds');

        // If countdown reaches zero, stop it
        if (distance < 0) {
            clearInterval(countdownInterval);
            document.getElementById('countdown-timer').innerHTML = "<div class='countdown-finished'>¡Es hoy! Bienvenidos</div>";
            return;
        }

        // Time calculations
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        // Render with leading zero
        daysVal.textContent = days.toString().padStart(2, '0');
        hoursVal.textContent = hours.toString().padStart(2, '0');
        minutesVal.textContent = minutes.toString().padStart(2, '0');
        secondsVal.textContent = seconds.toString().padStart(2, '0');
    }

    /* -------------------------------------------------------------
       4. RSVP DETAILS & FORM SUBMIT HANDLER
       ------------------------------------------------------------- */


    // Form submit details formatting
    rsvpForm.addEventListener('submit', (e) => {
        e.preventDefault();


        const attendanceVal = document.querySelector('input[name="attendance"]:checked').value;
        const messageVal = document.getElementById('rsvp-message').value.trim();
        const messageVal2 = document.getElementById('rsvp-message2').value.trim();

        let messageText = '';

        if (attendanceVal === 'si') {
            messageText = `¡Hola Luisa y Silverio! 🌟 Confirmo con mucha alegría mi asistencia a su gran celebración este 2 de enero.\n\n*Asistencia:* Sí, asistiré`;
            77
        } else {
            messageText = `¡Hola Luisa y Silverio! Les escribo para felicitarlos por sus cumpleaños. Lamentablemente no podré acompañarlos físicamente en esta ocasión, pero les mando un fuerte abrazo y mis mejores deseos.\n\n*Nombre:* ${nameInput}\n*Asistencia:* No podré asistir`;
        }

        if (messageVal) {
            messageText += `\n\n*Nombres:* "${messageVal}"`;
        }
        if (messageVal2) {
            messageText += `\n\n*Asistiran:* "${messageVal2}"`;
        }

        // WhatsApp Link formulation
        const encodedText = encodeURIComponent(messageText);
        const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedText}`;

        // Open in new window/tab
        window.open(whatsappUrl, '_blank');
    });

    /* -------------------------------------------------------------
       5. INTERSECTION OBSERVER FOR SCROLL REVEALS
       ------------------------------------------------------------- */
    const animatedElements = document.querySelectorAll('.animate-on-scroll');

    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.12
    };

    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Trigger only once
            }
        });
    }, observerOptions);

    function checkScrollReveals() {
        animatedElements.forEach(element => {
            scrollObserver.observe(element);
        });
    }

    /* -------------------------------------------------------------
       6. PHOTO GALLERY LIGHTBOX (NATIVE <dialog>)
       ------------------------------------------------------------- */
    const galleryItems = Array.from(document.querySelectorAll('#photo-gallery .gallery-item'));
    const lightbox = document.getElementById('gallery-lightbox');
    const lightboxImage = document.getElementById('lightbox-image');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxCounter = document.getElementById('lightbox-counter');
    const lightboxCloseBtn = document.getElementById('lightbox-close');
    const lightboxPrevBtn = document.getElementById('lightbox-prev');
    const lightboxNextBtn = document.getElementById('lightbox-next');
    const lightboxStage = document.getElementById('lightbox-stage');

    if (lightbox && galleryItems.length > 0 && lightboxImage && lightboxCaption && lightboxCounter) {
        const photos = galleryItems.map((item) => {
            const img = item.querySelector('img');
            return {
                src: img ? img.getAttribute('src') : '',
                alt: img ? img.alt : ''
            };
        });

        let currentPhotoIndex = 0;

        function showPhoto(index) {
            currentPhotoIndex = (index + photos.length) % photos.length;
            const photo = photos[currentPhotoIndex];
            lightboxImage.src = photo.src;
            lightboxImage.alt = photo.alt;
            lightboxCaption.textContent = photo.alt;
            lightboxCounter.textContent = `${currentPhotoIndex + 1} / ${photos.length}`;
        }

        galleryItems.forEach((item, index) => {
            item.addEventListener('click', () => {
                showPhoto(index);
                lightbox.showModal();
            });
        });

        if (lightboxCloseBtn) {
            lightboxCloseBtn.addEventListener('click', () => lightbox.close());
        }

        if (lightboxPrevBtn) {
            lightboxPrevBtn.addEventListener('click', () => showPhoto(currentPhotoIndex - 1));
        }

        if (lightboxNextBtn) {
            lightboxNextBtn.addEventListener('click', () => showPhoto(currentPhotoIndex + 1));
        }

        // Arrow-key navigation while modal dialog is open (Esc is handled natively)
        lightbox.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                showPhoto(currentPhotoIndex - 1);
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                showPhoto(currentPhotoIndex + 1);
            }
        });

        // Basic horizontal swipe support for mobile users
        if (lightboxStage) {
            let swipeStartX = null;
            let swipeStartY = null;

            lightboxStage.addEventListener('pointerdown', (e) => {
                if (e.target.closest('button')) return;
                swipeStartX = e.clientX;
                swipeStartY = e.clientY;
            });

            lightboxStage.addEventListener('pointerup', (e) => {
                if (swipeStartX === null || swipeStartY === null) return;
                const deltaX = e.clientX - swipeStartX;
                const deltaY = e.clientY - swipeStartY;
                swipeStartX = null;
                swipeStartY = null;

                if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
                    showPhoto(deltaX < 0 ? currentPhotoIndex + 1 : currentPhotoIndex - 1);
                }
            });

            lightboxStage.addEventListener('pointercancel', () => {
                swipeStartX = null;
                swipeStartY = null;
            });
        }

        // Light-dismiss fallback for browsers without <dialog closedby="any"> (e.g., Safari)
        if (!('closedBy' in HTMLDialogElement.prototype)) {
            const isOutsideDialog = (e) => {
                const rect = lightbox.getBoundingClientRect();
                return e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom;
            };
            let pressedOutside = false;
            lightbox.addEventListener('pointerdown', (e) => {
                pressedOutside = isOutsideDialog(e);
            });
            lightbox.addEventListener('pointerup', (e) => {
                if (pressedOutside && isOutsideDialog(e)) {
                    lightbox.close();
                }
                pressedOutside = false;
            });
        }
    }

});
