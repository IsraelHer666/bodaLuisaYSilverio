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
    const EVENT_DATE = new Date('August 15, 2026 13:30:00').getTime();
    const WHATSAPP_NUMBER = '527731272034'; // Pepe & Mari contact number (Mexico format)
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

        const nameInput = document.getElementById('rsvp-name').value.trim();
        const attendanceVal = document.querySelector('input[name="attendance"]:checked').value;
        const messageVal = document.getElementById('rsvp-message').value.trim();

        let messageText = '';

        if (attendanceVal === 'si') {
            messageText = `¡Hola Pepe y Mari! 🌟 Confirmo con mucha alegría mi asistencia a su gran celebración este 15 de agosto.\n\n*Nombre:* ${nameInput}\n*Asistencia:* Sí, asistiré`;
        } else {
            messageText = `¡Hola Pepe y Mari! Les escribo para felicitarlos por sus cumpleaños. Lamentablemente no podré acompañarlos físicamente en esta ocasión, pero les mando un fuerte abrazo y mis mejores deseos.\n\n*Nombre:* ${nameInput}\n*Asistencia:* No podré asistir`;
        }

        if (messageVal) {
            messageText += `\n\n*Mensaje:* "${messageVal}"`;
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

});
