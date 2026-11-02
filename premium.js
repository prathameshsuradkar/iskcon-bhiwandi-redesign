const menu=document.querySelector('#menu');
const nav=document.querySelector('#main-nav');
function closeMenu(){menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');nav.classList.remove('open');}
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');nav.classList.toggle('open',open);});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('click',e=>{if(!e.target.closest('.site-header'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
const desktop=matchMedia('(min-width:851px)');desktop.addEventListener('change',closeMenu);

const dialog=document.querySelector('#photo-dialog');
const photos=[...document.querySelectorAll('[data-image]')];let current=0;
function showPhoto(index){current=(index+photos.length)%photos.length;const button=photos[current];document.querySelector('#full-photo').src=button.dataset.image;document.querySelector('#full-photo').alt=button.querySelector('img').alt;document.querySelector('#photo-caption').textContent=button.dataset.caption;document.querySelector('#photo-count').textContent=`${current+1} / ${photos.length}`;}
photos.forEach((button,index)=>button.addEventListener('click',()=>{showPhoto(index);dialog.showModal();document.body.classList.add('modal-open');}));
document.querySelector('#close-photo').addEventListener('click',()=>dialog.close());
document.querySelector('.photo-prev').addEventListener('click',()=>showPhoto(current-1));
document.querySelector('.photo-next').addEventListener('click',()=>showPhoto(current+1));
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();showPhoto(current+1);}if(e.key==='ArrowLeft'){e.preventDefault();showPhoto(current-1);}});
dialog.addEventListener('close',()=>document.body.classList.remove('modal-open'));

if('IntersectionObserver' in window){
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches){document.documentElement.classList.add('motion-ready');const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');reveal.unobserve(entry.target);}}),{threshold:.08});document.querySelectorAll('.reveal').forEach(el=>reveal.observe(el));}
 const bar=document.querySelector('.mobile-offering'),barLink=bar.querySelector('a');let pastHero=false,atSeva=false,atEnd=false;
 function updateBar(){const show=pastHero&&!atSeva&&!atEnd;bar.classList.toggle('shown',show);bar.setAttribute('aria-hidden',String(!show));barLink.tabIndex=show?0:-1;}
 new IntersectionObserver(entries=>{pastHero=!entries[0].isIntersecting&&entries[0].boundingClientRect.top<0;updateBar();}).observe(document.querySelector('.hero'));
 new IntersectionObserver(entries=>{atSeva=entries[0].isIntersecting;updateBar();}).observe(document.querySelector('#seva'));
 new IntersectionObserver(entries=>{atEnd=entries[0].isIntersecting;updateBar();}).observe(document.querySelector('#donation'));
}

// --- SEVA & NITYA SEVA AMOUNT SELECTORS ---
document.querySelectorAll('.seva-card').forEach(card => {
  const pills = card.querySelectorAll('.seva-amount-pill');
  const btnSpan = card.querySelector('.seva-cta-btn span:first-child');
  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      pills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      if (btnSpan) {
        btnSpan.textContent = `Donate ${pill.textContent}`;
      }
    });
  });
});

document.querySelectorAll('.nitya-seva-action-card').forEach(card => {
  const pills = card.querySelectorAll('.nitya-pill');
  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      pills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
    });
  });
});

