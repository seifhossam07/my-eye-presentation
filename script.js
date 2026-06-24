/**
 * MY EYE PRESENTATION DECK — CORE LOGIC
 */

document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================================================
  // 1. SLIDE NAVIGATION MANAGEMENT
  // ==========================================================================
  const slides = document.querySelectorAll('.slide');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const currentSlideNumSpan = document.getElementById('current-slide-num');
  const totalSlidesNumSpan = document.getElementById('total-slides-num');
  const presProgressBar = document.getElementById('pres-progress-bar');
  
  let currentSlideIndex = 0;
  const totalSlides = slides.length;
  
  // Set total slide count in footer
  totalSlidesNumSpan.textContent = totalSlides;

  // Change Slide logic
  function showSlide(index) {
    // Check boundaries
    if (index < 0) {
      index = 0;
    } else if (index >= totalSlides) {
      index = totalSlides - 1;
    }
    
    // Update active class
    slides.forEach((slide, i) => {
      slide.classList.remove('active', 'prev-slide');
      if (i < index) {
        slide.classList.add('prev-slide');
      } else if (i === index) {
        slide.classList.add('active');
      }
    });

    currentSlideIndex = index;
    
    // Update Controls & Counter
    currentSlideNumSpan.textContent = currentSlideIndex + 1;
    presProgressBar.style.width = `${((currentSlideIndex + 1) / totalSlides) * 100}%`;
    
    // Enable/disable navigation buttons
    prevBtn.disabled = currentSlideIndex === 0;
    nextBtn.disabled = currentSlideIndex === totalSlides - 1;
    prevBtn.style.opacity = currentSlideIndex === 0 ? '0.3' : '1';
    nextBtn.style.opacity = currentSlideIndex === totalSlides - 1 ? '0.3' : '1';

    // Slide-Specific Action Initializations
    handleSlideTransitions(currentSlideIndex);
  }

  function nextSlide() {
    if (currentSlideIndex < totalSlides - 1) {
      showSlide(currentSlideIndex + 1);
    }
  }

  function prevSlide() {
    if (currentSlideIndex > 0) {
      showSlide(currentSlideIndex - 1);
    }
  }

  // Keyboard Event Listeners
  document.addEventListener('keydown', (e) => {
    switch(e.code) {
      case 'ArrowRight':
      case 'Space':
        e.preventDefault();
        nextSlide();
        break;
      case 'ArrowLeft':
      case 'Backspace':
        e.preventDefault();
        prevSlide();
        break;
    }
  });

  // Buttons Event Listeners
  nextBtn.addEventListener('click', nextSlide);
  prevBtn.addEventListener('click', prevSlide);

  // Swipe Gestures for Touch Screens
  let touchStartX = 0;
  let touchEndX = 0;
  
  document.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, false);

  document.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, false);

  function handleSwipe() {
    const threshold = 50; // pixels
    if (touchEndX < touchStartX - threshold) {
      nextSlide(); // Swiped left -> next slide
    }
    if (touchEndX > touchStartX + threshold) {
      prevSlide(); // Swiped right -> prev slide
    }
  }

  // ==========================================================================
  // 2. SLIDE-SPECIFIC TRANSITIONS & TRIGGER LOGIC
  // ==========================================================================
  
  // Slide 7 Stepper variables
  let stepIntervalId = null;
  const timelineSteps = document.querySelectorAll('.timeline-step');
  const timelineProgressBar = document.getElementById('timeline-progress-bar');

  // Slide 13 OCR variables
  let ocrIntervalId = null;
  
  // Slide 14 Object detection variables
  let objIntervalId = null;

  function handleSlideTransitions(index) {
    // Clear Slide 7 intervals when leaving it
    if (index !== 6) {
      clearTimelineStepping();
    }
    
    // Clear Slide 6 states when leaving it
    if (index !== 5) {
      resetSlide6Simulation();
    }
    
    // Clear Slide 13 OCR when leaving it
    if (index !== 12) {
      clearOcrAnimation();
    }

    // Clear Slide 14 Object detection when leaving it
    if (index !== 13) {
      clearObjectDetectionAnimation();
    }

    // Trigger Slide 7 step sequencer
    if (index === 6) {
      startTimelineStepping();
    }

    // Trigger Slide 13 OCR animation
    if (index === 12) {
      startOcrAnimation();
    }

    // Trigger Slide 14 Object detection animation
    if (index === 13) {
      startObjectDetectionAnimation();
    }
  }

  // Slide 13 OCR Animation
  function startOcrAnimation() {
    clearOcrAnimation();
    const lines = document.querySelectorAll('.document-panel .doc-line');
    if (lines.length === 0) return;
    
    let activeIndex = 0;
    ocrIntervalId = setInterval(() => {
      lines.forEach(l => l.className = 'doc-line');
      
      // Highlight current line
      lines[activeIndex].className = 'doc-line line-highlighted';
      
      // Make previous lines show as active (already read)
      for (let i = 0; i < activeIndex; i++) {
        lines[i].className = 'doc-line line-active';
      }
      
      activeIndex = (activeIndex + 1) % lines.length;
    }, 900);
  }

  function clearOcrAnimation() {
    if (ocrIntervalId) {
      clearInterval(ocrIntervalId);
      ocrIntervalId = null;
    }
    const lines = document.querySelectorAll('.document-panel .doc-line');
    lines.forEach((l, idx) => {
      l.className = 'doc-line';
      if (idx === 0) l.className = 'doc-line line-active';
      if (idx === 1) l.className = 'doc-line line-highlighted';
    });
  }

  // Slide 14 Object Detection box sequencer
  function startObjectDetectionAnimation() {
    clearObjectDetectionAnimation();
    const boxes = document.querySelectorAll('.viewport-analysis .object-node');
    if (boxes.length === 0) return;
    
    boxes.forEach(b => {
      b.style.opacity = '0';
      b.style.transform = 'scale(0.9)';
    });
    
    let index = 0;
    
    function showNextBox() {
      if (index < boxes.length) {
        boxes[index].style.opacity = '1';
        boxes[index].style.transform = 'scale(1)';
        index++;
        objIntervalId = setTimeout(showNextBox, 1000);
      } else {
        // Reset after sequence completes to loop it
        objIntervalId = setTimeout(() => {
          boxes.forEach(b => {
            b.style.opacity = '0';
            b.style.transform = 'scale(0.9)';
          });
          index = 0;
          showNextBox();
        }, 2000);
      }
    }
    
    // Start sequence
    showNextBox();
  }

  function clearObjectDetectionAnimation() {
    if (objIntervalId) {
      clearTimeout(objIntervalId);
      objIntervalId = null;
    }
    const boxes = document.querySelectorAll('.viewport-analysis .object-node');
    boxes.forEach(b => {
      b.style.opacity = '1';
      b.style.transform = 'none';
    });
  }

  // Slide 7 Step Sequencer
  function startTimelineStepping() {
    clearTimelineStepping();
    
    let currentStep = 1;
    
    // Reset all steps to default
    timelineSteps.forEach(step => {
      step.classList.remove('step-active', 'step-done');
    });
    timelineProgressBar.style.width = '0%';
    
    // Initialise first step
    timelineSteps[0].classList.add('step-active');
    
    // Periodically advance the timeline step for visual effect
    stepIntervalId = setInterval(() => {
      if (currentStep < 5) {
        const prevStepEl = timelineSteps[currentStep - 1];
        const nextStepEl = timelineSteps[currentStep];
        
        prevStepEl.classList.remove('step-active');
        prevStepEl.classList.add('step-done');
        nextStepEl.classList.add('step-active');
        
        currentStep++;
        timelineProgressBar.style.width = `${((currentStep - 1) / 4) * 100}%`;
      } else {
        // Complete the sequence: turn final step to "done"
        timelineSteps[4].classList.remove('step-active');
        timelineSteps[4].classList.add('step-done');
        clearInterval(stepIntervalId);
      }
    }, 1800);
  }

  function clearTimelineStepping() {
    if (stepIntervalId) {
      clearInterval(stepIntervalId);
      stepIntervalId = null;
    }
  }

  // Timeline manual interactivity
  timelineSteps.forEach((step, idx) => {
    step.addEventListener('click', () => {
      clearTimelineStepping();
      
      // Update steps styles manually based on selection
      timelineSteps.forEach((s, sIdx) => {
        s.classList.remove('step-active', 'step-done');
        if (sIdx < idx) {
          s.classList.add('step-done');
        } else if (sIdx === idx) {
          s.classList.add('step-active');
        }
      });
      timelineProgressBar.style.width = `${(idx / 4) * 100}%`;
    });
  });

  // ==========================================================================
  // 3. SLIDE 2 & SLIDE 8 INTERACTIVE EYE PUPIL MOUSE-TRACKER
  // ==========================================================================
  const problemEyeIris = document.getElementById('problem-eye-iris');
  const problemEyePupil = document.getElementById('problem-eye-pupil');
  const problemEyeReflection = document.getElementById('problem-eye-reflection');
  
  let mouseX = 0;
  let mouseY = 0;
  
  // Track Mouse movement relative to eye centers
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Only update tracking if Slide 2 is active
    if (slides[1].classList.contains('active')) {
      trackEye(problemEyeIris, problemEyePupil, problemEyeReflection);
    }
  });

  function trackEye(iris, pupil, reflection) {
    if (!iris || !pupil || !reflection) return;
    
    // Iris bounding box
    const rect = iris.getBoundingClientRect();
    const eyeCenterX = rect.left + rect.width / 2;
    const eyeCenterY = rect.top + rect.height / 2;
    
    const dx = mouseX - eyeCenterX;
    const dy = mouseY - eyeCenterY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    const maxOffset = 10; // Max pupil offset inside the sclera SVG space
    let moveX = 0;
    let moveY = 0;
    
    if (dist > 0) {
      const ratio = Math.min(maxOffset, dist) / dist;
      moveX = dx * ratio;
      moveY = dy * ratio;
    }
    
    // Update SVG attributes (base center coordinates of circle: cx=100, cy=100)
    pupil.setAttribute('cx', 100 + moveX);
    pupil.setAttribute('cy', 100 + moveY);
    
    // Reflection moves offset slightly less (reflection center: cx=94, cy=94)
    reflection.setAttribute('cx', 94 + moveX * 0.7);
    reflection.setAttribute('cy', 94 + moveY * 0.7);
  }

  // ==========================================================================
  // 4. SLIDE 6 INTERACTIVE GESTURE PHONE SIMULATION
  // ==========================================================================
  const interactivePhone = document.getElementById('interactive-phone');
  const voiceOverlayText = document.getElementById('voice-overlay-text');
  const mockupAudioWaves = document.getElementById('mockup-audio-waves');
  
  let isScanning = false;
  let speechTimeout = null;

  if (interactivePhone) {
    interactivePhone.addEventListener('click', (e) => {
      // Create ripple element
      const rect = interactivePhone.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      
      const ripple = document.createElement('div');
      ripple.className = 'ripple';
      ripple.style.left = `${clickX}px`;
      ripple.style.top = `${clickY}px`;
      
      interactivePhone.querySelector('.phone-screen').appendChild(ripple);
      
      // Remove ripple after animation finishes
      setTimeout(() => {
        ripple.remove();
      }, 500);

      // Simple click simulator flow
      simulateDoubleTapScan();
    });
  }

  function simulateDoubleTapScan() {
    if (isScanning) return;
    isScanning = true;
    
    if (speechTimeout) clearTimeout(speechTimeout);

    // Step 1: Trigger scan wave bouncing
    voiceOverlayText.textContent = "Scanning Environment...";
    voiceOverlayText.style.background = "rgba(157, 78, 221, 0.25)";
    voiceOverlayText.style.borderColor = "var(--color-purple)";
    mockupAudioWaves.classList.add('playing');
    
    // Step 2: Output speech text after 2 seconds
    speechTimeout = setTimeout(() => {
      voiceOverlayText.textContent = "🔊 \"Obstacle detected: Step 2 meters ahead.\"";
      voiceOverlayText.style.background = "rgba(0, 240, 255, 0.2)";
      voiceOverlayText.style.borderColor = "var(--color-electric)";
      
      // Keep waves bouncing slightly longer to simulate TTS speaking, then idle
      speechTimeout = setTimeout(() => {
        resetSlide6Simulation();
      }, 2500);
    }, 1800);
  }

  function resetSlide6Simulation() {
    isScanning = false;
    if (speechTimeout) clearTimeout(speechTimeout);
    if (voiceOverlayText) {
      voiceOverlayText.textContent = "Double Tap to Scan";
      voiceOverlayText.style.background = "rgba(0, 240, 255, 0.15)";
      voiceOverlayText.style.borderColor = "var(--color-electric)";
    }
    if (mockupAudioWaves) {
      mockupAudioWaves.classList.remove('playing');
    }
  }

  // ==========================================================================
  // 5. AMBIENT BACKGROUND PARTICLE GENERATOR
  // ==========================================================================
  const canvas = document.getElementById('ambient-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    
    // Resize Canvas
    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    }
    
    window.addEventListener('resize', resizeCanvas);
    
    // Particle Model
    class Particle {
      constructor() {
        this.reset();
      }
      
      reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 3 + 1;
        this.speedX = (Math.random() - 0.5) * 0.35;
        this.speedY = (Math.random() - 0.5) * 0.35;
        this.color = Math.random() > 0.55 ? 'rgba(0, 240, 255, ' : 'rgba(157, 78, 221, ';
        this.opacity = Math.random() * 0.4 + 0.1;
        this.pulseSpeed = Math.random() * 0.02 + 0.005;
        this.pulseDir = Math.random() > 0.5 ? 1 : -1;
      }
      
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        
        // Wrap around bounds
        if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
        if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
        
        // Pulse opacity
        this.opacity += this.pulseSpeed * this.pulseDir;
        if (this.opacity > 0.6 || this.opacity < 0.1) {
          this.pulseDir *= -1;
        }
      }
      
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `${this.color}${this.opacity})`;
        ctx.shadowBlur = this.size * 2;
        ctx.shadowColor = this.color === 'rgba(0, 240, 255, ' ? 'rgba(0, 240, 255, 0.5)' : 'rgba(157, 78, 221, 0.5)';
        ctx.fill();
        ctx.shadowBlur = 0; // Reset shadow for efficiency
      }
    }
    
    function initParticles() {
      particles = [];
      const particleCount = Math.floor((canvas.width * canvas.height) / 16000);
      for (let i = 0; i < Math.min(particleCount, 80); i++) {
        particles.push(new Particle());
      }
    }
    
    function animateParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      requestAnimationFrame(animateParticles);
    }
    
    // Initialise
    resizeCanvas();
    animateParticles();
  }

});
