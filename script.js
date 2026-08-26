/*
===================================================================
  ISKCON BHIWANDI — DIGITAL TEMPLE SCRIPTS (FIRST-PRINCIPLES)
  Slider autoplay, Altar Bell audio synth, Chanting Circle rounds,
  Countdown timer, and active Arati highlighter.
===================================================================
*/

document.addEventListener('DOMContentLoaded', () => {
  
  // --- A. STICKY GLASS HEADER ---
  const navbar = document.getElementById('navbar');
  const handleScroll = () => {
    if (window.scrollY > 30) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Init immediately

  // --- B. MOBILE MENU OVERLAY ---
  const mobileMenu = document.getElementById('mobileMenu');
  const openMenuBtn = document.getElementById('openMenuBtn');
  const closeMenuBtn = document.getElementById('closeMenuBtn');
  const mobLinks = document.querySelectorAll('.mobile-menu-links a, .mobile-menu-actions .btn');

  const toggleMenu = (open) => {
    if (open) {
      mobileMenu.classList.add('open');
      document.body.style.overflow = 'hidden';
    } else {
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    }
  };

  if (openMenuBtn) openMenuBtn.addEventListener('click', () => toggleMenu(true));
  if (closeMenuBtn) closeMenuBtn.addEventListener('click', () => toggleMenu(false));
  mobLinks.forEach(link => {
    link.addEventListener('click', () => toggleMenu(false));
  });

  // --- C. ORIGINAL HERO SLIDER ---
  let curSlide = 0;
  const slides = document.querySelectorAll('.slide');
  const dots = document.querySelectorAll('.hero-dot');
  const totalSlides = slides.length;
  let sliderTimer;

  const showSlide = (n) => {
    if (!slides.length) return;
    slides[curSlide].classList.remove('active');
    dots[curSlide].classList.remove('active');
    
    curSlide = (n + totalSlides) % totalSlides;
    
    slides[curSlide].classList.add('active');
    dots[curSlide].classList.add('active');
  };

  const nextSlide = () => showSlide(curSlide + 1);
  const prevSlide = () => showSlide(curSlide - 1);

  const startSlider = () => {
    clearInterval(sliderTimer);
    sliderTimer = setInterval(nextSlide, 7000); // Shift every 7 seconds
  };

  const prevBtn = document.getElementById('heroPrev');
  const nextBtn = document.getElementById('heroNext');
  if (prevBtn) prevBtn.addEventListener('click', () => { prevSlide(); startSlider(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); startSlider(); });

  dots.forEach((dot, idx) => {
    dot.addEventListener('click', () => {
      showSlide(idx);
      startSlider();
    });
  });

  const heroSec = document.getElementById('home');
  if (heroSec) {
    heroSec.addEventListener('mouseenter', () => clearInterval(sliderTimer));
    heroSec.addEventListener('mouseleave', startSlider);
  }
  startSlider(); // Begin autoplay loop


  // --- D. WEB AUDIO SYNTHESIZERS ---
  let audioCtx = null;
  const initAudio = () => {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  };

  // Temple Bell synthesis chimes (using 6 sine harmonics and exponential decay)
  const playTempleBell = () => {
    initAudio();
    const now = audioCtx.currentTime;
    
    const frequencies = [440, 554.37, 659.25, 880, 1200, 1600];
    const gains = [0.55, 0.38, 0.28, 0.22, 0.12, 0.05];
    
    const masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.4, now);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2); // Decay of 3.2 seconds
    masterGain.connect(audioCtx.destination);
    
    frequencies.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const oscGain = audioCtx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(idx * 4, now); // Add detune for chime depth
      
      oscGain.gain.setValueAtTime(gains[idx], now);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, now + (2.6 - idx * 0.35));
      
      osc.connect(oscGain);
      oscGain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 3.2);
    });
  };

  // Wooden Bead click synthesis (using hollow triangle frequencies)
  const playBeadClick = () => {
    initAudio();
    const now = audioCtx.currentTime;
    
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.045);
    
    gainNode.gain.setValueAtTime(0.3, now);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(440, now);
    filter.Q.setValueAtTime(4, now);
    
    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    osc.start(now);
    osc.stop(now + 0.07);
  };

  // Altar Bell trigger
  const altarBell = document.getElementById('altarBell');
  if (altarBell) {
    altarBell.addEventListener('click', () => {
      altarBell.classList.add('ringing');
      playTempleBell();
      setTimeout(() => {
        altarBell.classList.remove('ringing');
      }, 1000);
    });
  }

  // --- E. INTERACTIVE CHANTING PROGRESS CIRCLE ---
  const beadButton = document.getElementById('beadButton');
  const beadNumberDisplay = document.getElementById('beadNumber');
  const roundsDisplay = document.getElementById('roundsDisplay');
  const localRoundsDisplay = document.getElementById('localRoundsDisplay');
  const syllableText = document.getElementById('syllableText');
  const progressRing = document.getElementById('progressRing');
  
  let beadsCount = parseInt(localStorage.getItem('chant_beads') || '0');
  let roundsCount = parseInt(localStorage.getItem('chant_rounds') || '0');
  
  const mahaMantraSyllables = [
    "HARE KRISHNA", "HARE KRISHNA", "KRISHNA KRISHNA", "HARE HARE",
    "HARE RAMA", "HARE RAMA", "RAMA RAMA", "HARE HARE"
  ];
  
  const updateChantingCircle = () => {
    if (beadNumberDisplay) beadNumberDisplay.textContent = beadsCount;
    if (roundsDisplay) roundsDisplay.textContent = roundsCount;
    if (localRoundsDisplay) localRoundsDisplay.textContent = roundsCount;
    
    // SVG Circumference: 477.5
    const circumference = 477.5;
    const progress = beadsCount / 108;
    const offset = circumference - (progress * circumference);
    
    if (progressRing) {
      progressRing.style.strokeDashoffset = offset;
    }

    if (beadsCount === 0) {
      if (syllableText) syllableText.textContent = "Tap bead to chant the Holy Names";
    } else {
      const syllableIndex = Math.floor((beadsCount - 1) % 8);
      if (syllableText) syllableText.textContent = mahaMantraSyllables[syllableIndex];
    }
  };

  if (beadButton) {
    beadButton.addEventListener('click', () => {
      initAudio();
      playBeadClick();
      
      beadsCount++;
      
      beadButton.classList.add('rotating');
      setTimeout(() => beadButton.classList.remove('rotating'), 300);
      
      if (beadsCount > 108) {
        beadsCount = 1;
        roundsCount++;
        localStorage.setItem('chant_rounds', roundsCount);
        
        playTempleBell(); // Play completions chime
        
        const roundsElem = document.getElementById('roundsDisplay');
        if (roundsElem) {
          roundsElem.style.color = '#FF7518';
          roundsElem.style.transform = 'scale(1.2)';
          setTimeout(() => {
            roundsElem.style.color = '#FFFFFF';
            roundsElem.style.transform = '';
          }, 600);
        }
      }
      
      localStorage.setItem('chant_beads', beadsCount);
      updateChantingCircle();
    });
  }

  updateChantingCircle();

  const resetChantsBtn = document.getElementById('resetChants');
  if (resetChantsBtn) {
    resetChantsBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirm("Reset your chanting stats?")) {
        beadsCount = 0;
        roundsCount = 0;
        localStorage.setItem('chant_beads', '0');
        localStorage.setItem('chant_rounds', '0');
        updateChantingCircle();
      }
    });
  }

  // --- F. REAL-TIME COUNTDOWN TO JANMASTHAMI ---
  const countdownDays = document.getElementById('cDays');
  const countdownHours = document.getElementById('cHours');
  const countdownMinutes = document.getElementById('cMinutes');
  const countdownSeconds = document.getElementById('cSeconds');
  const targetDate = new Date("September 4, 2026 00:00:00").getTime();

  const updateCountdown = () => {
    const now = new Date().getTime();
    const distance = targetDate - now;
    
    if (distance < 0) {
      if (countdownDays) {
        document.querySelector('.activity-countdown-box h3').textContent = "Sri Krishna Janmashtami";
        document.querySelector('.activity-countdown-box .label-text').textContent = "Celebrations are Live!";
        countdownDays.textContent = "00";
        countdownHours.textContent = "00";
        countdownMinutes.textContent = "00";
        countdownSeconds.textContent = "00";
      }
      return;
    }
    
    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);
    
    if (countdownDays) countdownDays.textContent = days < 10 ? "0" + days : days;
    if (countdownHours) countdownHours.textContent = hours < 10 ? "0" + hours : hours;
    if (countdownMinutes) countdownMinutes.textContent = minutes < 10 ? "0" + minutes : minutes;
    if (countdownSeconds) countdownSeconds.textContent = seconds < 10 ? "0" + seconds : seconds;
  };

  setInterval(updateCountdown, 1000);
  updateCountdown();

  // --- G. DYNAMIC ARATI CARD HIGHLIGHTER ---
  const highlightCurrentArati = () => {
    const timeNow = new Date();
    const hours = timeNow.getHours();
    const minutes = timeNow.getMinutes();
    const totalMinutes = hours * 60 + minutes;
    
    const aratiCards = document.querySelectorAll('.arati-card');
    aratiCards.forEach(card => card.classList.remove('active'));
    
    // Timings slots check
    let activeIndex = -1;
    
    if (totalMinutes >= 270 && totalMinutes < 315) activeIndex = 0; // Mangal: 4:30 AM
    else if (totalMinutes >= 435 && totalMinutes < 480) activeIndex = 1; // Sringara: 7:15 AM
    else if (totalMinutes >= 480 && totalMinutes < 510) activeIndex = 2; // Guru: 8:00 AM
    else if (totalMinutes >= 510 && totalMinutes < 570) activeIndex = 3; // Class: 8:30 AM
    else if (totalMinutes >= 750 && totalMinutes < 795) activeIndex = 4; // Raj Bhog: 12:30 PM
    else if (totalMinutes >= 990 && totalMinutes < 1020) activeIndex = 5; // Utthapana: 4:30 PM
    else if (totalMinutes >= 1125 && totalMinutes < 1200) activeIndex = 6; // Sandhya: 6:45 PM
    else if (totalMinutes >= 1230 && totalMinutes < 1260) activeIndex = 7; // Shayana: 8:30 PM
    
    if (activeIndex !== -1 && aratiCards[activeIndex]) {
      aratiCards[activeIndex].classList.add('active');
    }
  };

  setInterval(highlightCurrentArati, 60000);
  highlightCurrentArati();

  // --- H. SIMULATED LIVE SEVA CONTRIBUTION FEED ---
  const namesList = ["Ramesh K.", "Asha S.", "Vinay M.", "Amit P.", "Geeta D.", "Dr. Sharma", "Sunil T.", "Anonymous Devotee", "Karan J.", "Meera R."];
  const sevasList = ["Daily Annadaan Prasadam", "Deity Flower Seva", "Sadhu Bhojan", "Bhagavad Gita Book Distribution", "Temple Altar Worship Seva", "Sunday Feast Prasadam Seva"];
  const citiesList = ["Bhiwandi", "Thane", "Mumbai", "Kalyan", "Dombivli", "Pune", "Navi Mumbai"];
  const feedContainer = document.getElementById('recentSevaFeed');

  const addSevaToFeed = () => {
    if (!feedContainer) return;
    
    const randomName = namesList[Math.floor(Math.random() * namesList.length)];
    const randomSeva = sevasList[Math.floor(Math.random() * sevasList.length)];
    const randomCity = citiesList[Math.floor(Math.random() * citiesList.length)];
    
    feedContainer.style.opacity = '0';
    feedContainer.style.transform = 'translateY(-10px)';
    
    setTimeout(() => {
      feedContainer.innerHTML = `<span class="heart">🙏</span> <strong>${randomName}</strong> from ${randomCity} sponsored <strong>${randomSeva}</strong> just now.`;
      feedContainer.style.opacity = '1';
      feedContainer.style.transform = 'translateY(0)';
    }, 400);
  };

  if (feedContainer) {
    setInterval(addSevaToFeed, 12000);
    addSevaToFeed();
  }

  // --- I. DONATION BOX SELECTION & VALUE INJECTION ---
  // --- I. DYNAMIC DONATION SEVA CAUSES & CONTROLLER ---
  const customRow = document.getElementById('customRow');
  const customAmountInput = document.getElementById('customAmountInput');
  const donateBoxHeading = document.getElementById('donateBoxHeading');
  const donateBoxSub = document.getElementById('donateBoxSub');
  const donateCauseSelect = document.getElementById('donateCause');

  const causeConfigs = {
    "sanga-sadhu-bhojan": {
      title: "Sponsor Sanga Sadhu Bhojan",
      description: "Sponsor sanctified meals (prasadam) for resident sadhus, Vaishnavas, and devotees who dedicate their lives to spiritual service.",
      amounts: [501, 1100, 2501, 5100, 11000]
    },
    "deity-worship": {
      title: "Sponsor Deity Worship & Shringar",
      description: "Support the gorgeous daily decorations, fresh garlands, royal clothing shringar, and worship offerings to Sri Sri Radha Madhava.",
      amounts: [1100, 2501, 5100, 11000, 25000]
    },
    "krishna's-cows": {
      title: "Sponsor Go-Seva (Cow Care)",
      description: "Provide medical checkups, green grass, shelter, and upkeep for the protected cows and calves residing in the temple Goshala.",
      amounts: [500, 1000, 2500, 5000, 15000]
    },
    "sponsor-book-distribution": {
      title: "Sponsor Vedic Wisdom Books",
      description: "Sponsor printing and distribution of Sri Bhagavad Gita and Vedic literatures to colleges, village centers, and spiritual seekers.",
      amounts: [500, 1100, 2500, 5100, 11000]
    },
    "life-membership": {
      title: "ISKCON Life Patron Program",
      description: "Become a Life Patron of ISKCON and receive special spiritual privileges, spiritual books, and lodging benefits across ISKCON centers globally.",
      amounts: [11000, 21000, 35500, 51000, 108000]
    },
    "offer-a-puja": {
      title: "Offer Online Puja Seva",
      description: "Offer special archana, fruit baskets, and direct prayers to Sri Sri Radha Madhava in your family's name for good health and protection.",
      amounts: [501, 1100, 2501, 5100, 11000]
    },
    "raj-bhoga": {
      title: "Nitya Seva Program",
      description: "Sponsor the daily operations, worship offerings, and maintenance of the temple altar and Their Lordships Sri Sri Radha Madhava on a daily, monthly, or yearly basis.",
      amounts: [2501, 5100, 11000, 21000, 51000]
    },
    "sponsor-sankirtan": {
      title: "Sponsor Public Harinaam Sankirtan",
      description: "Support street chanting processions, musical equipment, public announcements, and free booklet distribution across Bhiwandi.",
      amounts: [501, 1100, 2501, 5100, 11000]
    },
    "food-for-life": {
      title: "Sponsor Food for Life (Annadaan)",
      description: "Join our daily prasadam distribution mission feeding thousands of poor people, slum children, and hospital patients.",
      amounts: [330, 630, 1530, 3030, 15000]
    },
    "devotee-kitchen": {
      title: "Sponsor Devotee Community Kitchen",
      description: "Sponsor kitchen infrastructure, bulk spices, grains, and clean cooking facilities that feed all temple volunteers and brahmacharis.",
      amounts: [1100, 2501, 5100, 11000, 25000]
    },
    "radha-madhavas-garden": {
      title: "Sponsor Radha Madhava's Garden",
      description: "Sponsor the cultivation and maintenance of Sri Sri Radha Madhava's beautiful flower garden and greenhouse. Help grow fresh roses, marigolds, jasmine, and sacred Tulsi plants for daily altar offerings.",
      amounts: [251, 501, 1100, 2501, 5100]
    },
    "fund-raising-for-community-kitchen": {
      title: "Community Kitchen Expansion Fund",
      description: "Help fund construction of our state-of-the-art kitchen to prepare healthy hot meals for over 10,000 children and poor people daily.",
      amounts: [2500, 5100, 11000, 25000, 50000]
    },
    "a-general-donation": {
      title: "Make A General Donation",
      description: "Support the daily running cost of the temple, utility bills, maintenance of buildings, security systems, and volunteer management.",
      amounts: [500, 1000, 2500, 5000, 10000]
    },
    "jagannath-ratha-yatra": {
      title: "Sponsor Jagannath Ratha Yatra Seva",
      description: "Sponsor the grand festival of chariots. Your donation supports chariot construction, gorgeous flower decorations, security setups, and preparing and distributing holy Jagannath Mahaprasadam to thousands of pulling devotees.",
      amounts: [1100, 2500, 5100, 11000, 25000]
    },
    "special-occasions": {
      title: "Donate on your Birthday & Special Occasions",
      description: "Celebrate birthdays, anniversaries, or honor the memory of loved ones by sponsoring auspicious temple offerings, Deity pujas, or free prasadam feeds.",
      amounts: [1100, 2501, 5100, 11000, 25000]
    },
    "temple-construction": {
      title: "Sponsor Temple Construction & Renovation",
      description: "Support construction materials, deity chamber marble tiling, temple hall pillars, and structural upgrades for the Bhiwandi project.",
      amounts: [2500, 5100, 11000, 25000, 50000]
    },
    "sunday-feast": {
      title: "Sponsor Sunday Feast Seva",
      description: "Sponsor the cooking and serving of opulent multi-course hot prasadam meals to all visiting devotees and guests every Sunday afternoon.",
      amounts: [1100, 2501, 5100, 11000, 25000]
    }
  };

  const updateFormForCause = (causeSlug) => {
    const config = causeConfigs[causeSlug];
    if (!config) return;

    if (donateBoxHeading) donateBoxHeading.textContent = config.title;
    if (donateBoxSub) donateBoxSub.textContent = config.description;

    const grid = document.querySelector('.amount-btn-grid');
    if (grid) {
      let buttonsHtml = '';
      config.amounts.forEach((amt, idx) => {
        const formatted = amt >= 1000 ? '₹' + amt.toLocaleString('en-IN') : '₹' + amt;
        const activeClass = idx === 0 ? 'active' : '';
        buttonsHtml += `<button type="button" class="amount-btn ${activeClass}" data-value="${amt}">${formatted}</button>`;
      });
      buttonsHtml += `<button type="button" class="amount-btn" data-value="custom">Custom</button>`;
      grid.innerHTML = buttonsHtml;

      const newBtns = grid.querySelectorAll('.amount-btn');
      newBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          newBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          
          const val = btn.getAttribute('data-value');
          if (val === 'custom') {
            if (customRow) customRow.style.display = 'block';
            if (customAmountInput) {
              customAmountInput.focus();
              customAmountInput.value = '';
            }
          } else {
            if (customRow) customRow.style.display = 'none';
            if (customAmountInput) customAmountInput.value = '';
          }
        });
      });
    }
  };

  if (donateCauseSelect) {
    donateCauseSelect.addEventListener('change', (e) => {
      updateFormForCause(e.target.value);
    });
  }

  // --- J. SCROLL REVEAL OBSERVER ---
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.05,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // --- K. SMOOTH LINK SCROLLING ---
  const smoothScrollLinks = document.querySelectorAll('a[href^="#"]');
  smoothScrollLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href === '#') return;
      
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 80;
        window.scrollTo({
          top: target.offsetTop - navH,
          behavior: 'smooth'
        });
      }
    });
  });

  // --- L. URL PARAMETER CHECK FOR FORMS ---
  const urlParams = new URLSearchParams(window.location.search);
  const paramAmount = urlParams.get('amount');
  const paramCause = urlParams.get('cause');

  if (paramCause && donateCauseSelect) {
    for (let i = 0; i < donateCauseSelect.options.length; i++) {
      if (donateCauseSelect.options[i].value === paramCause) {
        donateCauseSelect.selectedIndex = i;
        break;
      }
    }
  }

  // Initialize form with active cause
  if (donateCauseSelect) {
    updateFormForCause(donateCauseSelect.value);
  }

  if (paramAmount) {
    setTimeout(() => {
      const grid = document.querySelector('.amount-btn-grid');
      if (grid) {
        const matchingBtn = grid.querySelector(`.amount-btn[data-value="${paramAmount}"]`);
        if (matchingBtn) {
          matchingBtn.click();
        } else {
          const customBtn = grid.querySelector('.amount-btn[data-value="custom"]');
          if (customBtn) {
            customBtn.click();
            if (customAmountInput) {
              customAmountInput.value = paramAmount;
            }
          }
        }
      }
    }, 200);
  }

  // --- M. INSTAGRAM CAROUSEL & DRAG TO SCROLL ---
  const carouselViewport = document.querySelector('.insta-carousel-viewport');
  const carouselPrevBtn = document.querySelector('.insta-nav-btn.prev');
  const carouselNextBtn = document.querySelector('.insta-nav-btn.next');

  if (carouselViewport) {
    // Prev / Next button click handlers
    if (carouselPrevBtn) {
      carouselPrevBtn.addEventListener('click', () => {
        carouselViewport.scrollBy({ left: -240, behavior: 'smooth' });
      });
    }
    if (carouselNextBtn) {
      carouselNextBtn.addEventListener('click', () => {
        carouselViewport.scrollBy({ left: 240, behavior: 'smooth' });
      });
    }

    // Drag to scroll logic
    let isDown = false;
    let startX;
    let scrollLeft;

    carouselViewport.addEventListener('mousedown', (e) => {
      isDown = true;
      carouselViewport.classList.add('dragging');
      startX = e.pageX - carouselViewport.offsetLeft;
      scrollLeft = carouselViewport.scrollLeft;
    });

    carouselViewport.addEventListener('mouseleave', () => {
      isDown = false;
      carouselViewport.classList.remove('dragging');
    });

    carouselViewport.addEventListener('mouseup', () => {
      isDown = false;
      carouselViewport.classList.remove('dragging');
    });

    carouselViewport.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - carouselViewport.offsetLeft;
      const walk = (x - startX) * 1.5; // Scroll speed multiplier
      carouselViewport.scrollLeft = scrollLeft - walk;
    });
  }

  // --- N. FLOATING AMBIENT INSTAGRAM MEMORIES WITH DYNAMIC SPOTLIGHT & LIGHTBOX ---
  const gallerySec = document.querySelector('.instagram-gallery-sec');
  const floatingCards = document.querySelectorAll('.floating-card');
  const lightbox = document.getElementById('devotionalLightbox');

  if (gallerySec && floatingCards.length > 0) {
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    // --- Devotional Lightbox Modal Controller ---
    if (lightbox) {
      const lightboxClose = lightbox.querySelector('.lightbox-close');
      const lightboxMediaWrap = lightbox.querySelector('.lightbox-media-wrap');
      const lightboxTag = lightbox.querySelector('.lightbox-tag');
      const lightboxTitle = lightbox.querySelector('.lightbox-title');
      const lightboxCaption = lightbox.querySelector('.lightbox-caption');

      const openLightbox = (cardEl) => {
        const imgEl = cardEl.querySelector('img');
        if (!imgEl) return;

        const tag = cardEl.getAttribute('data-tag') || '#Temple';
        const caption = cardEl.getAttribute('data-caption') || 'Spiritual memory from ISKCON Bhiwandi.';
        const isVideo = cardEl.classList.contains('is-video');

        // Populate details
        lightboxTag.textContent = tag;
        lightboxCaption.textContent = caption;
        
        // Populate media
        lightboxMediaWrap.innerHTML = '';
        if (isVideo) {
          // Create simulated video playback using image with Ken Burns + muted indicators
          const mediaHtml = `
            <img src="${imgEl.src}" alt="${imgEl.alt}" style="animation: floatingKenBurns 25s ease-in-out infinite alternate;">
            <div style="position:absolute; bottom:15px; left:15px; background:rgba(0,0,0,0.6); color:#fff; padding:4px 8px; border-radius:4px; font-size:11px; display:flex; align-items:center; gap:6px;">
              <span style="width:8px; height:8px; border-radius:50%; background:#e74c3c; display:inline-block; animation:livePulse 1s infinite;"></span>
              Reel Preview
            </div>
          `;
          lightboxMediaWrap.innerHTML = mediaHtml;
        } else {
          const mediaHtml = `<img src="${imgEl.src}" alt="${imgEl.alt}" style="transform: scale(1.02); transition: transform 0.5s;">`;
          lightboxMediaWrap.innerHTML = mediaHtml;
        }

        // Play temple bell synthesiser chime to bless the click action!
        if (typeof playTempleBell === 'function') {
          playTempleBell();
        }

        lightbox.classList.add('open');
        document.body.style.overflow = 'hidden';
      };

      const closeLightbox = () => {
        lightbox.classList.remove('open');
        document.body.style.overflow = '';
        setTimeout(() => {
          lightboxMediaWrap.innerHTML = '';
        }, 500);
      };

      // Register click events on floating memory cards
      floatingCards.forEach(card => {
        card.addEventListener('click', (e) => {
          e.preventDefault();
          openLightbox(card);
        });
      });

      // Close modal actions
      if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
      });
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
      });
    }

    if (isTouch) {
      // On touch devices, reveal 3 random floating cards at low opacity statically
      const cardArray = Array.from(floatingCards);
      const selectedCards = cardArray.sort(() => 0.5 - Math.random()).slice(0, 4);
      
      selectedCards.forEach(card => {
        card.style.opacity = '0.22';
        card.style.transform = 'scale(0.95)';
        card.style.pointerEvents = 'auto';
        const img = card.querySelector('img');
        if (img) img.style.opacity = '0.8';
      });
    } else {
      // On desktop, cache card dimensions and coordinates for high-performance updates
      const spotlight = document.getElementById('gallerySpotlight');
      let cachedCards = [];
      let isCached = false;

      const cacheCoordinates = () => {
        const secRect = gallerySec.getBoundingClientRect();
        cachedCards = Array.from(floatingCards).map(card => {
          const cardRect = card.getBoundingClientRect();
          const depth = parseFloat(card.getAttribute('data-depth')) || 1.0;
          return {
            element: card,
            image: card.querySelector('img'),
            depth: depth,
            baseZ: (depth - 1) * 90,
            isVideo: card.classList.contains('is-video'),
            centerX: (cardRect.left - secRect.left) + cardRect.width / 2,
            centerY: (cardRect.top - secRect.top) + cardRect.height / 2
          };
        });
        isCached = true;
      };

      window.addEventListener('resize', cacheCoordinates);
      setTimeout(cacheCoordinates, 1200);

      let ticking = false;
      let lastMouseEvent = null;

      window.addEventListener('mousemove', (e) => {
        lastMouseEvent = e;
        if (!ticking) {
          window.requestAnimationFrame(() => {
            if (!isCached) cacheCoordinates();
            updateSpotlightAndCards(lastMouseEvent);
            ticking = false;
          });
          ticking = true;
        }
      });

      const updateSpotlightAndCards = (e) => {
        if (!e) return;
        const rect = gallerySec.getBoundingClientRect();
        const margin = 200;

        // Check if mouse is near or inside the section
        if (
          e.clientX >= rect.left - margin &&
          e.clientX <= rect.right + margin &&
          e.clientY >= rect.top - margin &&
          e.clientY <= rect.bottom + margin
        ) {
          // Coordinate coordinates relative to section top-left
          const mouseX = e.clientX - rect.left;
          const mouseY = e.clientY - rect.top;

          // Render "Spiritual searchlight" radial gold gradient spotlight behind the cursor via a GPU layer
          if (spotlight) {
            gallerySec.classList.add('has-spotlight');
            spotlight.style.transform = `translate3d(${mouseX - 300}px, ${mouseY - 300}px, 0)`;
          }

          cachedCards.forEach(card => {
            const dx = mouseX - card.centerX;
            const dy = mouseY - card.centerY;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const maxDistance = 380;

            if (distance < maxDistance) {
              const proximityFactor = 1 - (distance / maxDistance); // 0 to 1

              // Remove returning class when actively pulling to avoid transition delay
              card.element.classList.remove('is-returning');

              // Premium "Magnetic Pull": elements pull gently TOWARDS the cursor
              const magneticPullX = dx * proximityFactor * 0.055;
              const magneticPullY = dy * proximityFactor * 0.055;

              const zOffset = card.baseZ + (proximityFactor * 30);
              const targetScale = 0.88 + (proximityFactor * 0.12);
              
              card.element.style.setProperty('--tx', `${magneticPullX}px`);
              card.element.style.setProperty('--ty', `${magneticPullY}px`);
              card.element.style.transform = `translate3d(${magneticPullX}px, ${magneticPullY}px, ${zOffset}px) scale(${targetScale})`;
              card.element.style.pointerEvents = 'auto';
            } else {
              // Out of range: reset transform smoothly using CSS transition by adding class
              if (card.element.style.transform !== '') {
                card.element.classList.add('is-returning');
                card.element.style.transform = '';
              }
              card.element.style.pointerEvents = 'auto';
            }
          });
        } else {
          // Reset spotlight and floating cards to default idle state
          if (spotlight) {
            gallerySec.classList.remove('has-spotlight');
          }
          cachedCards.forEach(card => {
            if (card.element.style.transform !== '') {
              card.element.classList.add('is-returning');
              card.element.style.transform = '';
            }
            card.element.style.pointerEvents = 'auto';
          });
        }
      };
    }
  }

  // --- O. CENTER DEVOTIONAL SERVICES CAROUSEL BANNER CONTROLLER ---
  const centerTrack = document.querySelector('.center-carousel-track');
  const centerSlides = document.querySelectorAll('.center-banner-slide');
  const centerDots = document.querySelectorAll('.center-dot');
  let activeCenterIdx = 0;
  let centerCarouselTimer;

  const showCenterSlide = (idx) => {
    if (!centerSlides.length || !centerTrack) return;
    centerDots[activeCenterIdx].classList.remove('active');

    activeCenterIdx = (idx + centerSlides.length) % centerSlides.length;

    centerDots[activeCenterIdx].classList.add('active');
    
    // Shift track horizontally (sliding transition left to right / right to left)
    centerTrack.style.transform = `translateX(-${activeCenterIdx * 33.3333}%)`;
  };

  const nextCenterSlide = () => {
    showCenterSlide(activeCenterIdx + 1);
  };

  const startCenterCarousel = () => {
    clearInterval(centerCarouselTimer);
    centerCarouselTimer = setInterval(nextCenterSlide, 6000); // Rotate every 6 seconds
  };

  centerDots.forEach((dot, idx) => {
    dot.addEventListener('click', () => {
      showCenterSlide(idx);
      startCenterCarousel();
    });
  });

  const centerBannerContainer = document.querySelector('.services-center-banner');
  if (centerBannerContainer) {
    centerBannerContainer.addEventListener('mouseenter', () => clearInterval(centerCarouselTimer));
    centerBannerContainer.addEventListener('mouseleave', startCenterCarousel);
    startCenterCarousel();
  }

  // --- P. INTERACTIVE COUNT-UP FOR STATISTICS CARDS ---
  const countUpElements = document.querySelectorAll('.count-up');
  
  if (countUpElements.length > 0) {
    const startCountUp = (el) => {
      const target = parseInt(el.getAttribute('data-target'), 10);
      const start = parseInt(el.getAttribute('data-start'), 10) || 0;
      const suffix = el.getAttribute('data-suffix') || '';
      const duration = 2000; // 2 seconds animation duration
      const startTime = performance.now();
      
      const animate = (currentTime) => {
        const elapsedTime = currentTime - startTime;
        const progress = Math.min(elapsedTime / duration, 1);
        
        // Easing: easeOutQuad
        const easeProgress = progress * (2 - progress);
        const currentValue = Math.floor(start + easeProgress * (target - start));
        
        // Format with commas if target > 999
        if (target > 999) {
          el.textContent = currentValue.toLocaleString('en-US') + suffix;
        } else {
          el.textContent = currentValue + suffix;
        }
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          if (target > 999) {
            el.textContent = target.toLocaleString('en-US') + suffix;
          } else {
            el.textContent = target + suffix;
          }
          
          // Continuous live incrementing loop for the total meals counter
          if (el.classList.contains('live-grow-counter')) {
            let currentMealsVal = target;
            setInterval(() => {
              // Add a random 1 to 2 meals every 3.5 seconds to simulate dynamic distribution
              currentMealsVal += Math.floor(Math.random() * 2) + 1;
              el.textContent = currentMealsVal.toLocaleString('en-US') + suffix;
            }, 3500);
          }
        }
      };
      
      requestAnimationFrame(animate);
    };

    const statsObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          startCountUp(el);
          observer.unobserve(el); // Run count-up once on enter
        }
      });
    }, { threshold: 0.1 });

    countUpElements.forEach(el => statsObserver.observe(el));
  }

  // --- Q. 3D MOUSE PARALLAX TILT FOR STATISTICS CARDS ---
  const statCards = document.querySelectorAll('.activity-stat-card');
  if (statCards.length > 0) {
    statCards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        // Temporarily clear transform transition to avoid rendering lag during tracking
        card.style.transition = 'box-shadow 0.4s, background-color 0.4s, border-color 0.4s';
        
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        // Calculate tilt angles (max tilt 10 degrees)
        const rotateX = -(y - centerY) / (centerY / 10);
        const rotateY = (x - centerX) / (centerX / 10);
        
        card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px) scale(1.03)`;
      });

      card.addEventListener('mouseleave', () => {
        // Apply smooth transition when resetting transform position
        card.style.transition = 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94), box-shadow 0.4s, background-color 0.4s, border-color 0.4s';
        card.style.transform = '';
      });
    });
  }

});