// --- INVITATION FLOWER SHOWER TRIGGER ---
(function() {
  const section = document.querySelector(".invitation-section") || document.querySelector(".invitation-section-wrapper");
  if (!section) return;
  
  const showerContainer = document.createElement("div");
  showerContainer.className = "invitation-flower-shower-container";
  section.appendChild(showerContainer);
  
  let hasTriggered = false;
  const triggerFlowerShower = () => {
    if (hasTriggered) return;
    hasTriggered = true;
    
    const flowerCount = 24;
    for (let i = 0; i < flowerCount; i++) {
      const flower = document.createElement("div");
      flower.className = "falling-flower";
      
      const size = Math.random() * 16 + 16;
      const left = Math.random() * 100;
      const duration = Math.random() * 2.5 + 2.5;
      const delay = Math.random() * 1.5;
      const startRotation = Math.random() * 360;
      
      flower.style.width = size + "px";
      flower.style.height = size + "px";
      flower.style.left = left + "%";
      flower.style.top = "-50px";
      flower.style.transform = "rotate(" + startRotation + "deg)";
      flower.style.animation = "drop-flower " + duration + "s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards";
      flower.style.animationDelay = delay + "s";
      
      showerContainer.appendChild(flower);
      
      setTimeout(() => {
        flower.remove();
      }, (duration + delay) * 1000);
    }
  };
  
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          triggerFlowerShower();
          observer.disconnect();
        }
      });
    }, { threshold: 0.15 });
    observer.observe(section);
  }
})();

// --- AMBIENT FLOATING GOLDEN SPARKLES & EMBERS (HERO & DONATION) ---
(function() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  
  function initSparks(selector, count) {
    const container = document.querySelector(selector);
    if (!container) return;
    
    container.innerHTML = "";
    
    // Only small golden stars and radiant embers (NO floating diya icons)
    const types = ["star", "ember", "star", "ember", "star", "ember"];
    const starGlyphs = ["✦", "✧", "✨", "★"];
    
    for (let i = 0; i < count; i++) {
      const p = document.createElement("div");
      const type = types[i % types.length];
      p.className = "diwali-particle " + type;
      
      if (type === "star") {
        p.textContent = starGlyphs[i % starGlyphs.length];
      } else {
        const size = Math.random() * 5 + 4;
        p.style.width = size + "px";
        p.style.height = size + "px";
      }
      
      const left = Math.random() * 92 + 4;
      const top = Math.random() * 75 + 15;
      const duration = Math.random() * 5 + 7;
      const delay = Math.random() * -12;
      const driftX = (Math.random() * 60 - 30) + "px";
      
      p.style.left = left + "%";
      p.style.top = top + "%";
      p.style.setProperty("--drift-x", driftX);
      p.style.animationDuration = duration + "s";
      p.style.animationDelay = delay + "s";
      
      container.appendChild(p);
    }
  }
  
  function run() {
    initSparks(".hero-sparks", 18);
    initSparks(".donation-sparks", 22);
  }
  
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
})();

// --- DIWALI OPENING SPARKLE & GLOW ANIMATION (ON 1ST OPEN) ---
(function() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  
  function triggerOpeningSparkles() {
    const hero = document.querySelector(".hero-section");
    if (!hero) return;
    
    const container = document.createElement("div");
    container.className = "hero-opening-sparkles";
    container.setAttribute("aria-hidden", "true");
    hero.appendChild(container);
    
    const sparkleGlyphs = ["✦", "✧", "✨", "✦", "•", "✧"];
    const colors = ["#FFE082", "#FFD54F", "#FFCA28", "#FFB300", "#FFF9C4", "#FF8F00"];
    const sparkleCount = 38;
    
    for (let i = 0; i < sparkleCount; i++) {
      const s = document.createElement("div");
      s.className = "opening-sparkle-item";
      
      const glyph = sparkleGlyphs[Math.floor(Math.random() * sparkleGlyphs.length)];
      const color = colors[Math.floor(Math.random() * colors.length)];
      const isGlyph = glyph !== "•";
      
      if (isGlyph) {
        s.textContent = glyph;
        s.style.fontSize = (Math.random() * 14 + 14) + "px";
        s.style.color = color;
      } else {
        const dotSize = Math.random() * 6 + 4;
        s.style.width = dotSize + "px";
        s.style.height = dotSize + "px";
        s.style.borderRadius = "50%";
        s.style.background = color;
      }
      
      const startX = Math.random() * 90 + 5;
      const startY = Math.random() * 75 + 10;
      const driftX = (Math.random() * 50 - 25) + "px";
      const driftY = (Math.random() * -70 - 20) + "px";
      const delay = Math.random() * 0.9;
      const duration = Math.random() * 1.5 + 2.0;
      
      s.style.left = startX + "%";
      s.style.top = startY + "%";
      s.style.setProperty("--drift-x", driftX);
      s.style.setProperty("--drift-y", driftY);
      s.style.animationDelay = delay + "s";
      s.style.animationDuration = duration + "s";
      
      container.appendChild(s);
    }
    
    setTimeout(() => {
      container.remove();
    }, 4500);
  }
  
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", triggerOpeningSparkles);
  } else {
    triggerOpeningSparkles();
  }
})();

// --- REALISTIC DIWALI FIREWORKS CANVAS ENGINE (HERO SECTION ONLY) ---
(function() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function initFireworks() {
    const canvas = document.getElementById("diwali-fireworks-canvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const heroSection = canvas.closest(".hero-section") || canvas.parentElement;

    let width = 0;
    let height = 0;
    let dpr = 1;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = heroSection ? heroSection.clientWidth : window.innerWidth;
      height = heroSection ? heroSection.clientHeight : (window.innerHeight * 0.9);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    }

    window.addEventListener("resize", resize, { passive: true });
    resize();

    // Color themes: Pure Gold, Deep Ruby Red, Sunset Saffron, Diamond White & Multi-color Festive
    const colorThemes = [
      // 1. Royal Gold Burst (Deepotsav Gold & Amber)
      {
        primary: "rgb(255, 215, 0)",
        core: "rgb(255, 250, 220)",
        colors: ["#FFE082", "#FFD54F", "#FFCA28", "#FFB300", "#FF8F00", "#FFF9C4", "#FFA000"]
      },
      // 2. Ruby Crimson & Deep Red Burst (Divine vermilion & gold sparks)
      {
        primary: "rgb(235, 30, 50)",
        core: "rgb(255, 220, 170)",
        colors: ["#FF1744", "#D50000", "#FF5252", "#FF8A80", "#FFB300", "#FFE082"]
      },
      // 3. Saffron & Golden Sunset Burst
      {
        primary: "rgb(255, 120, 20)",
        core: "rgb(255, 245, 200)",
        colors: ["#FF6D00", "#FF9100", "#FFAB40", "#FFD700", "#FFF176"]
      },
      // 4. Diamond White & Golden Radiance
      {
        primary: "rgb(255, 255, 255)",
        core: "rgb(255, 255, 255)",
        colors: ["#FFFFFF", "#FFF9C4", "#FFF59D", "#FFE082", "#FFD54F"]
      },
      // 5. Grand Multi-Color Festive Celebration (Gold, Crimson Red, Royal Emerald & Violet)
      {
        primary: "rgb(255, 190, 0)",
        core: "rgb(255, 255, 255)",
        colors: ["#FFD700", "#FF1744", "#FF9100", "#00E676", "#E040FB", "#00B0FF"]
      }
    ];

    const rockets = [];
    const particles = [];

    class Rocket {
      constructor(startX, startY, targetX, targetY, theme, isDistant = false, isGrand = false) {
        this.x = startX;
        this.y = startY;
        this.targetX = targetX;
        this.targetY = targetY;
        this.theme = theme;
        this.isDistant = isDistant;
        this.isGrand = isGrand;
        
        const angle = Math.atan2(targetY - startY, targetX - startX);
        const dist = Math.hypot(targetX - startX, targetY - startY);
        const speed = isDistant ? (dist / 36) : (dist / 30);
        
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        
        this.trail = [];
        this.maxTrail = isDistant ? 4 : 7;
        this.alive = true;
      }

      update() {
        this.trail.unshift({ x: this.x, y: this.y });
        if (this.trail.length > this.maxTrail) this.trail.pop();

        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.04;

        if (this.y <= this.targetY || this.vy >= 0) {
          this.alive = false;
          explode(this.x, this.y, this.theme, this.isDistant, this.isGrand);
        }
      }

      draw() {
        ctx.save();
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.isDistant ? 1.5 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = this.theme.core;
        ctx.shadowColor = this.theme.primary;
        ctx.shadowBlur = this.isDistant ? 6 : 14;
        ctx.fill();

        if (this.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(this.trail[0].x, this.trail[0].y);
          for (let i = 1; i < this.trail.length; i++) {
            ctx.lineTo(this.trail[i].x, this.trail[i].y);
          }
          ctx.strokeStyle = this.theme.primary;
          ctx.lineWidth = this.isDistant ? 1.2 : 2.2;
          ctx.lineCap = "round";
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    class Particle {
      constructor(x, y, color, isDistant, isGrand) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.isDistant = isDistant;
        
        const angle = Math.random() * Math.PI * 2;
        const baseSpeed = isGrand ? (Math.random() * 6.5 + 2.5) : (Math.random() * 4.2 + 1.2);
        const speed = isDistant ? baseSpeed * 0.55 : baseSpeed;
        
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        
        this.decay = isGrand ? (Math.random() * 0.012 + 0.012) : (Math.random() * 0.018 + 0.016);
        this.alpha = 1;
        this.trail = [];
        this.maxTrail = isGrand ? 6 : 4;
        this.size = isDistant ? (Math.random() * 1.5 + 1) : (isGrand ? (Math.random() * 2.8 + 2) : (Math.random() * 2.2 + 1.2));
        this.flicker = Math.random() > 0.3;
      }

      update() {
        this.trail.unshift({ x: this.x, y: this.y, alpha: this.alpha });
        if (this.trail.length > this.maxTrail) this.trail.pop();

        this.vx *= 0.955;
        this.vy *= 0.955;
        this.vy += 0.075; // gravity pulling down like weeping willow sparks
        
        this.x += this.vx;
        this.y += this.vy;
        
        this.alpha -= this.decay;
      }

      draw() {
        if (this.alpha <= 0) return;
        
        ctx.save();
        if (this.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(this.trail[0].x, this.trail[0].y);
          for (let i = 1; i < this.trail.length; i++) {
            ctx.lineTo(this.trail[i].x, this.trail[i].y);
          }
          ctx.strokeStyle = this.color;
          ctx.globalAlpha = Math.max(0, this.alpha * 0.6);
          ctx.lineWidth = Math.max(0.6, this.size * 0.7);
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = this.isDistant ? 4 : 10;
        const currentAlpha = (this.flicker && Math.random() < 0.25) ? this.alpha * 0.4 : this.alpha;
        ctx.globalAlpha = Math.max(0, currentAlpha);
        ctx.fill();
        ctx.restore();
      }
    }

    function explode(x, y, theme, isDistant, isGrand) {
      const particleCount = isGrand ? 85 : (isDistant ? 30 : 55);
      for (let i = 0; i < particleCount; i++) {
        const color = theme.colors[Math.floor(Math.random() * theme.colors.length)];
        particles.push(new Particle(x, y, color, isDistant, isGrand));
      }
    }

    function launchFirework() {
      if (particles.length > 260) return;
      
      const isGrand = Math.random() < 0.32; // 32% chance of grand burst
      const isDistant = !isGrand && Math.random() < 0.35; // 35% chance of distant burst
      
      // Launch from the bottom of the Hero section
      const startX = width * (Math.random() * 0.8 + 0.1);
      const startY = height + 10;
      
      const targetX = startX + (Math.random() * 120 - 60);
      // Explode around the hero title & visual arch (upper 14% to 52% of the hero section)
      const targetY = height * (isDistant ? (Math.random() * 0.28 + 0.14) : (Math.random() * 0.38 + 0.16));
      
      const theme = colorThemes[Math.floor(Math.random() * colorThemes.length)];
      rockets.push(new Rocket(startX, startY, targetX, targetY, theme, isDistant, isGrand));
    }

    // Instant interactive firework burst when clicking/tapping inside the Hero section
    if (heroSection) {
      heroSection.addEventListener("pointerdown", function(e) {
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT' || e.target.closest('a') || e.target.closest('button'))) return;
        const rect = heroSection.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;
        if (clickX >= 0 && clickX <= width && clickY >= 0 && clickY <= height) {
          const theme = colorThemes[Math.floor(Math.random() * colorThemes.length)];
          explode(clickX, clickY, theme, false, true);
        }
      }, { passive: true });
    }

    // Pause rendering when Hero is scrolled out of view to save 100% battery and CPU
    let isVisible = true;
    if ('IntersectionObserver' in window && heroSection) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          isVisible = entry.isIntersecting;
        });
      }, { threshold: 0.05 });
      observer.observe(heroSection);
    }

    let lastLaunch = 0;
    let nextLaunchInterval = 1300;

    function loop(timestamp) {
      if (document.hidden || !isVisible) {
        requestAnimationFrame(loop);
        return;
      }

      if (!lastLaunch || timestamp - lastLaunch > nextLaunchInterval) {
        launchFirework();
        if (Math.random() < 0.35) {
          setTimeout(launchFirework, 260);
        }
        lastLaunch = timestamp;
        nextLaunchInterval = Math.random() * 1100 + 1100;
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = rockets.length - 1; i >= 0; i--) {
        rockets[i].update();
        if (!rockets[i].alive) {
          rockets.splice(i, 1);
        } else {
          rockets[i].draw();
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        if (particles[i].alpha <= 0) {
          particles.splice(i, 1);
        } else {
          particles[i].draw();
        }
      }

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFireworks);
  } else {
    initFireworks();
  }
})();

// --- TRADITIONAL INDIAN FLOWER POT (ANAR) FIREWORKS ENGINE (BOTH CORNERS) ---
(function() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function initAnarFireworks() {
    const canvas = document.getElementById("anar-fireworks-canvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const section = canvas.closest(".stories-section") || canvas.parentElement;
    if (!section) return;

    let width = 0;
    let height = 0;
    let dpr = 1;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = section.clientWidth || window.innerWidth;
      height = section.clientHeight || 1200;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    }

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("load", resize, { passive: true });
    if ('ResizeObserver' in window && section) {
      const ro = new ResizeObserver(resize);
      ro.observe(section);
    }
    resize();

    // Particle colors: Brilliant Gold, Radiant Silver/White, Fiery Orange Embers
    const goldColors = ["#FFE082", "#FFD54F", "#FFCA28", "#FFB300", "#FF8F00", "#FFF9C4", "#FFA000"];
    const silverColors = ["#FFFFFF", "#FFFFFF", "#FFF9C4", "#E0F7FA", "#F5F5F5"];
    const emberColors = ["#FF6D00", "#FF3D00", "#FF9100", "#FFA000", "#FFAB40"];

    class AnarParticle {
      constructor(x, y, power, isMobile) {
        this.x = x + (Math.random() - 0.5) * 4;
        this.y = y;
        
        // Upward fountain spray physics (taller fountain from bottom floor)
        const baseSpeed = isMobile ? (Math.random() * 8.5 + 11.5) : (Math.random() * 12.0 + 15.0);
        this.vy = -baseSpeed * (0.45 + power * 0.55);
        
        // Cone / umbrella flare spread
        const spreadFactor = isMobile ? (2.2 + power * 2.2) : (2.8 + power * 3.2);
        this.vx = (Math.random() - 0.5) * spreadFactor;
        
        // Color type selection: 50% gold, 30% silver, 20% orange embers
        const rand = Math.random();
        if (rand < 0.50) {
          this.color = goldColors[Math.floor(Math.random() * goldColors.length)];
          this.isSilver = false;
        } else if (rand < 0.80) {
          this.color = silverColors[Math.floor(Math.random() * silverColors.length)];
          this.isSilver = true;
        } else {
          this.color = emberColors[Math.floor(Math.random() * emberColors.length)];
          this.isSilver = false;
        }

        this.size = (Math.random() * 1.8 + 1.2);
        this.gravity = isMobile ? 0.22 : 0.25;
        this.drag = 0.982;
        this.alpha = 1;
        this.decay = Math.random() * 0.018 + 0.014;
        this.trail = [];
        this.maxTrail = 3;
        this.flicker = Math.random() > 0.25;
      }

      update() {
        this.trail.unshift({ x: this.x, y: this.y, alpha: this.alpha });
        if (this.trail.length > this.maxTrail) this.trail.pop();

        this.vx *= this.drag;
        this.vy *= this.drag;
        this.vy += this.gravity; // pulls back down into graceful fountain curve

        this.x += this.vx;
        this.y += this.vy;

        this.alpha -= this.decay;
      }

      draw() {
        if (this.alpha <= 0) return;

        ctx.save();
        // Glowing streak trail
        if (this.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(this.trail[0].x, this.trail[0].y);
          for (let i = 1; i < this.trail.length; i++) {
            ctx.lineTo(this.trail[i].x, this.trail[i].y);
          }
          ctx.strokeStyle = this.color;
          ctx.globalAlpha = Math.max(0, this.alpha * 0.55);
          ctx.lineWidth = Math.max(0.6, this.size * 0.7);
          ctx.stroke();
        }

        // Spark particle
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = this.isSilver ? 10 : 7;
        const currentAlpha = (this.flicker && Math.random() < 0.3) ? this.alpha * 0.35 : this.alpha;
        ctx.globalAlpha = Math.max(0, currentAlpha);
        ctx.fill();
        ctx.restore();
      }
    }

    class FlowerPot {
      constructor(side, initialDelay = 0) {
        this.side = side; // 'left' or 'right'
        this.timer = -initialDelay;
        this.state = 'igniting';
        this.phaseTime = 0;
        this.power = 0;
        this.particles = [];
        this.targetDuration = Math.random() * 1200 + 4200;
      }

      getPos() {
        const isMobile = width < 768;
        let x = 0;
        if (this.side === 'left') {
          x = isMobile ? 32 : Math.max(55, width * 0.08);
        } else {
          x = isMobile ? (width - 32) : Math.min(width - 55, width * 0.92);
        }
        // Placed directly at the bottom floor of this section in both corners
        const y = height - (isMobile ? 14 : 18);
        return { x, y, isMobile };
      }

      update(dt) {
        this.timer += dt;
        if (this.timer < 0) return;

        this.phaseTime += dt;

        // Lifecycle: Ignition -> Ramp Up -> Peak Umbrella -> Subsiding -> Rest
        const totalActive = this.targetDuration + 1200;
        const cycleLength = totalActive + (Math.random() * 800 + 1600);

        if (this.phaseTime > cycleLength) {
          this.phaseTime = 0;
          this.targetDuration = Math.random() * 1200 + 4200;
        }

        const t = this.phaseTime;
        if (t < 750) {
          this.state = 'igniting';
          this.power = 0.08 + (t / 750) * 0.12;
        } else if (t < 2000) {
          this.state = 'erupting';
          this.power = 0.2 + ((t - 750) / 1250) * 0.8;
        } else if (t < this.targetDuration) {
          this.state = 'erupting';
          this.power = 0.95 + Math.sin(t * 0.02) * 0.05;
        } else if (t < totalActive) {
          this.state = 'subsiding';
          const subProgress = (t - this.targetDuration) / 1200;
          this.power = Math.max(0.05, 1 - subProgress);
        } else {
          this.state = 'resting';
          this.power = 0;
        }

        const { x, y, isMobile } = this.getPos();
        const nozzleY = y - (isMobile ? 20 : 24);

        if (this.power > 0.04) {
          const spawnCount = Math.floor(this.power * (isMobile ? 4 : 6));
          for (let i = 0; i < spawnCount; i++) {
            if (this.particles.length < 220) {
              this.particles.push(new AnarParticle(x, nozzleY, this.power, isMobile));
            }
          }
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
          this.particles[i].update();
          if (this.particles[i].alpha <= 0) {
            this.particles.splice(i, 1);
          }
        }
      }

      draw() {
        const { x, y, isMobile } = this.getPos();
        const potWidth = isMobile ? 22 : 28;
        const potHeight = isMobile ? 20 : 25;
        const nozzleWidth = isMobile ? 8 : 10;
        const nozzleY = y - potHeight;

        ctx.save();

        // 1. Draw Traditional Terracotta Anar Pot Cone
        const potGrad = ctx.createLinearGradient(x - potWidth / 2, y, x + potWidth / 2, y);
        potGrad.addColorStop(0, "#B73212");
        potGrad.addColorStop(0.3, "#E64A19");
        potGrad.addColorStop(0.7, "#D84315");
        potGrad.addColorStop(1, "#8D2600");

        ctx.beginPath();
        ctx.moveTo(x - potWidth / 2, y);
        ctx.lineTo(x + potWidth / 2, y);
        ctx.lineTo(x + nozzleWidth / 2, nozzleY);
        ctx.lineTo(x - nozzleWidth / 2, nozzleY);
        ctx.closePath();
        ctx.fillStyle = potGrad;
        ctx.shadowColor = "rgba(0, 0, 0, 0.25)";
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 3;
        ctx.fill();

        // Golden foil decorative stripes on the flower pot
        ctx.beginPath();
        const midY1 = y - potHeight * 0.35;
        const wMid1 = potWidth * 0.7;
        ctx.moveTo(x - wMid1 / 2, midY1);
        ctx.lineTo(x + wMid1 / 2, midY1);
        ctx.strokeStyle = "#FFD700";
        ctx.lineWidth = 2.2;
        ctx.stroke();

        ctx.beginPath();
        const midY2 = y - potHeight * 0.65;
        const wMid2 = potWidth * 0.5;
        ctx.moveTo(x - wMid2 / 2, midY2);
        ctx.lineTo(x + wMid2 / 2, midY2);
        ctx.strokeStyle = "#FFE082";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // 2. Draw Glowing Core at Nozzle
        if (this.power > 0.05) {
          const coreRadius = (isMobile ? 10 : 16) * this.power;
          const coreGrad = ctx.createRadialGradient(x, nozzleY, 0, x, nozzleY, coreRadius);
          coreGrad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
          coreGrad.addColorStop(0.35, "rgba(255, 224, 130, 0.85)");
          coreGrad.addColorStop(0.7, "rgba(255, 110, 0, 0.55)");
          coreGrad.addColorStop(1, "rgba(255, 60, 0, 0)");

          ctx.beginPath();
          ctx.arc(x, nozzleY, coreRadius, 0, Math.PI * 2);
          ctx.fillStyle = coreGrad;
          ctx.fill();
        } else if (this.state === 'igniting') {
          // Small crackling fuse spark
          ctx.beginPath();
          ctx.arc(x, nozzleY - 2, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = "#FFD54F";
          ctx.shadowColor = "#FF9800";
          ctx.shadowBlur = 8;
          ctx.fill();
        }

        ctx.restore();

        // 3. Draw All Fountain Sparks
        for (let i = 0; i < this.particles.length; i++) {
          this.particles[i].draw();
        }
      }
    }

    // Initialize two flower pots: Left Corner & Right Corner
    // Right corner starts with a 1800ms offset for continuous, natural alternation!
    const pots = [
      new FlowerPot('left', 0),
      new FlowerPot('right', 1800)
    ];

    let isVisible = true;
    if ('IntersectionObserver' in window && section) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          isVisible = entry.isIntersecting;
        });
      }, { threshold: 0.05 });
      observer.observe(section);
    }

    let lastTime = performance.now();

    function loop(now) {
      if (document.hidden || !isVisible) {
        lastTime = now;
        requestAnimationFrame(loop);
        return;
      }

      const dt = Math.min(now - lastTime, 40);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < pots.length; i++) {
        pots[i].update(dt);
        pots[i].draw();
      }

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAnarFireworks);
  } else {
    initAnarFireworks();
  }
})();

// --- GALLERY SEQUENCE SLIDER (6 IMAGES -> 1 VIDEO -> 6 IMAGES (NEW) -> REPEATING) ---
(function() {
  function initGallerySequence() {
    const track = document.getElementById("gallerySeqTrack");
    const prevBtn = document.getElementById("gallerySeqPrev");
    const nextBtn = document.getElementById("gallerySeqNext");
    const dots = document.querySelectorAll(".gallery-seq-dot");
    const slides = document.querySelectorAll(".gallery-seq-slide");

    if (!track || !prevBtn || !nextBtn || slides.length === 0) return;

    let currentIndex = 0;
    const totalSlides = slides.length; // 3

    function goToSlide(index) {
      // Pause video if playing when user leaves the video slide
      if (videoElem && !videoElem.paused) {
        videoElem.pause();
      }

      // Loop smoothly: 0 -> 1 -> 2 -> 0 ...
      currentIndex = (index + totalSlides) % totalSlides;
      track.style.transform = `translateX(-${currentIndex * 100}%)`;

      // Update dots if present
      if (dots && dots.length > 0) {
        dots.forEach((dot, idx) => {
          if (idx === currentIndex) {
            dot.classList.add("active");
            dot.setAttribute("aria-selected", "true");
          } else {
            dot.classList.remove("active");
            dot.setAttribute("aria-selected", "false");
          }
        });
      }
    }

    prevBtn.addEventListener("click", () => {
      goToSlide(currentIndex - 1);
    });

    nextBtn.addEventListener("click", () => {
      goToSlide(currentIndex + 1);
    });

    dots.forEach((dot, idx) => {
      dot.addEventListener("click", () => {
        goToSlide(idx);
      });
    });

    // Keyboard support (Left / Right arrows)
    const viewport = document.getElementById("gallerySeqViewport");
    if (viewport) {
      viewport.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          goToSlide(currentIndex - 1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          goToSlide(currentIndex + 1);
        }
      });

      // Touch swipe gestures for mobile & tablet
      let touchStartX = 0;
      let touchStartY = 0;

      viewport.addEventListener("touchstart", (e) => {
        touchStartX = e.changedTouches[0].clientX;
        touchStartY = e.changedTouches[0].clientY;
      }, { passive: true });

      viewport.addEventListener("touchend", (e) => {
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;
        const diffX = touchEndX - touchStartX;
        const diffY = touchEndY - touchStartY;
        if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
          if (diffX < 0) {
            goToSlide(currentIndex + 1);
          } else {
            goToSlide(currentIndex - 1);
          }
        }
      }, { passive: true });
    }

    // Video play/pause controller
    const playOrb = document.getElementById("videoPlayOrb");
    const videoElem = document.getElementById("galleryVideoElem");
    const videoContainer = document.getElementById("galleryVideoContainer");

    if (playOrb && videoElem && videoContainer) {
      function startVideo() {
        videoContainer.classList.add("is-playing");
        videoElem.setAttribute("controls", "true");
        videoElem.play().catch(function(err) {
          console.warn("Video playback:", err);
        });
      }

      playOrb.addEventListener("click", function(e) {
        e.stopPropagation();
        startVideo();
      });

      videoElem.addEventListener("ended", function() {
        videoContainer.classList.remove("is-playing");
        videoElem.removeAttribute("controls");
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGallerySequence);
  } else {
    initGallerySequence();
  }
})();
