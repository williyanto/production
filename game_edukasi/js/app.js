/**
 * Main Educational Game Controller for 4-Year-Old Children
 * Optimized for snappy, fast transitions and zero waiting!
 */

class EduGameApp {
  constructor() {
    this.stars = parseInt(localStorage.getItem('edu_game_stars') || '0', 10);
    this.currentMode = 'menu';
    
    // Spelling state
    this.spellingIndex = 0;
    this.spellingFilled = [];
    this.availableLetters = [];
    
    // Counting state
    this.countingIndex = 0;
    this.tappedItemIndices = new Set();

    // Balloon pop state
    this.balloonRound = 0;
    this.currentBalloonTarget = null;
    this.balloonOptions = [];
    this.balloonType = 'letter'; // 'letter' or 'number'

    // Custom Challenge state
    this.currentBalloonFilter = 'letters';
    this.settingsDataInitialized = false;

    // Star target and clown reward state
    this.starTarget = parseInt(localStorage.getItem('edu_star_target') || '10', 10);
    this.clownDuration = parseInt(localStorage.getItem('edu_clown_duration') || '10', 10);
    this.clownModel = localStorage.getItem('edu_clown_model') || 'random';
    this.lastClownMilestone = parseInt(localStorage.getItem('edu_last_clown_milestone') || '0', 10);
    this.pendingClownReward = false;
    this.clownTimer = null;
    this.currentLiveClownId = null;

    // Transition timer reference for auto-advance
    this.autoAdvanceTimer = null;
    this.autoAdvanceInterval = null;
    const savedAutoNext = localStorage.getItem('edu_auto_next_sec');
    this.autoNextSeconds = savedAutoNext !== null ? parseInt(savedAutoNext, 10) : 3;

    // Warna & Bentuk state
    this.shapesTarget = null;

    // Penjumlahan state
    this.additionState = null;
    this.numAddState = null;
    this.syllableState = null;
    this.daysState = null;
    this.positionState = null;
    this.gameLevels = (() => {
      try { return JSON.parse(localStorage.getItem('edu_game_levels') || '{}'); }
      catch (e) { return {}; }
    })();
    this.syllableShowIcon = false;
    this.syllableRecognition = null;
    this.isListeningSyllable = false;
    this.activeVoiceRec = null;
    this.activeVoiceBtn = null;
    this.wrongStreak = 0;

    // Pengurangan state
    this.subtractionState = null;

    // Level kesulitan matematika (5 | 10 | 20)
    this.mathMax = parseInt(localStorage.getItem('edu_math_max') || '10', 10);

    // 5 Mode Baru state
    this.memoryState = null;
    this.compareState = null;
    this.patternState = null;
    this.coloringIndex = 0;
    this.coloringColor = '#FF595E';
    this.riddleState = null;

    // Menjiplak, Urutkan Angka, Mengenal Jam
    this.tracingIndex = 0;
    this.tracingHasInk = false;
    this.tracingDrawing = false;
    this.tracingBrushSize = 26;
    this.tracingMaskCanvas = null;
    this.tracingInkCanvas = null;
    this.tracingCompleted = false;
    this.sequenceState = null;
    this.clockState = null;

    // Petunjuk (hint) & rapor belajar
    this.hintCooldown = false;
    this.stats = this.loadStats();

    // Motivational phrases (Warm, uplifting, never punishing)
    this.encouragePhrases = [
      'Ayo coba lagi, kamu pasti bisa! 🌈',
      'Hampir tepat! Yuk coba sekali lagi ya! ✨',
      'Tidak apa-apa sayang, ayo coba yang ini! 💪',
      'Tetap semangat! Kamu hebat sudah mencoba! ⭐',
      'Yuk kita perhatikan lagi sama-sama! 🔍'
    ];

    // Celebratory phrases
    this.praisePhrases = [
      'Horeee! Kamu hebat sekali! 🎉',
      'Pintar sekali! Jawabanmu benar! 🌟',
      'Luar biasa! Kamu sungguh jagoan! 🏆',
      'Wah betul! Mantap sekali! 🎈',
      'Juara! Lanjutkan ya teman kecil! 💖'
    ];

    this.initDOM();
    this.bindEvents();
    this.updateStarsDisplay();
    this.renderMascot('happy', 'Halo teman kecil! Mau belajar mengeja atau berhitung hari ini? 🎨');
  }

  initDOM() {
    this.dom = {
      starsCount: document.getElementById('stars-count'),
      btnMute: document.getElementById('btn-mute'),
      btnBgm: document.getElementById('btn-bgm'),
      btnFullscreen: document.getElementById('btn-fullscreen'),
      btnAlbum: document.getElementById('btn-album'),
      btnCloseAlbum: document.getElementById('btn-close-album'),
      albumOverlay: document.getElementById('album-overlay'),
      stickersGrid: document.getElementById('stickers-grid'),
      btnInfo: document.getElementById('btn-info'),
      btnAbout: document.getElementById('btn-about'),
      aboutOverlay: document.getElementById('about-overlay'),
      btnCloseAbout: document.getElementById('btn-close-about'),
      btnCloseInfo: document.getElementById('btn-close-info'),
      infoOverlay: document.getElementById('info-overlay'),
      btnResetStars: document.getElementById('btn-reset-stars'),
      btnHome: document.getElementById('btn-home'),
      screenTitle: document.getElementById('screen-title'),
      
      // Screens
      screenMenu: document.getElementById('screen-menu'),
      screenSpelling: document.getElementById('screen-spelling'),
      screenCounting: document.getElementById('screen-counting'),
      screenBalloons: document.getElementById('screen-balloons'),
      
      // Menu Mode Cards
      cardSpelling: document.getElementById('mode-card-spelling'),
      cardCounting: document.getElementById('mode-card-counting'),
      cardBalloons: document.getElementById('mode-card-balloons'),
      
      // Spelling Elements
      spellingIllustration: document.getElementById('spelling-illustration'),
      spellingSlotsContainer: document.getElementById('spelling-slots'),
      spellingBankContainer: document.getElementById('spelling-bank'),
      btnSpeakWord: document.getElementById('btn-speak-word'),
      btnResetWord: document.getElementById('btn-reset-word'),
      spellingCategory: document.getElementById('spelling-category'),
      
      // Counting Elements
      countingPrompt: document.getElementById('counting-prompt'),
      countingCounterBadge: document.getElementById('counting-counter-badge'),
      countingPlayground: document.getElementById('counting-playground'),
      countingOptions: document.getElementById('counting-options'),
      btnSpeakCounting: document.getElementById('btn-speak-counting'),
      btnResetCounting: document.getElementById('btn-reset-counting'),

      // Balloon Game Elements
      balloonTargetPrompt: document.getElementById('balloon-target-prompt'),
      balloonTargetSymbol: document.getElementById('balloon-target-symbol'),
      balloonsSky: document.getElementById('balloons-sky'),
      btnSpeakBalloon: document.getElementById('btn-speak-balloon'),
      btnRefreshBalloons: document.getElementById('btn-refresh-balloons'),
      
      // Mascot & Feedback
      mascotSvgContainer: document.getElementById('mascot-svg-container'),
      mascotSpeechText: document.getElementById('mascot-speech-text'),
      motivationBanner: document.getElementById('motivation-banner'),
      motivationText: document.getElementById('motivation-text'),
      
      // Celebration Modal
      celebrationOverlay: document.getElementById('celebration-overlay'),
      celebrationTitle: document.getElementById('celebration-title'),
      celebrationMessage: document.getElementById('celebration-message'),
      btnCelebrationNext: document.getElementById('btn-celebration-next'),
      btnCelebrationNextLabel: document.getElementById('btn-celebration-next-label'),
      btnCelebrationHome: document.getElementById('btn-celebration-home'),

      // Settings Screen Elements
      screenSettings: document.getElementById('screen-settings'),
      btnSettingsNav: document.getElementById('btn-settings-nav'),
      btnBackSettings: document.getElementById('btn-back-settings'),
      setTabBtnClown: document.getElementById('set-tab-btn-clown'),
      setTabBtnWord: document.getElementById('set-tab-btn-word'),
      setTabBtnCount: document.getElementById('set-tab-btn-count'),
      setTabBtnBalloon: document.getElementById('set-tab-btn-balloon'),
      setTabContentClown: document.getElementById('set-tab-content-clown'),
      setTabContentWord: document.getElementById('set-tab-content-word'),
      setTabContentCount: document.getElementById('set-tab-content-count'),
      setTabContentBalloon: document.getElementById('set-tab-content-balloon'),
      inputCustomStarTarget: document.getElementById('input-custom-star-target'),
      btnSaveStarTarget: document.getElementById('btn-save-star-target'),
      inputCustomAutoNext: document.getElementById('input-custom-auto-next'),
      btnSaveAutoNext: document.getElementById('btn-save-auto-next'),
      btnPreviewClown: document.getElementById('btn-preview-clown'),
      clownModelsSelectionGrid: document.getElementById('clown-models-selection-grid'),
      inputSettingsWord: document.getElementById('input-settings-word'),
      btnPlaySettingsWord: document.getElementById('btn-play-settings-word'),
      settingsWordsPresets: document.getElementById('settings-words-presets'),
      settingsNumberButtons: document.getElementById('settings-number-buttons'),
      settingsBalloonGrid: document.getElementById('settings-balloon-grid'),
      settingsBalloonFilterLetters: document.getElementById('settings-balloon-filter-letters'),
      settingsBalloonFilterNumbers: document.getElementById('settings-balloon-filter-numbers'),

      // Dancing Clown Milestone Reward Overlay Elements
      clownRewardOverlay: document.getElementById('clown-reward-overlay'),
      clownRewardTitle: document.getElementById('clown-reward-title'),
      clownCountdownTimer: document.getElementById('clown-countdown-timer'),
      clownSvgStage: document.getElementById('clown-svg-stage'),
      btnCloseClownReward: document.getElementById('btn-close-clown-reward'),
      gameLevelBar: document.getElementById('game-level-bar'),

      // Warna & Bentuk
      screenShapes: document.getElementById('screen-shapes'),
      cardShapes: document.getElementById('mode-card-shapes'),
      shapesPrompt: document.getElementById('shapes-prompt'),
      shapesTargetBadge: document.getElementById('shapes-target-badge'),
      shapesOptions: document.getElementById('shapes-options'),
      btnSpeakShapes: document.getElementById('btn-speak-shapes'),
      btnRefreshShapes: document.getElementById('btn-refresh-shapes'),

      // Penjumlahan
      screenAddition: document.getElementById('screen-addition'),
      cardAddition: document.getElementById('mode-card-addition'),
      additionPrompt: document.getElementById('addition-prompt'),
      addNumA: document.getElementById('add-num-a'),
      addNumB: document.getElementById('add-num-b'),
      additionGroupA: document.getElementById('addition-group-a'),
      additionGroupB: document.getElementById('addition-group-b'),
      additionOptions: document.getElementById('addition-options'),
      btnSpeakAddition: document.getElementById('btn-speak-addition'),
      btnRefreshAddition: document.getElementById('btn-refresh-addition'),

      // Tambah Angka (1-10, 5 Pilihan)
      screenNumAdd: document.getElementById('screen-numadd'),
      cardNumAdd: document.getElementById('mode-card-numadd'),
      numAddPrompt: document.getElementById('numadd-prompt'),
      numAddCardA: document.getElementById('numadd-card-a'),
      numAddCardB: document.getElementById('numadd-card-b'),
      numAddCardQ: document.getElementById('numadd-card-q'),
      numAddOptions: document.getElementById('numadd-options'),
      btnSpeakNumAdd: document.getElementById('btn-speak-numadd'),
      btnRefreshNumAdd: document.getElementById('btn-refresh-numadd'),

      // Eja Suku Kata (ME-JA = MEJA)
      screenSyllable: document.getElementById('screen-syllable'),
      cardSyllable: document.getElementById('mode-card-syllable'),
      syllableIconBox: document.getElementById('syllable-icon-box'),
      syllablePartA: document.getElementById('syllable-part-a'),
      syllablePartB: document.getElementById('syllable-part-b'),
      syllableAnswerBox: document.getElementById('syllable-answer-box'),
      syllableOptions: document.getElementById('syllable-options'),
      btnToggleSyllableIcon: document.getElementById('btn-toggle-syllable-icon'),
      syllableToggleEmoji: document.getElementById('syllable-toggle-emoji'),
      syllableToggleLabel: document.getElementById('syllable-toggle-label'),
      btnSpeakSyllable: document.getElementById('btn-speak-syllable'),
      btnRefreshSyllable: document.getElementById('btn-refresh-syllable'),
      btnVoiceSyllable: document.getElementById('btn-voice-syllable'),
      btnVoiceSyllableLabel: document.getElementById('btn-voice-syllable-label'),
      syllableVoiceStatus: document.getElementById('syllable-voice-status'),

      // Pengurangan
      screenSubtraction: document.getElementById('screen-subtraction'),
      cardSubtraction: document.getElementById('mode-card-subtraction'),
      subtractionPrompt: document.getElementById('subtraction-prompt'),
      subNumA: document.getElementById('sub-num-a'),
      subNumB: document.getElementById('sub-num-b'),
      subTakenCount: document.getElementById('sub-taken-count'),
      subtractionItemsA: document.getElementById('subtraction-items-a'),
      subtractionItemsB: document.getElementById('subtraction-items-b'),
      subtractionPlayground: document.getElementById('subtraction-playground'),
      subtractionOptions: document.getElementById('subtraction-options'),
      btnSpeakSubtraction: document.getElementById('btn-speak-subtraction'),
      btnRefreshSubtraction: document.getElementById('btn-refresh-subtraction'),

      // Memori, Bandingkan, Pola, Mewarnai, Tebak Ciko
      screenMemory: document.getElementById('screen-memory'),
      cardMemory: document.getElementById('mode-card-memory'),
      memoryStatusPill: document.getElementById('memory-status-pill'),
      memoryGrid: document.getElementById('memory-grid'),
      btnRefreshMemory: document.getElementById('btn-refresh-memory'),

      screenCompare: document.getElementById('screen-compare'),
      cardCompare: document.getElementById('mode-card-compare'),
      comparePrompt: document.getElementById('compare-prompt'),
      compareBtnLeft: document.getElementById('compare-btn-left'),
      compareBtnRight: document.getElementById('compare-btn-right'),
      compareGroupLeft: document.getElementById('compare-group-left'),
      compareGroupRight: document.getElementById('compare-group-right'),
      compareVsBadge: document.getElementById('compare-vs-badge'),
      btnSpeakCompare: document.getElementById('btn-speak-compare'),
      btnRefreshCompare: document.getElementById('btn-refresh-compare'),

      screenPattern: document.getElementById('screen-pattern'),
      cardPattern: document.getElementById('mode-card-pattern'),
      patternSequence: document.getElementById('pattern-sequence'),
      patternOptions: document.getElementById('pattern-options'),
      btnSpeakPattern: document.getElementById('btn-speak-pattern'),
      btnRefreshPattern: document.getElementById('btn-refresh-pattern'),

      screenColoring: document.getElementById('screen-coloring'),
      cardColoring: document.getElementById('mode-card-coloring'),
      coloringTitlePill: document.getElementById('coloring-title-pill'),
      coloringCanvasWrap: document.getElementById('coloring-canvas-wrap'),
      coloringPalette: document.getElementById('coloring-palette'),
      btnClearColoring: document.getElementById('btn-clear-coloring'),
      btnNextColoring: document.getElementById('btn-next-coloring'),
      btnDoneColoring: document.getElementById('btn-done-coloring'),

      screenRiddle: document.getElementById('screen-riddle'),
      cardRiddle: document.getElementById('mode-card-riddle'),
      riddleClueText: document.getElementById('riddle-clue-text'),
      riddleOptions: document.getElementById('riddle-options'),
      btnSpeakRiddle: document.getElementById('btn-speak-riddle'),
      btnRefreshRiddle: document.getElementById('btn-refresh-riddle'),

      // Menjiplak, Urutkan Angka, Mengenal Jam
      screenTracing: document.getElementById('screen-tracing'),
      cardTracing: document.getElementById('mode-card-tracing'),
      tracingPrompt: document.getElementById('tracing-prompt'),
      tracingTargetPill: document.getElementById('tracing-target-pill'),
      tracingCanvas: document.getElementById('tracing-canvas'),
      btnClearTracing: document.getElementById('btn-clear-tracing'),
      btnSpeakTracing: document.getElementById('btn-speak-tracing'),
      btnNextTracing: document.getElementById('btn-next-tracing'),
      btnDoneTracing: document.getElementById('btn-done-tracing'),

      screenSequence: document.getElementById('screen-sequence'),
      cardSequence: document.getElementById('mode-card-sequence'),
      sequenceRow: document.getElementById('sequence-row'),
      sequenceOptions: document.getElementById('sequence-options'),
      btnSpeakSequence: document.getElementById('btn-speak-sequence'),
      btnRefreshSequence: document.getElementById('btn-refresh-sequence'),

      screenClock: document.getElementById('screen-clock'),
      cardClock: document.getElementById('mode-card-clock'),
      clockFaceWrap: document.getElementById('clock-face-wrap'),
      clockOptions: document.getElementById('clock-options'),
      btnSpeakClock: document.getElementById('btn-speak-clock'),
      btnRefreshClock: document.getElementById('btn-refresh-clock'),

      // Urutan Hari (Senin - Minggu)
      screenDays: document.getElementById('screen-days'),
      cardDays: document.getElementById('mode-card-days'),
      daysSequenceRow: document.getElementById('days-sequence-row'),
      daysOptions: document.getElementById('days-options'),
      btnSpeakDays: document.getElementById('btn-speak-days'),
      btnRefreshDays: document.getElementById('btn-refresh-days'),

      // Arah & Posisi
      screenPosition: document.getElementById('screen-position'),
      cardPosition: document.getElementById('mode-card-position'),
      positionStage: document.getElementById('position-stage'),
      positionOptions: document.getElementById('position-options'),
      btnSpeakPosition: document.getElementById('btn-speak-position'),
      btnRefreshPosition: document.getElementById('btn-refresh-position'),

      // Progres menu
      menuProgressLabel: document.getElementById('menu-progress-label'),
      menuProgressFill: document.getElementById('menu-progress-fill'),

      // Pop-up 3x salah seram
      scaryErrorOverlay: document.getElementById('scary-error-overlay'),
      btnScaryRetry: document.getElementById('btn-scary-retry')
    };
  }

  bindEvents() {
    // Navigation
    this.dom.btnHome.addEventListener('click', () => {
      soundEngine.playClick();
      this.clearAutoAdvance();
      this.switchScreen('menu');
    });

    this.dom.btnMute.addEventListener('click', () => {
      const isMuted = soundEngine.toggleMute();
      this.dom.btnMute.innerHTML = isMuted ? '🔇' : '🔊';
      soundEngine.playClick();
    });

    this.dom.btnBgm.addEventListener('click', () => {
      soundEngine.playClick();
      if (soundEngine.isBgmPlaying) {
        soundEngine.stopBgm();
        this.dom.btnBgm.style.background = '#FFFFFF';
      } else {
        soundEngine.startBgm();
        this.dom.btnBgm.style.background = '#FEF08A';
      }
    });

    this.dom.btnFullscreen.addEventListener('click', () => {
      soundEngine.playClick();
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    });
    // Sembunyikan tombol layar penuh di perangkat yang tidak mendukung (mis. iPhone Safari)
    if (!document.fullscreenEnabled || !document.documentElement.requestFullscreen) {
      this.dom.btnFullscreen.style.display = 'none';
    }

    // Sticker Album
    this.dom.btnAlbum.addEventListener('click', () => {
      soundEngine.playPop();
      this.openAlbumModal();
    });

    this.dom.btnCloseAlbum.addEventListener('click', () => {
      soundEngine.playClick();
      this.dom.albumOverlay.classList.remove('active');
    });

    // Parental Guide Info Modal
    if (this.dom.btnInfo) {
      this.dom.btnInfo.addEventListener('click', () => {
        soundEngine.playClick();
        this.renderReport();
        this.dom.infoOverlay.classList.add('active');
      });
    }
    if (this.dom.btnAbout && this.dom.aboutOverlay) {
      this.dom.btnAbout.addEventListener('click', () => {
        soundEngine.playClick();
        this.dom.aboutOverlay.classList.add('active');
      });
    }
    if (this.dom.btnCloseAbout && this.dom.aboutOverlay) {
      this.dom.btnCloseAbout.addEventListener('click', () => {
        soundEngine.playClick();
        this.dom.aboutOverlay.classList.remove('active');
      });
      this.dom.aboutOverlay.addEventListener('click', (e) => {
        if (e.target === this.dom.aboutOverlay) {
          this.dom.aboutOverlay.classList.remove('active');
        }
      });
    }

    if (this.dom.btnCloseInfo) {
      this.dom.btnCloseInfo.addEventListener('click', () => {
        soundEngine.playClick();
        this.dom.infoOverlay.classList.remove('active');
      });
    }

    // Close overlays when clicking outside modal dialog (backdrop click)
    [this.dom.albumOverlay, this.dom.infoOverlay].forEach(overlay => {
      if (overlay) {
        overlay.addEventListener('click', (e) => {
          if (e.target === overlay) {
            overlay.classList.remove('active');
          }
        });
      }
    });

    if (this.dom.btnResetStars) {
      this.dom.btnResetStars.addEventListener('click', () => {
        const confirmReset = confirm('Apakah Ayah/Bunda yakin ingin mereset koleksi bintang dan rapor belajar kembali ke 0?');
        if (confirmReset) {
          this.stars = 0;
          this.lastClownMilestone = 0;
          this.pendingClownReward = false;
          localStorage.setItem('edu_game_stars', '0');
          localStorage.setItem('edu_last_clown_milestone', '0');
          this.stats = this.defaultStats();
          this.saveStats();
          this.updateStarsDisplay();
          this.renderReport();
          soundEngine.playPop();
          alert('Bintang & rapor berhasil direset ke 0! ⭐');
        }
      });
    }

    // Petunjuk (hint) di semua mode permainan
    document.querySelectorAll('.btn-hint').forEach(btn => {
      btn.addEventListener('click', () => this.useHint());
    });

    // Tombol Kembali ke Menu Utama di setiap halaman permainan (delegasi + aman di mobile)
    document.addEventListener('click', (e) => {
      const backBtn = e.target.closest('.btn-back-menu');
      if (!backBtn) return;
      e.preventDefault();
      e.stopPropagation();
      this.clearAutoAdvance();
      this.switchScreen('menu');
      try { soundEngine.playClick(); } catch (err) {}
    });

    // Dukung tombol Back HP / Browser (Android/iOS swipe back)
    window.addEventListener('popstate', () => {
      if (this.dom.clownRewardOverlay && this.dom.clownRewardOverlay.classList.contains('active')) {
        this.stopClownReward();
        return;
      }
      if (this.dom.celebrationOverlay && this.dom.celebrationOverlay.classList.contains('active')) {
        this.closeCelebration();
        return;
      }
      if (this.dom.albumOverlay && this.dom.albumOverlay.classList.contains('active')) {
        this.dom.albumOverlay.classList.remove('active');
        return;
      }
      if (this.dom.infoOverlay && this.dom.infoOverlay.classList.contains('active')) {
        this.dom.infoOverlay.classList.remove('active');
        return;
      }
      if (this.currentMode !== 'menu') {
        this.clearAutoAdvance();
        this.switchScreen('menu', true);
      }
    });

    // Mode Warna & Bentuk
    if (this.dom.cardShapes) {
      this.dom.cardShapes.addEventListener('click', () => {
        soundEngine.playPop();
        this.startShapesMode();
      });
    }
    if (this.dom.btnSpeakShapes) {
      this.dom.btnSpeakShapes.addEventListener('click', () => {
        soundEngine.playClick();
        if (this.shapesTarget) soundEngine.speak(this.getShapesPromptText());
      });
    }
    if (this.dom.btnRefreshShapes) {
      this.dom.btnRefreshShapes.addEventListener('click', () => {
        soundEngine.playClick();
        this.loadShapesRound();
      });
    }

    // Mode Penjumlahan
    if (this.dom.cardAddition) {
      this.dom.cardAddition.addEventListener('click', () => {
        soundEngine.playPop();
        this.startAdditionMode();
      });
    }
    if (this.dom.btnSpeakAddition) {
      this.dom.btnSpeakAddition.addEventListener('click', () => {
        soundEngine.playClick();
        if (this.additionState) soundEngine.speak(this.getAdditionPromptText());
      });
    }
    if (this.dom.btnRefreshAddition) {
      this.dom.btnRefreshAddition.addEventListener('click', () => {
        soundEngine.playClick();
        this.loadAdditionRound();
      });
    }

    if (this.dom.btnScaryRetry) {
      this.dom.btnScaryRetry.addEventListener('click', () => {
        soundEngine.playClick();
        if (this.dom.scaryErrorOverlay) this.dom.scaryErrorOverlay.classList.remove('active');
      });
    }
    if (this.dom.scaryErrorOverlay) {
      this.dom.scaryErrorOverlay.addEventListener('click', (e) => {
        if (e.target === this.dom.scaryErrorOverlay) {
          this.dom.scaryErrorOverlay.classList.remove('active');
        }
      });
    }

    if (this.dom.gameLevelBar) {
      this.dom.gameLevelBar.querySelectorAll('[data-game-level]').forEach((btn) => {
        btn.addEventListener('click', () => {
          soundEngine.playClick();
          this.setGameLevel(Number(btn.dataset.gameLevel) || 1);
        });
      });
    }

    document.querySelectorAll('[data-voice-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundEngine.playClick();
        this.toggleGenericVoiceAnswer(btn.dataset.voiceMode, btn);
      });
    });

    // Mode Tambah Angka (1-10)
    if (this.dom.cardNumAdd) {
      this.dom.cardNumAdd.addEventListener('click', () => {
        soundEngine.playPop();
        this.startNumAddMode();
      });
    }
    if (this.dom.btnSpeakNumAdd) {
      this.dom.btnSpeakNumAdd.addEventListener('click', () => {
        soundEngine.playClick();
        if (this.numAddState) soundEngine.speak(this.getNumAddPromptText());
      });
    }
    if (this.dom.btnRefreshNumAdd) {
      this.dom.btnRefreshNumAdd.addEventListener('click', () => {
        soundEngine.playClick();
        this.loadNumAddRound();
      });
    }
    if (this.dom.numAddCardA) {
      this.dom.numAddCardA.addEventListener('click', () => {
        soundEngine.playPop();
        if (this.numAddState) soundEngine.speak(`${this.numAddState.a}`);
      });
    }
    if (this.dom.numAddCardB) {
      this.dom.numAddCardB.addEventListener('click', () => {
        soundEngine.playPop();
        if (this.numAddState) soundEngine.speak(`${this.numAddState.b}`);
      });
    }

    // Mode Eja Suku Kata (ME-JA = MEJA)
    if (this.dom.cardSyllable) {
      this.dom.cardSyllable.addEventListener('click', () => {
        soundEngine.playPop();
        this.startSyllableMode();
      });
    }
    if (this.dom.btnToggleSyllableIcon) {
      this.dom.btnToggleSyllableIcon.addEventListener('click', () => {
        soundEngine.playClick();
        this.syllableShowIcon = !this.syllableShowIcon;
        this.updateSyllableIconVisibility();
      });
    }
    if (this.dom.btnSpeakSyllable) {
      this.dom.btnSpeakSyllable.addEventListener('click', () => {
        soundEngine.playClick();
        if (this.syllableState) {
          const { a, b } = this.syllableState;
          soundEngine.speak(`${a.toLowerCase()}, ${b.toLowerCase()}, dibaca apa?`);
        }
      });
    }
    if (this.dom.btnRefreshSyllable) {
      this.dom.btnRefreshSyllable.addEventListener('click', () => {
        soundEngine.playClick();
        this.loadSyllableRound();
      });
    }
    if (this.dom.btnVoiceSyllable) {
      this.dom.btnVoiceSyllable.addEventListener('click', () => {
        soundEngine.playClick();
        this.toggleSyllableVoiceAnswer();
      });
    }
    if (this.dom.syllablePartA) {
      this.dom.syllablePartA.addEventListener('click', () => {
        soundEngine.playPop();
        if (this.syllableState) soundEngine.speak(this.syllableState.a.toLowerCase());
      });
    }
    if (this.dom.syllablePartB) {
      this.dom.syllablePartB.addEventListener('click', () => {
        soundEngine.playPop();
        if (this.syllableState) soundEngine.speak(this.syllableState.b.toLowerCase());
      });
    }
    if (this.dom.syllableIconBox) {
      this.dom.syllableIconBox.addEventListener('click', () => {
        soundEngine.playPop();
        if (this.syllableState) soundEngine.speak(this.syllableState.word.toLowerCase());
      });
    }

    // Mode Pengurangan
    if (this.dom.cardSubtraction) {
      this.dom.cardSubtraction.addEventListener('click', () => {
        soundEngine.playPop();
        this.startSubtractionMode();
      });
    }
    if (this.dom.btnSpeakSubtraction) {
      this.dom.btnSpeakSubtraction.addEventListener('click', () => {
        soundEngine.playClick();
        if (this.subtractionState) soundEngine.speak(this.getSubtractionPromptText());
      });
    }
    if (this.dom.btnRefreshSubtraction) {
      this.dom.btnRefreshSubtraction.addEventListener('click', () => {
        soundEngine.playClick();
        this.loadSubtractionRound();
      });
    }

    // Mode Memori Kartu
    if (this.dom.cardMemory) this.dom.cardMemory.addEventListener('click', () => { soundEngine.playPop(); this.startMemoryMode(); });
    if (this.dom.btnRefreshMemory) this.dom.btnRefreshMemory.addEventListener('click', () => { soundEngine.playClick(); this.loadMemoryRound(); });

    // Mode Bandingkan
    if (this.dom.cardCompare) this.dom.cardCompare.addEventListener('click', () => { soundEngine.playPop(); this.startCompareMode(); });
    if (this.dom.compareBtnLeft) this.dom.compareBtnLeft.addEventListener('click', () => this.handleCompareChoice('left'));
    if (this.dom.compareBtnRight) this.dom.compareBtnRight.addEventListener('click', () => this.handleCompareChoice('right'));
    if (this.dom.btnSpeakCompare) this.dom.btnSpeakCompare.addEventListener('click', () => { soundEngine.playClick(); if (this.compareState) soundEngine.speak(this.compareState.promptSpeak); });
    if (this.dom.btnRefreshCompare) this.dom.btnRefreshCompare.addEventListener('click', () => { soundEngine.playClick(); this.loadCompareRound(); });

    // Mode Tebak Pola
    if (this.dom.cardPattern) this.dom.cardPattern.addEventListener('click', () => { soundEngine.playPop(); this.startPatternMode(); });
    if (this.dom.btnSpeakPattern) this.dom.btnSpeakPattern.addEventListener('click', () => { soundEngine.playClick(); if (this.patternState) soundEngine.speak(this.patternState.speakText); });
    if (this.dom.btnRefreshPattern) this.dom.btnRefreshPattern.addEventListener('click', () => { soundEngine.playClick(); this.loadPatternRound(); });

    // Mode Mewarnai
    if (this.dom.cardColoring) this.dom.cardColoring.addEventListener('click', () => { soundEngine.playPop(); this.startColoringMode(); });
    if (this.dom.btnClearColoring) this.dom.btnClearColoring.addEventListener('click', () => { soundEngine.playClick(); this.renderColoringTemplate(); });
    if (this.dom.btnNextColoring) this.dom.btnNextColoring.addEventListener('click', () => { soundEngine.playClick(); this.coloringIndex = (this.coloringIndex + 1) % 4; this.renderColoringTemplate(); });
    if (this.dom.btnDoneColoring) this.dom.btnDoneColoring.addEventListener('click', () => this.finishColoring());

    // Mode Tebak Ciko
    if (this.dom.cardRiddle) this.dom.cardRiddle.addEventListener('click', () => { soundEngine.playPop(); this.startRiddleMode(); });
    if (this.dom.btnSpeakRiddle) this.dom.btnSpeakRiddle.addEventListener('click', () => { soundEngine.playClick(); if (this.riddleState) soundEngine.speak(this.riddleState.clue); });
    if (this.dom.btnRefreshRiddle) this.dom.btnRefreshRiddle.addEventListener('click', () => { soundEngine.playClick(); this.loadRiddleRound(); });

    // Mode Menjiplak Huruf & Angka
    if (this.dom.cardTracing) this.dom.cardTracing.addEventListener('click', () => { soundEngine.playPop(); this.startTracingMode(); });
    if (this.dom.btnClearTracing) this.dom.btnClearTracing.addEventListener('click', () => { soundEngine.playClick(); this.renderTracingGuide(); });
    if (this.dom.btnSpeakTracing) this.dom.btnSpeakTracing.addEventListener('click', () => { soundEngine.playClick(); const ch = this.getTracingChars()[this.tracingIndex]; soundEngine.speak(`Ayo ikuti garis ${ch}`); });
    if (this.dom.btnNextTracing) this.dom.btnNextTracing.addEventListener('click', () => { soundEngine.playClick(); this.tracingIndex = (this.tracingIndex + 1) % this.getTracingChars().length; this.renderTracingGuide(); });
    if (this.dom.btnDoneTracing) this.dom.btnDoneTracing.addEventListener('click', () => this.finishTracing());
    document.querySelectorAll('.btn-brush-size').forEach(btn => {
      btn.addEventListener('click', () => {
        soundEngine.playClick();
        this.tracingBrushSize = parseInt(btn.getAttribute('data-size'), 10) || 26;
        document.querySelectorAll('.btn-brush-size').forEach(b => b.classList.toggle('active', b === btn));
      });
    });
    this.initTracingCanvasEvents();

    // Mode Urutkan Angka
    if (this.dom.cardSequence) this.dom.cardSequence.addEventListener('click', () => { soundEngine.playPop(); this.startSequenceMode(); });
    if (this.dom.btnSpeakSequence) this.dom.btnSpeakSequence.addEventListener('click', () => { soundEngine.playClick(); if (this.sequenceState) soundEngine.speak(this.sequenceState.speakText); });
    if (this.dom.btnRefreshSequence) this.dom.btnRefreshSequence.addEventListener('click', () => { soundEngine.playClick(); this.loadSequenceRound(); });

    // Mode Mengenal Jam
    if (this.dom.cardClock) this.dom.cardClock.addEventListener('click', () => { soundEngine.playPop(); this.startClockMode(); });
    if (this.dom.btnSpeakClock) this.dom.btnSpeakClock.addEventListener('click', () => { soundEngine.playClick(); soundEngine.speak('Sekarang pukul berapa ya? Lihat jarum pendeknya!'); });
    if (this.dom.btnRefreshClock) this.dom.btnRefreshClock.addEventListener('click', () => { soundEngine.playClick(); this.loadClockRound(); });

    // Mode Urutan Hari
    if (this.dom.cardDays) this.dom.cardDays.addEventListener('click', () => { soundEngine.playPop(); this.startDaysMode(); });
    if (this.dom.btnSpeakDays) this.dom.btnSpeakDays.addEventListener('click', () => {
      soundEngine.playClick();
      if (this.daysState) soundEngine.speak(this.daysState.speakText);
    });
    if (this.dom.btnRefreshDays) this.dom.btnRefreshDays.addEventListener('click', () => { soundEngine.playClick(); this.loadDaysRound(); });

    // Mode Arah & Posisi
    if (this.dom.cardPosition) this.dom.cardPosition.addEventListener('click', () => { soundEngine.playPop(); this.startPositionMode(); });
    if (this.dom.btnSpeakPosition) this.dom.btnSpeakPosition.addEventListener('click', () => {
      soundEngine.playClick();
      soundEngine.speak('Di mana posisi Ciko terhadap kotak?');
    });
    if (this.dom.btnRefreshPosition) this.dom.btnRefreshPosition.addEventListener('click', () => { soundEngine.playClick(); this.loadPositionRound(); });

    // Level Kesulitan Matematika di Pengaturan
    document.querySelectorAll('.btn-math-level-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        soundEngine.playClick();
        const maxVal = parseInt(btn.getAttribute('data-max'), 10) || 10;
        this.mathMax = maxVal;
        localStorage.setItem('edu_math_max', maxVal.toString());
        document.querySelectorAll('.btn-math-level-pill').forEach(p => p.classList.toggle('active', p === btn));
      });
    });

    // Menu Cards
    this.dom.cardSpelling.addEventListener('click', () => {
      soundEngine.playPop();
      this.startSpellingMode();
    });

    this.dom.cardCounting.addEventListener('click', () => {
      soundEngine.playPop();
      this.startCountingMode();
    });

    this.dom.cardBalloons.addEventListener('click', () => {
      soundEngine.playPop();
      this.startBalloonsMode();
    });

    // Settings & Customization Page Navigation
    if (this.dom.btnSettingsNav) {
      this.dom.btnSettingsNav.addEventListener('click', () => {
        soundEngine.playClick();
        this.switchScreen('settings');
      });
    }

    if (this.dom.btnBackSettings) {
      this.dom.btnBackSettings.addEventListener('click', () => {
        soundEngine.playClick();
        this.switchScreen('menu');
      });
    }

    // Tabs inside Settings Page
    if (this.dom.setTabBtnClown) {
      this.dom.setTabBtnClown.addEventListener('click', () => {
        soundEngine.playClick();
        this.switchSettingsTab('clown');
      });
    }
    if (this.dom.setTabBtnWord) {
      this.dom.setTabBtnWord.addEventListener('click', () => {
        soundEngine.playClick();
        this.switchSettingsTab('word');
      });
    }
    if (this.dom.setTabBtnCount) {
      this.dom.setTabBtnCount.addEventListener('click', () => {
        soundEngine.playClick();
        this.switchSettingsTab('count');
      });
    }
    if (this.dom.setTabBtnBalloon) {
      this.dom.setTabBtnBalloon.addEventListener('click', () => {
        soundEngine.playClick();
        this.switchSettingsTab('balloon');
      });
    }

    // Star Target Setting in Settings Page
    const starPills = document.querySelectorAll('.btn-star-target-pill');
    starPills.forEach(pill => {
      pill.addEventListener('click', () => {
        soundEngine.playClick();
        starPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const targetVal = parseInt(pill.getAttribute('data-target'), 10);
        this.setStarTarget(targetVal);
        if (this.dom.inputCustomStarTarget) this.dom.inputCustomStarTarget.value = targetVal;
      });
    });

    if (this.dom.btnSaveStarTarget && this.dom.inputCustomStarTarget) {
      this.dom.btnSaveStarTarget.addEventListener('click', () => {
        soundEngine.playClick();
        const customVal = parseInt(this.dom.inputCustomStarTarget.value, 10);
        if (!isNaN(customVal) && customVal > 0) {
          starPills.forEach(p => p.classList.remove('active'));
          this.setStarTarget(customVal);
          alert(`Target Bintang berhasil diatur ke ${customVal} ⭐!`);
        }
      });
    }

    // Clown Duration Setting
    const durationPills = document.querySelectorAll('.btn-clown-duration-pill');
    durationPills.forEach(pill => {
      pill.addEventListener('click', () => {
        soundEngine.playClick();
        durationPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const durVal = parseInt(pill.getAttribute('data-duration'), 10);
        this.setClownDuration(durVal);
      });
    });

    // Auto-Next Setting
    const autoNextPills = document.querySelectorAll('.btn-auto-next-pill');
    autoNextPills.forEach(pill => {
      pill.addEventListener('click', () => {
        soundEngine.playClick();
        autoNextPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const secVal = parseInt(pill.getAttribute('data-auto'), 10);
        this.setAutoNextSeconds(secVal);
        if (this.dom.inputCustomAutoNext) this.dom.inputCustomAutoNext.value = secVal;
      });
    });

    if (this.dom.btnSaveAutoNext && this.dom.inputCustomAutoNext) {
      this.dom.btnSaveAutoNext.addEventListener('click', () => {
        soundEngine.playClick();
        const customVal = parseInt(this.dom.inputCustomAutoNext.value, 10);
        if (!isNaN(customVal) && customVal >= 0 && customVal <= 30) {
          autoNextPills.forEach(p => {
            p.classList.toggle('active', parseInt(p.getAttribute('data-auto'), 10) === customVal);
          });
          this.setAutoNextSeconds(customVal);
          alert(customVal === 0 ? 'Lanjut main diatur ke Manual (Klik)!' : `Lanjut main otomatis diatur ke ${customVal} detik! ⏩`);
        }
      });
    }

    // Preview Clown Reward Button
    if (this.dom.btnPreviewClown) {
      this.dom.btnPreviewClown.addEventListener('click', () => {
        soundEngine.playPop();
        this.startClownReward();
      });
    }

    // Dancing Clown Overlay Controls
    if (this.dom.btnSwitchClownLive) {
      this.dom.btnSwitchClownLive.addEventListener('click', () => {
        soundEngine.playHornHonk();
        this.switchClownLive();
      });
    }

    if (this.dom.btnCloseClownReward) {
      this.dom.btnCloseClownReward.addEventListener('click', () => {
        soundEngine.playClick();
        this.stopClownReward();
      });
    }

    // Custom Word Form inside Settings
    if (this.dom.btnPlaySettingsWord) {
      this.dom.btnPlaySettingsWord.addEventListener('click', () => {
        this.handleSettingsWordSubmit();
      });
    }

    if (this.dom.inputSettingsWord) {
      this.dom.inputSettingsWord.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          this.handleSettingsWordSubmit();
        }
      });
    }

    // Custom Balloon Filters inside Settings
    if (this.dom.settingsBalloonFilterLetters) {
      this.dom.settingsBalloonFilterLetters.addEventListener('click', () => {
        soundEngine.playClick();
        this.setSettingsBalloonFilter('letters');
      });
    }

    if (this.dom.settingsBalloonFilterNumbers) {
      this.dom.settingsBalloonFilterNumbers.addEventListener('click', () => {
        soundEngine.playClick();
        this.setSettingsBalloonFilter('numbers');
      });
    }

    // Speak buttons
    this.dom.btnSpeakWord.addEventListener('click', () => {
      soundEngine.playClick();
      const currentWord = WORDS_DATABASE[this.spellingIndex];
      soundEngine.speak(currentWord.soundText + '. ' + currentWord.sentence);
    });

    this.dom.btnResetWord.addEventListener('click', () => {
      soundEngine.playClick();
      this.resetCurrentSpellingWord();
    });

    this.dom.btnSpeakCounting.addEventListener('click', () => {
      soundEngine.playClick();
      const currentCount = NUMBERS_DATABASE[this.countingIndex];
      soundEngine.speak(currentCount.voicePrompt);
    });

    this.dom.btnResetCounting.addEventListener('click', () => {
      soundEngine.playClick();
      this.loadCountingQuestion();
    });

    this.dom.spellingIllustration.addEventListener('click', () => {
      soundEngine.playPop();
      const currentWord = WORDS_DATABASE[this.spellingIndex];
      soundEngine.speak(currentWord.soundText);
    });

    this.dom.btnSpeakBalloon.addEventListener('click', () => {
      soundEngine.playClick();
      this.speakBalloonPrompt();
    });

    this.dom.btnRefreshBalloons.addEventListener('click', () => {
      soundEngine.playClick();
      this.loadBalloonRound();
    });

    // Mascot interactive tap (Easter Egg!)
    const mascotPhrases = [
      'Meong! Ciko senang belajar bersamamu! 🐾',
      'Halo teman pintar! Kamu anak hebat! ⭐',
      'Ayo terus kumpulkan bintangnya ya! 🎈',
      'Meong! Kamu sungguh jagoan kecil! 💖'
    ];
    this.dom.mascotSvgContainer.style.cursor = 'pointer';
    this.dom.mascotSvgContainer.title = 'Sentuh Ciko!';
    this.dom.mascotSvgContainer.addEventListener('click', () => {
      soundEngine.playMeow();
      const phrase = mascotPhrases[Math.floor(Math.random() * mascotPhrases.length)];
      this.renderMascot('cheer', phrase);
      soundEngine.speak(phrase);
      confetti.burst({ count: 25, x: window.innerWidth / 2, y: window.innerHeight * 0.85 });
    });

    // Celebration Next Button (Manual click required: user decides when to advance!)
    this.dom.btnCelebrationNext.addEventListener('click', (e) => {
      e.stopPropagation();
      soundEngine.playPop();
      this.triggerNextQuestionImmediately();
    });

    if (this.dom.btnCelebrationHome) {
      this.dom.btnCelebrationHome.addEventListener('click', (e) => {
        e.stopPropagation();
        soundEngine.playClick();
        this.closeCelebration();
        this.switchScreen('menu');
      });
    }

    // Keyboard support for desktop
    window.addEventListener('keydown', (e) => {
      if (this.dom.albumOverlay.classList.contains('active') ||
          this.dom.infoOverlay.classList.contains('active') ||
          this.dom.clownRewardOverlay.classList.contains('active')) {
        return;
      }

      if (this.dom.celebrationOverlay.classList.contains('active')) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.triggerNextQuestionImmediately();
        }
        return;
      }

      if (this.currentMode === 'spelling') {
        const key = e.key.toUpperCase();
        if (/^[A-Z]$/.test(key)) {
          const match = this.availableLetters.find(l => l.letter === key && !l.used);
          if (match) {
            this.handleLetterChoice(match);
          }
        } else if (e.key === 'Backspace') {
          for (let i = this.spellingFilled.length - 1; i >= 0; i--) {
            if (this.spellingFilled[i] !== null) {
              this.removeLetterFromSlot(i);
              break;
            }
          }
        }
      } else if (this.currentMode === 'counting') {
        const digit = parseInt(e.key, 10);
        if (!isNaN(digit)) {
          const numberData = NUMBERS_DATABASE[this.countingIndex];
          if (numberData.options.includes(digit)) {
            this.handleNumberChoice(digit, numberData.number);
          }
        }
      } else if (this.currentMode === 'addition' && this.additionState) {
        const digit = e.key === '0' ? 10 : parseInt(e.key, 10);
        if (!isNaN(digit) && this.additionState.options.includes(digit)) {
          this.handleAdditionChoice(digit, this.additionState.sum);
        }
      } else if (this.currentMode === 'subtraction' && this.subtractionState) {
        const digit = e.key === '0' ? 10 : parseInt(e.key, 10);
        if (!isNaN(digit) && this.subtractionState.options.includes(digit)) {
          this.handleSubtractionChoice(digit, this.subtractionState.diff);
        }
      }
    });
  }

  clearAutoAdvance() {
    if (this.autoAdvanceTimer) {
      clearTimeout(this.autoAdvanceTimer);
      this.autoAdvanceTimer = null;
    }
    if (this.autoAdvanceInterval) {
      clearInterval(this.autoAdvanceInterval);
      this.autoAdvanceInterval = null;
    }
  }

  triggerNextQuestionImmediately() {
    this.clearAutoAdvance();
    this.closeCelebration();

    if (this.pendingClownReward) {
      this.pendingClownReward = false;
      this.startClownReward();
      return;
    }

    if (this.currentMode === 'spelling') {
      this.spellingIndex = (this.spellingIndex + 1) % WORDS_DATABASE.length;
      this.loadSpellingQuestion();
    } else if (this.currentMode === 'counting') {
      this.countingIndex = (this.countingIndex + 1) % NUMBERS_DATABASE.length;
      this.loadCountingQuestion();
    } else if (this.currentMode === 'balloons') {
      this.loadBalloonRound();
    } else if (this.currentMode === 'shapes') {
      this.loadShapesRound();
    } else if (this.currentMode === 'addition') {
      this.loadAdditionRound();
    } else if (this.currentMode === 'numadd') {
      this.loadNumAddRound();
    } else if (this.currentMode === 'syllable') {
      this.loadSyllableRound();
    } else if (this.currentMode === 'subtraction') {
      this.loadSubtractionRound();
    } else if (this.currentMode === 'memory') {
      this.loadMemoryRound();
    } else if (this.currentMode === 'compare') {
      this.loadCompareRound();
    } else if (this.currentMode === 'pattern') {
      this.loadPatternRound();
    } else if (this.currentMode === 'coloring') {
      this.coloringIndex = (this.coloringIndex + 1) % 4;
      this.renderColoringTemplate();
    } else if (this.currentMode === 'riddle') {
      this.loadRiddleRound();
    } else if (this.currentMode === 'tracing') {
      this.tracingIndex = (this.tracingIndex + 1) % this.getTracingChars().length;
      this.renderTracingGuide();
    } else if (this.currentMode === 'sequence') {
      this.loadSequenceRound();
    } else if (this.currentMode === 'clock') {
      this.loadClockRound();
    } else if (this.currentMode === 'days') {
      this.loadDaysRound();
    } else if (this.currentMode === 'position') {
      this.loadPositionRound();
    }
  }

  switchScreen(screenName, fromPopState = false) {
    const prevMode = this.currentMode;
    this.currentMode = screenName;
    this.clearAutoAdvance();
    this.stopSyllableVoice();
    this.stopActiveVoice();

    if (this.dom.gameLevelBar) {
      const isGame = screenName !== 'menu' && screenName !== 'settings';
      this.dom.gameLevelBar.classList.toggle('hidden', !isGame);
      if (isGame) this.syncLevelBarUI(screenName);
    }

    if (!fromPopState && screenName !== 'menu' && prevMode === 'menu' && window.history && history.pushState) {
      try { history.pushState({ screen: screenName }, ''); } catch (e) {}
    }

    this.dom.screenMenu.classList.remove('active');
    this.dom.screenSpelling.classList.remove('active');
    this.dom.screenCounting.classList.remove('active');
    this.dom.screenBalloons.classList.remove('active');
    if (this.dom.screenShapes) this.dom.screenShapes.classList.remove('active');
    if (this.dom.screenAddition) this.dom.screenAddition.classList.remove('active');
    if (this.dom.screenNumAdd) this.dom.screenNumAdd.classList.remove('active');
    if (this.dom.screenSyllable) this.dom.screenSyllable.classList.remove('active');
    if (this.dom.screenSubtraction) this.dom.screenSubtraction.classList.remove('active');
    if (this.dom.screenMemory) this.dom.screenMemory.classList.remove('active');
    if (this.dom.screenCompare) this.dom.screenCompare.classList.remove('active');
    if (this.dom.screenPattern) this.dom.screenPattern.classList.remove('active');
    if (this.dom.screenColoring) this.dom.screenColoring.classList.remove('active');
    if (this.dom.screenRiddle) this.dom.screenRiddle.classList.remove('active');
    if (this.dom.screenTracing) this.dom.screenTracing.classList.remove('active');
    if (this.dom.screenSequence) this.dom.screenSequence.classList.remove('active');
    if (this.dom.screenClock) this.dom.screenClock.classList.remove('active');
    if (this.dom.screenDays) this.dom.screenDays.classList.remove('active');
    if (this.dom.screenPosition) this.dom.screenPosition.classList.remove('active');
    if (this.dom.screenSettings) this.dom.screenSettings.classList.remove('active');

    if (screenName === 'menu') {
      this.dom.screenMenu.classList.add('active');
      this.dom.screenTitle.textContent = '🌟 Belajar Ceria';
      this.updateMenuProgress();
      this.renderMascot('happy', 'Pilih permainan yang kamu sukai ya teman! 🎈');
      soundEngine.speak('Pilih permainan yang kamu sukai ya!');
    } else if (screenName === 'spelling') {
      this.dom.screenSpelling.classList.add('active');
      this.dom.screenTitle.textContent = '🔤 Belajar Mengeja';
    } else if (screenName === 'counting') {
      this.dom.screenCounting.classList.add('active');
      this.dom.screenTitle.textContent = '🔢 Belajar Berhitung';
    } else if (screenName === 'balloons') {
      this.dom.screenBalloons.classList.add('active');
      this.dom.screenTitle.textContent = '🎈 Pecahkan Balon';
    } else if (screenName === 'shapes') {
      this.dom.screenShapes.classList.add('active');
      this.dom.screenTitle.textContent = '🎨 Warna & Bentuk';
    } else if (screenName === 'addition') {
      this.dom.screenAddition.classList.add('active');
      this.dom.screenTitle.textContent = '➕ Penjumlahan';
    } else if (screenName === 'numadd') {
      this.dom.screenNumAdd.classList.add('active');
      this.dom.screenTitle.textContent = '1️⃣ Tambah Angka';
    } else if (screenName === 'syllable') {
      this.dom.screenSyllable.classList.add('active');
      this.dom.screenTitle.textContent = '📖 Eja Suku Kata';
    } else if (screenName === 'subtraction') {
      this.dom.screenSubtraction.classList.add('active');
      this.dom.screenTitle.textContent = '➖ Pengurangan';
    } else if (screenName === 'memory') {
      this.dom.screenMemory.classList.add('active');
      this.dom.screenTitle.textContent = '🃏 Memori Kartu';
    } else if (screenName === 'compare') {
      this.dom.screenCompare.classList.add('active');
      this.dom.screenTitle.textContent = '⚖️ Bandingkan';
    } else if (screenName === 'pattern') {
      this.dom.screenPattern.classList.add('active');
      this.dom.screenTitle.textContent = '🧩 Tebak Pola';
    } else if (screenName === 'coloring') {
      this.dom.screenColoring.classList.add('active');
      this.dom.screenTitle.textContent = '🖍️ Mewarnai';
    } else if (screenName === 'riddle') {
      this.dom.screenRiddle.classList.add('active');
      this.dom.screenTitle.textContent = '🕵️ Tebak Ciko';
    } else if (screenName === 'tracing') {
      this.dom.screenTracing.classList.add('active');
      this.dom.screenTitle.textContent = '✍️ Menjiplak';
    } else if (screenName === 'sequence') {
      this.dom.screenSequence.classList.add('active');
      this.dom.screenTitle.textContent = '🔢 Urutkan Angka';
    } else if (screenName === 'clock') {
      this.dom.screenClock.classList.add('active');
      this.dom.screenTitle.textContent = '🕒 Mengenal Jam';
    } else if (screenName === 'days') {
      this.dom.screenDays.classList.add('active');
      this.dom.screenTitle.textContent = '📅 Urutan Hari';
    } else if (screenName === 'position') {
      this.dom.screenPosition.classList.add('active');
      this.dom.screenTitle.textContent = '🧭 Arah & Posisi';
    } else if (screenName === 'settings') {
      this.dom.screenSettings.classList.add('active');
      this.dom.screenTitle.textContent = '⚙️ Pengaturan & Kustom';
      this.openSettingsScreen('clown');
      this.renderMascot('happy', 'Di sini kamu bisa atur badut joget dan kustom belajar! 🎪');
    }
  }

  getGameLevel(mode = this.currentMode) {
    const lv = Number(this.gameLevels[mode]);
    return (lv >= 1 && lv <= 3) ? lv : 1;
  }

  syncLevelBarUI(mode = this.currentMode) {
    if (!this.dom.gameLevelBar) return;
    const activeLv = this.getGameLevel(mode);
    this.dom.gameLevelBar.querySelectorAll('[data-game-level]').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.gameLevel) === activeLv);
    });
  }

  setGameLevel(level) {
    const lv = Math.min(3, Math.max(1, Number(level) || 1));
    this.gameLevels[this.currentMode] = lv;
    try { localStorage.setItem('edu_game_levels', JSON.stringify(this.gameLevels)); } catch (e) {}
    this.syncLevelBarUI(this.currentMode);
    this.triggerNextQuestionImmediately();
    this.renderMascot('happy', `Level ${lv} dipilih! Semangat bermain! 🎯`);
  }

  addStar() {
    this.wrongStreak = 0;
    this.stars++;
    localStorage.setItem('edu_game_stars', this.stars.toString());
    this.recordProgress(this.currentMode);
    soundEngine.playStar();

    // Check if star reward milestone is reached
    const milestoneDiff = this.stars - this.lastClownMilestone;
    if (this.starTarget > 0 && milestoneDiff >= this.starTarget) {
      this.lastClownMilestone = this.stars;
      localStorage.setItem('edu_last_clown_milestone', this.lastClownMilestone.toString());
      this.pendingClownReward = true;
    }
    this.updateStarsDisplay();

    // Animasi badge bintang
    const badge = document.querySelector('.stars-badge');
    if (badge) {
      badge.classList.remove('star-bump');
      void badge.offsetWidth;
      badge.classList.add('star-bump');
    }
  }

  updateStarsDisplay() {
    this.dom.starsCount.textContent = this.stars;
    this.updateMenuProgress();
  }

  updateMenuProgress() {
    if (!this.dom.menuProgressLabel || !this.dom.menuProgressFill) return;
    const target = Math.max(1, this.starTarget || 10);
    const into = Math.max(0, Math.min(target, this.stars - this.lastClownMilestone));
    const left = target - into;
    this.dom.menuProgressFill.style.width = `${(into / target) * 100}%`;
    this.dom.menuProgressLabel.textContent = this.pendingClownReward
      ? '🎪 Badut siap berjoget! Selesaikan soal berikutnya!'
      : `⭐ ${into}/${target} · ${left} bintang lagi menuju Badut Joget 🎪`;
  }

  // ==========================================
  // RAPOR BELAJAR (STATISTIK UNTUK AYAH & BUNDA)
  // ==========================================
  defaultStats() {
    return { modes: { spelling: 0, counting: 0, balloons: 0, shapes: 0, addition: 0 }, days: {} };
  }

  loadStats() {
    try {
      const raw = JSON.parse(localStorage.getItem('edu_stats') || 'null');
      if (raw && raw.modes && raw.days) {
        return { modes: Object.assign(this.defaultStats().modes, raw.modes), days: raw.days };
      }
    } catch (e) { /* abaikan data rusak */ }
    return this.defaultStats();
  }

  saveStats() {
    try { localStorage.setItem('edu_stats', JSON.stringify(this.stats)); } catch (e) { /* storage penuh */ }
  }

  dateKey(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  recordProgress(mode) {
    if (this.stats.modes[mode] === undefined) return;
    this.stats.modes[mode]++;
    const key = this.dateKey();
    this.stats.days[key] = (this.stats.days[key] || 0) + 1;
    // Simpan maksimal 60 hari terakhir
    const keys = Object.keys(this.stats.days).sort();
    while (keys.length > 60) delete this.stats.days[keys.shift()];
    this.saveStats();
  }

  getStreak() {
    let streak = 0;
    const d = new Date();
    if (!this.stats.days[this.dateKey(d)]) d.setDate(d.getDate() - 1);
    while (this.stats.days[this.dateKey(d)]) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  }

  renderReport() {
    const m = this.stats.modes;
    const allModes = ['spelling', 'counting', 'balloons', 'shapes', 'addition', 'subtraction', 'memory', 'compare', 'pattern', 'coloring', 'riddle', 'tracing', 'sequence', 'clock'];
    const total = allModes.reduce((acc, k) => acc + (m[k] || 0), 0);
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('report-today', this.stats.days[this.dateKey()] || 0);
    set('report-streak', this.getStreak());
    set('report-total', total);

    const maxMode = Math.max(1, ...allModes.map(k => m[k] || 0));
    allModes.forEach(k => {
      const val = m[k] || 0;
      set(`report-${k}`, val);
      const bar = document.getElementById(`report-bar-${k}`);
      if (bar) bar.style.width = `${(val / maxMode) * 100}%`;
    });

    const week = document.getElementById('report-week');
    if (week) {
      const names = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
      const days = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        days.push({ label: i === 0 ? 'Hari ini' : names[d.getDay()], val: this.stats.days[this.dateKey(d)] || 0 });
      }
      const maxDay = Math.max(1, ...days.map(x => x.val));
      week.innerHTML = days.map(x => `
        <div class="report-day">
          <span class="report-day-val">${x.val}</span>
          <div class="report-day-bar"><i style="height:${Math.max(4, (x.val / maxDay) * 100)}%"></i></div>
          <span class="report-day-label">${x.label}</span>
        </div>`).join('');
    }
  }

  // ==========================================
  // PETUNJUK (HINT) — membantu tanpa memberi jawaban langsung
  // ==========================================
  glowHint(el) {
    if (!el) return;
    el.classList.remove('hint-glow');
    void el.offsetWidth;
    el.classList.add('hint-glow');
    setTimeout(() => el.classList.remove('hint-glow'), 2600);
  }

  useHint() {
    if (this.hintCooldown) return;
    this.hintCooldown = true;
    let cooldown = 1200;
    soundEngine.playClick();

    if (this.currentMode === 'spelling') {
      const wordData = WORDS_DATABASE[this.spellingIndex];
      const idx = this.spellingFilled.findIndex(v => v === null);
      if (idx !== -1) {
        const letter = wordData.letters[idx];
        const item = this.availableLetters.find(l => l.letter === letter && !l.used);
        if (item) this.glowHint(this.dom.spellingBankContainer.querySelector(`[data-id="${item.id}"]`));
        this.renderMascot('happy', `Petunjuk: cari huruf ${letter} ya! 💡`);
        soundEngine.speak(`Cari huruf ${letter}`);
      }
    } else if (this.currentMode === 'counting') {
      cooldown = this.autoCountHint();
    } else if (this.currentMode === 'balloons') {
      const target = [...this.dom.balloonsSky.querySelectorAll('.floating-balloon')]
        .find(b => (b.querySelector('.balloon-symbol') || {}).textContent?.trim() === this.currentBalloonTarget);
      this.glowHint(target);
      this.renderMascot('happy', `Balon ${this.currentBalloonTarget} sedang bersinar! 💡`);
      soundEngine.speak(`Lihat balon yang bersinar, itu ${this.currentBalloonTarget}`);
    } else if (this.currentMode === 'shapes') {
      this.glowHint(this.dom.shapesOptions.querySelector('[data-correct="1"]'));
      this.renderMascot('happy', 'Lihat yang bersinar ya! 💡');
      soundEngine.speak(this.getShapesPromptText());
    } else if (this.currentMode === 'addition') {
      cooldown = this.autoCountAdditionHint();
    } else if (this.currentMode === 'subtraction') {
      cooldown = this.autoCountSubtractionHint();
    } else if (this.currentMode === 'memory' && this.memoryState) {
      const openCard = this.memoryState.cards.find(c => !c.matched);
      if (openCard) {
        const pairCards = [...this.dom.memoryGrid.querySelectorAll(`.memory-card[data-pair="${openCard.pairId}"]`)];
        pairCards.forEach(c => this.glowHint(c));
        this.renderMascot('happy', 'Lihat 2 kartu yang bersinar, mereka sama! 💡');
        soundEngine.speak('Lihat kartu yang bersinar ya!');
      }
    } else if (this.currentMode === 'compare' && this.compareState) {
      const targetBtn = this.compareState.answer === 'left' ? this.dom.compareBtnLeft : this.dom.compareBtnRight;
      this.glowHint(targetBtn);
      this.renderMascot('happy', 'Coba hitung perlahan, lihat kotak yang bersinar! 💡');
      soundEngine.speak(this.compareState.promptSpeak);
    } else if (this.currentMode === 'pattern' && this.patternState) {
      this.glowHint(this.dom.patternOptions.querySelector('[data-correct="1"]'));
      this.renderMascot('happy', 'Perhatikan polanya berulang ya! 💡');
      soundEngine.speak(this.patternState.speakText);
    } else if (this.currentMode === 'riddle' && this.riddleState) {
      this.glowHint(this.dom.riddleOptions.querySelector('[data-correct="1"]'));
      this.renderMascot('happy', 'Lihat gambar yang bersinar ya! 💡');
      soundEngine.speak(this.riddleState.clue);
    } else if (this.currentMode === 'sequence' && this.sequenceState) {
      this.glowHint(this.dom.sequenceOptions.querySelector('[data-correct="1"]'));
      this.renderMascot('happy', 'Lihat angka yang bersinar ya! 💡');
      soundEngine.speak(this.sequenceState.speakText);
    } else if (this.currentMode === 'clock' && this.clockState) {
      this.glowHint(this.dom.clockOptions.querySelector('[data-correct="1"]'));
      this.renderMascot('happy', `Jarum pendek menunjuk angka ${this.clockState.hour}! 💡`);
      soundEngine.speak(`Lihat jarum pendeknya menunjuk angka ${this.clockState.hour}!`);
    }

    setTimeout(() => { this.hintCooldown = false; }, cooldown);
  }

  // Ciko menghitung bersama: menyentuh benda satu per satu otomatis
  autoCountHint() {
    const items = [...this.dom.countingPlayground.querySelectorAll('.counting-item')];
    const total = NUMBERS_DATABASE[this.countingIndex].number;
    this.tappedItemIndices.clear();
    items.forEach(it => {
      it.classList.remove('tapped');
      const tag = it.querySelector('.counting-tag');
      if (tag) tag.remove();
    });
    this.updateCountingBadge(0, total);
    this.renderMascot('happy', 'Ayo hitung bersama Ciko! 👆');

    const step = 800;
    items.forEach((it, i) => {
      setTimeout(() => {
        if (this.currentMode !== 'counting' || !it.isConnected || this.dom.celebrationOverlay.classList.contains('active')) return;
        this.handleItemTap(it, i + 1);
        if (i === items.length - 1) {
          this.renderMascot('cheer', `Semuanya ada ${total}! Ayo pilih angkanya! 🔢`);
        }
      }, 300 + i * step);
    });
    return 300 + items.length * step;
  }

  // ==========================================
  // MODE WARNA & BENTUK
  // ==========================================
  startShapesMode() {
    this.switchScreen('shapes');
    this.loadShapesRound();
  }

  getShapesPromptText() {
    const t = this.shapesTarget;
    return t ? `Sentuh ${t.shape.name} warna ${t.color.name}!` : '';
  }

  loadShapesRound() {
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    const target = { shape: pick(SHAPES_DATABASE), color: pick(COLORS_DATABASE) };
    const optCount = this.getGameLevel('shapes') === 1 ? 3 : (this.getGameLevel('shapes') === 2 ? 4 : 5);
    const options = [target];
    let guard = 0;
    while (options.length < optCount && guard++ < 250) {
      const r = Math.random();
      // Pengecoh: bentuk sama warna beda, warna sama bentuk beda, atau acak
      const cand = r < 0.4
        ? { shape: target.shape, color: pick(COLORS_DATABASE) }
        : (r < 0.8 ? { shape: pick(SHAPES_DATABASE), color: target.color }
                   : { shape: pick(SHAPES_DATABASE), color: pick(COLORS_DATABASE) });
      if (!options.some(o => o.shape.id === cand.shape.id && o.color.id === cand.color.id)) options.push(cand);
    }
    options.sort(() => Math.random() - 0.5);
    this.shapesTarget = target;

    const prompt = this.getShapesPromptText();
    this.dom.shapesPrompt.textContent = prompt;
    this.dom.shapesTargetBadge.innerHTML =
      `Cari: <span class="shape-color-dot" style="background:${target.color.hex}"></span> ` +
      `<b>${target.color.name}</b> · <b>${target.shape.name}</b>`;

    this.dom.shapesOptions.innerHTML = '';
    options.forEach(opt => {
      const isCorrect = opt === target;
      const btn = document.createElement('button');
      btn.className = 'shape-option';
      btn.dataset.correct = isCorrect ? '1' : '0';
      btn.setAttribute('aria-label', `${opt.shape.name} ${opt.color.name}`);
      btn.innerHTML = renderShapeSVG(opt.shape, opt.color.hex);
      btn.addEventListener('click', () => this.handleShapeChoice(btn, opt, isCorrect));
      this.dom.shapesOptions.appendChild(btn);
    });

    this.renderMascot('happy', `${prompt} 🎨`);
    soundEngine.speak(prompt);
  }

  handleShapeChoice(btn, opt, isCorrect) {
    if (this.dom.celebrationOverlay.classList.contains('active')) return;
    if (isCorrect) {
      btn.classList.add('shape-correct');
      const rect = btn.getBoundingClientRect();
      confetti.burst({ count: 70, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      this.addStar();
      soundEngine.playCorrect();
      const t = this.shapesTarget;
      this.renderMascot('cheer', `Betul! Itu ${t.shape.name} ${t.color.name}! 🎉`);
      soundEngine.speak(`Hebat! Itu ${t.shape.name} warna ${t.color.name}!`);

      if (this.pendingClownReward) {
        this.showCelebrationModal(
          '🎪 REWARD BINTANG TERCAPAI! 🎪',
          `Horeee! Kamu berhasil mengumpulkan <b>${this.stars}</b> Bintang! Tekan Lanjut untuk menonton Badut Berjoget Ceria! 🎉`
        );
      } else {
        this.showCelebrationModal(
          'Pintar Sekali! 🎨',
          `Kamu menemukan <b>${t.shape.name} ${t.color.name}</b> dengan tepat!`
        );
      }
    } else {
      // Edukatif: sebutkan apa yang disentuh, lalu semangati
      soundEngine.playEncourage();
      btn.classList.remove('gentle-wiggle');
      void btn.offsetWidth;
      btn.classList.add('gentle-wiggle');
      const msg = `Itu ${opt.shape.name} ${opt.color.name}. Ayo cari lagi! 🌈`;
      this.renderMascot('motivate', msg);
      this.showMotivationBanner(msg);
      soundEngine.speak(`Itu ${opt.shape.name} warna ${opt.color.name}. Ayo cari ${this.shapesTarget.shape.name} warna ${this.shapesTarget.color.name}!`);
    }
  }

  // ==========================================
  // MODE PENJUMLAHAN (1–10)
  // ==========================================
  startAdditionMode() {
    this.switchScreen('addition');
    this.loadAdditionRound();
  }

  getAdditionPromptText() {
    if (!this.additionState) return '';
    const { a, b } = this.additionState;
    return `${a} ditambah ${b} sama dengan berapa?`;
  }

  loadAdditionRound() {
    const lv = this.getGameLevel('addition');
    const maxTotal = lv === 1 ? 6 : (lv === 2 ? 10 : Math.max(15, this.mathMax || 20));
    const halfMax = Math.max(2, Math.floor(maxTotal / 2));
    const a = Math.floor(Math.random() * halfMax) + 1;
    const b = Math.floor(Math.random() * Math.max(1, maxTotal - a)) + 1;
    const sum = a + b;
    const item = NUMBERS_DATABASE[Math.floor(Math.random() * NUMBERS_DATABASE.length)];
    const optCount = lv === 1 ? 3 : 5;

    const opts = new Set([sum]);
    let guard = 0;
    while (opts.size < optCount && guard++ < 80) {
      const delta = Math.floor(Math.random() * 7) - 3;
      const cand = sum + delta;
      if (cand >= 2 && cand <= maxTotal) opts.add(cand);
    }
    while (opts.size < optCount) {
      opts.add(Math.floor(Math.random() * (maxTotal - 1)) + 2);
    }
    const options = [...opts].sort((x, y) => x - y);

    this.additionState = { a, b, sum, item, options, tappedSet: new Set() };

    if (this.dom.additionPrompt) this.dom.additionPrompt.textContent = `Berapa ${a} + ${b}?`;
    if (this.dom.addNumA) this.dom.addNumA.textContent = a;
    if (this.dom.addNumB) this.dom.addNumB.textContent = b;

    const renderGroup = (container, count, offset) => {
      if (!container) return;
      container.innerHTML = '';
      for (let i = 0; i < count; i++) {
        const idx = offset + i + 1;
        const el = document.createElement('div');
        el.className = 'counting-item addition-item';
        el.innerHTML = item.svg;
        el.addEventListener('click', () => this.handleAdditionItemTap(el, idx));
        container.appendChild(el);
      }
    };

    renderGroup(this.dom.additionGroupA, a, 0);
    renderGroup(this.dom.additionGroupB, b, a);

    if (this.dom.additionOptions) {
      this.dom.additionOptions.innerHTML = '';
      options.forEach(num => {
        const btn = document.createElement('button');
        btn.className = 'btn-number-choice addition-choice';
        const dots = '●'.repeat(num);
        btn.innerHTML = `
          <span class="choice-num">${num}</span>
          <span class="choice-dots">${dots}</span>
        `;
        btn.addEventListener('click', () => this.handleAdditionChoice(num, sum));
        this.dom.additionOptions.appendChild(btn);
      });
    }

    const speakText = this.getAdditionPromptText();
    this.renderMascot('happy', `Ayo hitung ${a} + ${b}! Sentuh gambarnya ya! ➕`);
    soundEngine.speak(speakText);
  }

  handleAdditionItemTap(itemEl, index) {
    if (!this.additionState) return;
    const { tappedSet } = this.additionState;
    if (!tappedSet.has(index)) {
      tappedSet.add(index);
      itemEl.classList.add('tapped');
      const tag = document.createElement('span');
      tag.className = 'counting-tag';
      tag.textContent = tappedSet.size;
      itemEl.appendChild(tag);

      soundEngine.playCountNote(tappedSet.size);
      const indonesianNumbers = ['Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh'];
      const spokenNum = indonesianNumbers[tappedSet.size - 1] || `${tappedSet.size}`;
      soundEngine.speak(spokenNum);
    } else {
      soundEngine.playPop();
    }
  }

  autoCountAdditionHint() {
    if (!this.additionState) return 1000;
    const items = [
      ...this.dom.additionGroupA.querySelectorAll('.addition-item'),
      ...this.dom.additionGroupB.querySelectorAll('.addition-item')
    ];
    this.additionState.tappedSet.clear();
    items.forEach(it => {
      it.classList.remove('tapped');
      const tag = it.querySelector('.counting-tag');
      if (tag) tag.remove();
    });

    const { a, b, sum } = this.additionState;
    this.renderMascot('happy', 'Ayo hitung bersama Ciko! 👆');
    const step = 750;
    items.forEach((it, i) => {
      setTimeout(() => {
        if (this.currentMode !== 'addition' || !it.isConnected || this.dom.celebrationOverlay.classList.contains('active')) return;
        this.handleAdditionItemTap(it, i + 1);
        if (i === items.length - 1) {
          this.renderMascot('cheer', `${a} + ${b} = ${sum}! Ayo pilih angka ${sum}! ➕`);
        }
      }, 300 + i * step);
    });
    return 300 + items.length * step;
  }

  handleAdditionChoice(selectedNum, correctNum) {
    if (this.dom.celebrationOverlay.classList.contains('active')) return;
    if (selectedNum === correctNum) {
      const { a, b } = this.additionState;
      this.addStar();
      soundEngine.playCorrect();
      confetti.burst({ count: 90 });

      this.renderMascot('cheer', `Hebat sekali! ${a} + ${b} = ${correctNum}! 🥳`);
      soundEngine.speak(`Pintar! ${a} ditambah ${b} sama dengan ${correctNum}!`);

      if (this.pendingClownReward) {
        this.showCelebrationModal(
          '🎪 REWARD BINTANG TERCAPAI! 🎪',
          `Horeee! Kamu berhasil mengumpulkan <b>${this.stars}</b> Bintang! Tekan Lanjut untuk menonton Badut Berjoget Ceria! 🎉`
        );
      } else {
        this.showCelebrationModal(
          'Hebat Penjumlahannya! ➕',
          `Benar! <b>${a} + ${b} = ${correctNum}</b>!`
        );
      }
    } else {
      this.triggerGentleEncouragement();
    }
  }

  stopSyllableVoice() {
    if (this.syllableRecognition && this.isListeningSyllable) {
      try { this.syllableRecognition.abort(); } catch (e) {}
    }
    this.isListeningSyllable = false;
    if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.remove('listening');
    if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Jawab Suara';
  }

  toggleSyllableVoiceAnswer() {
    if (!this.syllableState || this.dom.celebrationOverlay.classList.contains('active')) return;
    if (this.isListeningSyllable) {
      this.stopSyllableVoice();
      return;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = 'Browser ini belum mendukung jawab suara. Gunakan Chrome/Edge atau pilih tombol kata ya!';
      this.renderMascot('motivate', msg);
      this.showMotivationBanner(msg, false);
      return;
    }

    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    const recognition = new SpeechRec();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;
    this.syllableRecognition = recognition;
    this.isListeningSyllable = true;

    if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.add('listening');
    if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Mendengarkan...';
    if (this.dom.syllableVoiceStatus) {
      this.dom.syllableVoiceStatus.textContent = '🎤 Silakan ucapkan jawabannya sekarang...';
      this.dom.syllableVoiceStatus.classList.remove('hidden');
    }

    recognition.onresult = (event) => {
      const res = event.results && event.results[0];
      if (!res || !this.syllableState) return;
      const target = this.syllableState.word.toUpperCase();
      let matched = false;
      let heardText = '';

      for (let i = 0; i < res.length; i++) {
        const raw = String(res[i].transcript || '').trim();
        if (i === 0) heardText = raw;
        const normalized = raw.toUpperCase().replace(/[^A-Z]/g, '');
        if (normalized === target || normalized.includes(target)) {
          matched = true;
          break;
        }
      }

      if (this.dom.syllableVoiceStatus) {
        this.dom.syllableVoiceStatus.textContent = `🗣️ Terdengar: "${heardText || '-'}"`;
        this.dom.syllableVoiceStatus.classList.remove('hidden');
      }

      this.stopSyllableVoice();
      if (matched) {
        this.handleSyllableChoice(target, target);
      } else {
        this.triggerGentleEncouragement();
      }
    };

    recognition.onerror = (event) => {
      this.stopSyllableVoice();
      if (this.dom.syllableVoiceStatus) {
        const errMsg = event.error === 'not-allowed'
          ? '⚠️ Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.'
          : '🎤 Suara belum terdengar jelas, coba ucapkan lagi ya!';
        this.dom.syllableVoiceStatus.textContent = errMsg;
        this.dom.syllableVoiceStatus.classList.remove('hidden');
      }
    };

    recognition.onend = () => {
      this.isListeningSyllable = false;
      if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.remove('listening');
      if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Jawab Suara';
    };

    try {
      recognition.start();
    } catch (e) {
      this.stopSyllableVoice();
    }
  }

  stopActiveVoice() {
    if (this.activeVoiceRec) {
      try { this.activeVoiceRec.abort(); } catch (e) {}
      this.activeVoiceRec = null;
    }
    if (this.activeVoiceBtn) {
      this.activeVoiceBtn.classList.remove('listening');
      const lbl = this.activeVoiceBtn.querySelector('.voice-btn-label');
      if (lbl) lbl.textContent = 'Jawab Suara';
      this.activeVoiceBtn = null;
    }
  }

  spokenMatchesNumber(transcript, targetNum) {
    const raw = String(transcript || '').toLowerCase().trim();
    const digits = raw.match(/\d+/g);
    if (digits && digits.some((d) => Number(d) === targetNum)) return true;

    const wordMap = {
      nol: 0, kosong: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5,
      enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10,
      sebelas: 11, 'dua belas': 12, 'tiga belas': 13, 'empat belas': 14,
      'lima belas': 15, 'enam belas': 16, 'tujuh belas': 17,
      'delapan belas': 18, 'sembilan belas': 19, 'dua puluh': 20
    };
    const clean = raw.replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
    for (const [word, val] of Object.entries(wordMap)) {
      if (val === targetNum && (clean === word || clean.includes(word))) return true;
    }
    return false;
  }

  spokenMatchesWord(transcript, targetWord) {
    const target = String(targetWord || '').toUpperCase().replace(/[^A-Z]/g, '');
    const clean = String(transcript || '').toUpperCase().replace(/[^A-Z]/g, '');
    return Boolean(target) && (clean === target || clean.includes(target));
  }

  spokenMatchesShape(transcript, shapeName, colorName) {
    const clean = String(transcript || '').toLowerCase();
    const s = String(shapeName || '').toLowerCase();
    const c = String(colorName || '').toLowerCase();
    return clean.includes(s) && clean.includes(c);
  }

  toggleGenericVoiceAnswer(mode, btnEl) {
    if (this.dom.celebrationOverlay.classList.contains('active')) return;
    if (this.activeVoiceBtn === btnEl && this.activeVoiceRec) {
      this.stopActiveVoice();
      return;
    }
    this.stopActiveVoice();

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = 'Browser ini belum mendukung jawab suara. Gunakan Chrome/Edge ya!';
      this.renderMascot('motivate', msg);
      this.showMotivationBanner(msg, false);
      return;
    }

    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    const recognition = new SpeechRec();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 4;

    this.activeVoiceRec = recognition;
    this.activeVoiceBtn = btnEl;
    btnEl.classList.add('listening');
    const lbl = btnEl.querySelector('.voice-btn-label');
    if (lbl) lbl.textContent = 'Mendengarkan...';
    this.showMotivationBanner('🎤 Silakan ucapkan jawabannya sekarang!', false);

    recognition.onresult = (event) => {
      const res = event.results && event.results[0];
      if (!res) return;

      let heard = '';
      let matched = false;
      const alts = [];
      for (let i = 0; i < res.length; i++) {
        const t = String(res[i].transcript || '').trim();
        if (i === 0) heard = t;
        alts.push(t);
      }

      if (mode === 'riddle' && this.riddleState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.riddleState.target.word));
      } else if (mode === 'spelling') {
        const wd = WORDS_DATABASE[this.spellingIndex];
        matched = wd && alts.some((t) => this.spokenMatchesWord(t, wd.word));
      } else if (mode === 'shapes' && this.shapesTarget) {
        matched = alts.some((t) => this.spokenMatchesShape(t, this.shapesTarget.shape.name, this.shapesTarget.color.name));
      } else if (mode === 'numadd' && this.numAddState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.numAddState.sum));
      } else if (mode === 'addition' && this.additionState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.additionState.sum));
      } else if (mode === 'subtraction' && this.subtractionState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.subtractionState.diff));
      } else if (mode === 'counting') {
        const nd = NUMBERS_DATABASE[this.countingIndex];
        matched = nd && alts.some((t) => this.spokenMatchesNumber(t, nd.number));
      } else if (mode === 'sequence' && this.sequenceState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.sequenceState.answer));
      } else if (mode === 'clock' && this.clockState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.clockState.hour));
      } else if (mode === 'days' && this.daysState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.daysState.answer));
      } else if (mode === 'position' && this.positionState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.positionState.answer));
      }

      this.stopActiveVoice();
      if (matched) {
        if (mode === 'riddle') this.handleRiddleChoice(this.riddleState.target);
        else if (mode === 'spelling') {
          const wd = WORDS_DATABASE[this.spellingIndex];
          this.spellingFilled = [...wd.letters];
          this.renderSpellingSlots();
          this.triggerSpellingSuccess();
        } else if (mode === 'shapes') {
          const correctBtn = this.dom.shapesOptions.querySelector('[data-correct="1"]');
          this.handleShapeChoice(correctBtn, this.shapesTarget, true);
        } else if (mode === 'numadd') this.handleNumAddChoice(this.numAddState.sum, this.numAddState.sum);
        else if (mode === 'addition') this.handleAdditionChoice(this.additionState.sum, this.additionState.sum);
        else if (mode === 'subtraction') this.handleSubtractionChoice(this.subtractionState.diff, this.subtractionState.diff);
        else if (mode === 'counting') {
          const n = NUMBERS_DATABASE[this.countingIndex].number;
          this.handleNumberChoice(n, n);
        } else if (mode === 'sequence') this.handleSequenceChoice(this.sequenceState.answer);
        else if (mode === 'clock') this.handleClockChoice(this.clockState.hour);
        else if (mode === 'days') this.handleDaysChoice(this.daysState.answer);
        else if (mode === 'position') this.handlePositionChoice(this.positionState.answer);
      } else {
        this.showMotivationBanner(`🗣️ Terdengar: "${heard || '-'}" — coba lagi ya!`, false);
        this.triggerGentleEncouragement();
      }
    };

    recognition.onerror = (event) => {
      this.stopActiveVoice();
      const errMsg = event.error === 'not-allowed'
        ? '⚠️ Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.'
        : '🎤 Suara belum terdengar jelas, coba ucapkan lagi ya!';
      this.showMotivationBanner(errMsg, false);
    };

    recognition.onend = () => {
      this.stopActiveVoice();
    };

    try {
      recognition.start();
    } catch (e) {
      this.stopActiveVoice();
    }
  }

  // ==========================================
  // MODE EJA SUKU KATA (ME-JA = MEJA)
  // ==========================================
  startSyllableMode() {
    this.switchScreen('syllable');
    this.loadSyllableRound();
  }

  updateSyllableIconVisibility() {
    if (this.dom.syllableIconBox) {
      this.dom.syllableIconBox.classList.toggle('hidden-icon', !this.syllableShowIcon);
    }
    if (this.dom.btnToggleSyllableIcon) {
      this.dom.btnToggleSyllableIcon.classList.toggle('icon-off', !this.syllableShowIcon);
    }
    if (this.dom.syllableToggleEmoji) {
      this.dom.syllableToggleEmoji.textContent = this.syllableShowIcon ? '🖼️' : '🙈';
    }
    if (this.dom.syllableToggleLabel) {
      this.dom.syllableToggleLabel.textContent = this.syllableShowIcon ? 'Ikon: Aktif' : 'Ikon: Mati';
    }
  }

  loadSyllableRound() {
    const TABLE_SVG = `<svg viewBox="0 0 100 100"><rect x="12" y="34" width="76" height="12" rx="5" fill="#B45309"/><rect x="18" y="46" width="10" height="36" rx="3" fill="#92400E"/><rect x="72" y="46" width="10" height="36" rx="3" fill="#92400E"/><rect x="26" y="46" width="8" height="26" rx="2" fill="#78350F" opacity="0.75"/><rect x="66" y="46" width="8" height="26" rx="2" fill="#78350F" opacity="0.75"/><rect x="16" y="36" width="68" height="4" rx="2" fill="#D97706" opacity="0.7"/></svg>`;
    const words = [
      { a: 'ME', b: 'JA', word: 'MEJA', icon: TABLE_SVG },
      { a: 'BO', b: 'LA', word: 'BOLA', icon: '⚽' },
      { a: 'BU', b: 'KU', word: 'BUKU', icon: '📖' },
      { a: 'RO', b: 'TI', word: 'ROTI', icon: '🍞' },
      { a: 'SU', b: 'SU', word: 'SUSU', icon: '🥛' },
      { a: 'TO', b: 'PI', word: 'TOPI', icon: '👒' },
      { a: 'SA', b: 'PU', word: 'SAPU', icon: '🧹' },
      { a: 'BA', b: 'JU', word: 'BAJU', icon: '👕' },
      { a: 'KU', b: 'DA', word: 'KUDA', icon: '🐴' },
      { a: 'PA', b: 'LU', word: 'PALU', icon: '🔨' },
      { a: 'KA', b: 'CA', word: 'KACA', icon: '🪞' },
      { a: 'MA', b: 'TA', word: 'MATA', icon: '👀' },
      { a: 'GI', b: 'GI', word: 'GIGI', icon: '🦷' },
      { a: 'RO', b: 'DA', word: 'RODA', icon: '🛞' }
    ];

    const picked = words[Math.floor(Math.random() * words.length)];
    const distractors = words
      .filter(w => w.word !== picked.word)
      .sort(() => Math.random() - 0.5)
      .slice(0, 4)
      .map(w => w.word);
    const options = [picked.word, ...distractors].sort(() => Math.random() - 0.5);

    this.syllableState = { a: picked.a, b: picked.b, word: picked.word, options };
    this.stopSyllableVoice();
    if (this.dom.syllableVoiceStatus) {
      this.dom.syllableVoiceStatus.classList.add('hidden');
      this.dom.syllableVoiceStatus.textContent = '';
    }

    if (this.dom.syllableIconBox) this.dom.syllableIconBox.innerHTML = picked.icon;
    if (this.dom.syllablePartA) this.dom.syllablePartA.textContent = picked.a;
    if (this.dom.syllablePartB) this.dom.syllablePartB.textContent = picked.b;
    if (this.dom.syllableAnswerBox) this.dom.syllableAnswerBox.textContent = '?';
    this.updateSyllableIconVisibility();

    if (this.dom.syllableOptions) {
      this.dom.syllableOptions.innerHTML = '';
      options.forEach(word => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-syllable-choice';
        btn.textContent = word;
        btn.addEventListener('click', () => this.handleSyllableChoice(word, picked.word));
        this.dom.syllableOptions.appendChild(btn);
      });
    }

    this.renderMascot('happy', `Gabungkan ${picked.a} - ${picked.b}! Dibaca apa ya? 📖`);
    soundEngine.speak(`${picked.a.toLowerCase()}, ${picked.b.toLowerCase()}, dibaca apa?`);
  }

  handleSyllableChoice(selectedWord, correctWord) {
    if (this.dom.celebrationOverlay.classList.contains('active')) return;
    if (selectedWord === correctWord) {
      const { a, b } = this.syllableState;
      if (this.dom.syllableAnswerBox) this.dom.syllableAnswerBox.textContent = correctWord;
      this.addStar();
      soundEngine.playCorrect();
      confetti.burst({ count: 90 });

      this.renderMascot('cheer', `Hebat! ${a} - ${b} = ${correctWord}! 🥳`);
      soundEngine.speak(`Pintar! ${a.toLowerCase()}, ${b.toLowerCase()}, dibaca ${correctWord.toLowerCase()}!`);

      if (this.pendingClownReward) {
        this.showCelebrationModal('🎪 REWARD BINTANG TERCAPAI! 🎪', `Horeee! Kamu berhasil mengumpulkan <b>${this.stars}</b> Bintang!`);
      } else {
        this.showCelebrationModal('Hebat Mengejanya! 📖', `Benar! <b>${a} - ${b} = ${correctWord}</b>!`);
      }
    } else {
      this.triggerGentleEncouragement();
    }
  }


  stopSyllableVoice() {
    if (this.syllableRecognition && this.isListeningSyllable) {
      try { this.syllableRecognition.abort(); } catch (e) {}
    }
    this.isListeningSyllable = false;
    if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.remove('listening');
    if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Jawab Suara';
  }

  toggleSyllableVoiceAnswer() {
    if (!this.syllableState || this.dom.celebrationOverlay.classList.contains('active')) return;
    if (this.isListeningSyllable) {
      this.stopSyllableVoice();
      return;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = 'Browser ini belum mendukung jawab suara. Gunakan Chrome/Edge atau pilih tombol kata ya!';
      this.renderMascot('motivate', msg);
      this.showMotivationBanner(msg, false);
      return;
    }

    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    const recognition = new SpeechRec();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;
    this.syllableRecognition = recognition;
    this.isListeningSyllable = true;

    if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.add('listening');
    if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Mendengarkan...';
    if (this.dom.syllableVoiceStatus) {
      this.dom.syllableVoiceStatus.textContent = '🎤 Silakan ucapkan jawabannya sekarang...';
      this.dom.syllableVoiceStatus.classList.remove('hidden');
    }

    recognition.onresult = (event) => {
      const res = event.results && event.results[0];
      if (!res || !this.syllableState) return;
      const target = this.syllableState.word.toUpperCase();
      let matched = false;
      let heardText = '';

      for (let i = 0; i < res.length; i++) {
        const raw = String(res[i].transcript || '').trim();
        if (i === 0) heardText = raw;
        const normalized = raw.toUpperCase().replace(/[^A-Z]/g, '');
        if (normalized === target || normalized.includes(target)) {
          matched = true;
          break;
        }
      }

      if (this.dom.syllableVoiceStatus) {
        this.dom.syllableVoiceStatus.textContent = `🗣️ Terdengar: "${heardText || '-'}"`;
        this.dom.syllableVoiceStatus.classList.remove('hidden');
      }

      this.stopSyllableVoice();
      if (matched) {
        this.handleSyllableChoice(target, target);
      } else {
        this.triggerGentleEncouragement();
      }
    };

    recognition.onerror = (event) => {
      this.stopSyllableVoice();
      if (this.dom.syllableVoiceStatus) {
        const errMsg = event.error === 'not-allowed'
          ? '⚠️ Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.'
          : '🎤 Suara belum terdengar jelas, coba ucapkan lagi ya!';
        this.dom.syllableVoiceStatus.textContent = errMsg;
        this.dom.syllableVoiceStatus.classList.remove('hidden');
      }
    };

    recognition.onend = () => {
      this.isListeningSyllable = false;
      if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.remove('listening');
      if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Jawab Suara';
    };

    try {
      recognition.start();
    } catch (e) {
      this.stopSyllableVoice();
    }
  }


  stopActiveVoice() {
    if (this.activeVoiceRec) {
      try { this.activeVoiceRec.abort(); } catch (e) {}
      this.activeVoiceRec = null;
    }
    if (this.activeVoiceBtn) {
      this.activeVoiceBtn.classList.remove('listening');
      const lbl = this.activeVoiceBtn.querySelector('.voice-btn-label');
      if (lbl) lbl.textContent = 'Jawab Suara';
      this.activeVoiceBtn = null;
    }
  }

  spokenMatchesNumber(transcript, targetNum) {
    const raw = String(transcript || '').toLowerCase().trim();
    const digits = raw.match(/\d+/g);
    if (digits && digits.some((d) => Number(d) === targetNum)) return true;

    const wordMap = {
      nol: 0, kosong: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5,
      enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10,
      sebelas: 11, 'dua belas': 12, 'tiga belas': 13, 'empat belas': 14,
      'lima belas': 15, 'enam belas': 16, 'tujuh belas': 17,
      'delapan belas': 18, 'sembilan belas': 19, 'dua puluh': 20
    };
    const clean = raw.replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
    for (const [word, val] of Object.entries(wordMap)) {
      if (val === targetNum && (clean === word || clean.includes(word))) return true;
    }
    return false;
  }

  spokenMatchesWord(transcript, targetWord) {
    const target = String(targetWord || '').toUpperCase().replace(/[^A-Z]/g, '');
    const clean = String(transcript || '').toUpperCase().replace(/[^A-Z]/g, '');
    return Boolean(target) && (clean === target || clean.includes(target));
  }

  spokenMatchesShape(transcript, shapeName, colorName) {
    const clean = String(transcript || '').toLowerCase();
    const s = String(shapeName || '').toLowerCase();
    const c = String(colorName || '').toLowerCase();
    return clean.includes(s) && clean.includes(c);
  }

  toggleGenericVoiceAnswer(mode, btnEl) {
    if (this.dom.celebrationOverlay.classList.contains('active')) return;
    if (this.activeVoiceBtn === btnEl && this.activeVoiceRec) {
      this.stopActiveVoice();
      return;
    }
    this.stopActiveVoice();

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = 'Browser ini belum mendukung jawab suara. Gunakan Chrome/Edge ya!';
      this.renderMascot('motivate', msg);
      this.showMotivationBanner(msg, false);
      return;
    }

    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    const recognition = new SpeechRec();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 4;

    this.activeVoiceRec = recognition;
    this.activeVoiceBtn = btnEl;
    btnEl.classList.add('listening');
    const lbl = btnEl.querySelector('.voice-btn-label');
    if (lbl) lbl.textContent = 'Mendengarkan...';
    this.showMotivationBanner('🎤 Silakan ucapkan jawabannya sekarang!', false);

    recognition.onresult = (event) => {
      const res = event.results && event.results[0];
      if (!res) return;

      let heard = '';
      let matched = false;
      const alts = [];
      for (let i = 0; i < res.length; i++) {
        const t = String(res[i].transcript || '').trim();
        if (i === 0) heard = t;
        alts.push(t);
      }

      if (mode === 'riddle' && this.riddleState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.riddleState.target.word));
      } else if (mode === 'spelling') {
        const wd = WORDS_DATABASE[this.spellingIndex];
        matched = wd && alts.some((t) => this.spokenMatchesWord(t, wd.word));
      } else if (mode === 'shapes' && this.shapesTarget) {
        matched = alts.some((t) => this.spokenMatchesShape(t, this.shapesTarget.shape.name, this.shapesTarget.color.name));
      } else if (mode === 'numadd' && this.numAddState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.numAddState.sum));
      } else if (mode === 'addition' && this.additionState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.additionState.sum));
      } else if (mode === 'subtraction' && this.subtractionState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.subtractionState.diff));
      } else if (mode === 'counting') {
        const nd = NUMBERS_DATABASE[this.countingIndex];
        matched = nd && alts.some((t) => this.spokenMatchesNumber(t, nd.number));
      } else if (mode === 'sequence' && this.sequenceState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.sequenceState.answer));
      } else if (mode === 'clock' && this.clockState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.clockState.hour));
      } else if (mode === 'days' && this.daysState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.daysState.answer));
      } else if (mode === 'position' && this.positionState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.positionState.answer));
      }

      this.stopActiveVoice();
      if (matched) {
        if (mode === 'riddle') this.handleRiddleChoice(this.riddleState.target);
        else if (mode === 'spelling') {
          const wd = WORDS_DATABASE[this.spellingIndex];
          this.spellingFilled = [...wd.letters];
          this.renderSpellingSlots();
          this.triggerSpellingSuccess();
        } else if (mode === 'shapes') {
          const correctBtn = this.dom.shapesOptions.querySelector('[data-correct="1"]');
          this.handleShapeChoice(correctBtn, this.shapesTarget, true);
        } else if (mode === 'numadd') this.handleNumAddChoice(this.numAddState.sum, this.numAddState.sum);
        else if (mode === 'addition') this.handleAdditionChoice(this.additionState.sum, this.additionState.sum);
        else if (mode === 'subtraction') this.handleSubtractionChoice(this.subtractionState.diff, this.subtractionState.diff);
        else if (mode === 'counting') {
          const n = NUMBERS_DATABASE[this.countingIndex].number;
          this.handleNumberChoice(n, n);
        } else if (mode === 'sequence') this.handleSequenceChoice(this.sequenceState.answer);
        else if (mode === 'clock') this.handleClockChoice(this.clockState.hour);
        else if (mode === 'days') this.handleDaysChoice(this.daysState.answer);
        else if (mode === 'position') this.handlePositionChoice(this.positionState.answer);
      } else {
        this.showMotivationBanner(`🗣️ Terdengar: "${heard || '-'}" — coba lagi ya!`, false);
        this.triggerGentleEncouragement();
      }
    };

    recognition.onerror = (event) => {
      this.stopActiveVoice();
      const errMsg = event.error === 'not-allowed'
        ? '⚠️ Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.'
        : '🎤 Suara belum terdengar jelas, coba ucapkan lagi ya!';
      this.showMotivationBanner(errMsg, false);
    };

    recognition.onend = () => {
      this.stopActiveVoice();
    };

    try {
      recognition.start();
    } catch (e) {
      this.stopActiveVoice();
    }
  }

  // ==========================================
  // MODE TAMBAH ANGKA (1-10, VISUAL ANGKA, 5 PILIHAN)
  // ==========================================
  startNumAddMode() {
    this.switchScreen('numadd');
    this.loadNumAddRound();
  }

  getNumAddPromptText() {
    if (!this.numAddState) return '';
    const { a, b } = this.numAddState;
    return `${a} ditambah ${b} sama dengan berapa?`;
  }

  loadNumAddRound() {
    const lv = this.getGameLevel('numadd');
    const maxOp = lv === 1 ? 5 : (lv === 2 ? 10 : 15);
    const a = Math.floor(Math.random() * maxOp) + 1;
    const b = Math.floor(Math.random() * maxOp) + 1;
    const sum = a + b;

    const opts = new Set([sum]);
    let guard = 0;
    while (opts.size < 5 && guard++ < 80) {
      const delta = Math.floor(Math.random() * 7) - 3;
      const cand = sum + delta;
      if (cand >= 2 && cand <= maxOp * 2) opts.add(cand);
    }
    while (opts.size < 5) {
      opts.add(Math.floor(Math.random() * (maxOp * 2 - 1)) + 2);
    }
    const options = [...opts].sort((x, y) => x - y);

    this.numAddState = { a, b, sum, options };

    if (this.dom.numAddPrompt) this.dom.numAddPrompt.textContent = `Berapa ${a} + ${b}?`;
    if (this.dom.numAddCardA) this.dom.numAddCardA.textContent = a;
    if (this.dom.numAddCardB) this.dom.numAddCardB.textContent = b;
    if (this.dom.numAddCardQ) this.dom.numAddCardQ.textContent = '?';

    if (this.dom.numAddOptions) {
      this.dom.numAddOptions.innerHTML = '';
      options.forEach(num => {
        const btn = document.createElement('button');
        btn.className = 'btn-number-choice numadd-choice';
        btn.innerHTML = `<span class="choice-num">${num}</span>`;
        btn.addEventListener('click', () => this.handleNumAddChoice(num, sum));
        this.dom.numAddOptions.appendChild(btn);
      });
    }

    const speakText = this.getNumAddPromptText();
    this.renderMascot('happy', `Ayo hitung ${a} + ${b}! Pilih 1 dari 5 angka! 🔢`);
    soundEngine.speak(speakText);
  }

  handleNumAddChoice(selectedNum, correctNum) {
    if (this.dom.celebrationOverlay.classList.contains('active')) return;
    if (selectedNum === correctNum) {
      const { a, b } = this.numAddState;
      if (this.dom.numAddCardQ) this.dom.numAddCardQ.textContent = correctNum;
      this.addStar();
      soundEngine.playCorrect();
      confetti.burst({ count: 90 });

      this.renderMascot('cheer', `Hebat sekali! ${a} + ${b} = ${correctNum}! 🥳`);
      soundEngine.speak(`Pintar! ${a} ditambah ${b} sama dengan ${correctNum}!`);

      if (this.pendingClownReward) {
        this.showCelebrationModal(
          '🎪 REWARD BINTANG TERCAPAI! 🎪',
          `Horeee! Kamu berhasil mengumpulkan <b>${this.stars}</b> Bintang! Tekan Lanjut untuk menonton Badut Berjoget Ceria! 🎉`
        );
      } else {
        this.showCelebrationModal(
          'Hebat Penjumlahannya! 1️⃣',
          `Benar! <b>${a} + ${b} = ${correctNum}</b>!`
        );
      }
    } else {
      this.triggerGentleEncouragement();
    }
  }


  stopSyllableVoice() {
    if (this.syllableRecognition && this.isListeningSyllable) {
      try { this.syllableRecognition.abort(); } catch (e) {}
    }
    this.isListeningSyllable = false;
    if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.remove('listening');
    if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Jawab Suara';
  }

  toggleSyllableVoiceAnswer() {
    if (!this.syllableState || this.dom.celebrationOverlay.classList.contains('active')) return;
    if (this.isListeningSyllable) {
      this.stopSyllableVoice();
      return;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = 'Browser ini belum mendukung jawab suara. Gunakan Chrome/Edge atau pilih tombol kata ya!';
      this.renderMascot('motivate', msg);
      this.showMotivationBanner(msg, false);
      return;
    }

    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    const recognition = new SpeechRec();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;
    this.syllableRecognition = recognition;
    this.isListeningSyllable = true;

    if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.add('listening');
    if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Mendengarkan...';
    if (this.dom.syllableVoiceStatus) {
      this.dom.syllableVoiceStatus.textContent = '🎤 Silakan ucapkan jawabannya sekarang...';
      this.dom.syllableVoiceStatus.classList.remove('hidden');
    }

    recognition.onresult = (event) => {
      const res = event.results && event.results[0];
      if (!res || !this.syllableState) return;
      const target = this.syllableState.word.toUpperCase();
      let matched = false;
      let heardText = '';

      for (let i = 0; i < res.length; i++) {
        const raw = String(res[i].transcript || '').trim();
        if (i === 0) heardText = raw;
        const normalized = raw.toUpperCase().replace(/[^A-Z]/g, '');
        if (normalized === target || normalized.includes(target)) {
          matched = true;
          break;
        }
      }

      if (this.dom.syllableVoiceStatus) {
        this.dom.syllableVoiceStatus.textContent = `🗣️ Terdengar: "${heardText || '-'}"`;
        this.dom.syllableVoiceStatus.classList.remove('hidden');
      }

      this.stopSyllableVoice();
      if (matched) {
        this.handleSyllableChoice(target, target);
      } else {
        this.triggerGentleEncouragement();
      }
    };

    recognition.onerror = (event) => {
      this.stopSyllableVoice();
      if (this.dom.syllableVoiceStatus) {
        const errMsg = event.error === 'not-allowed'
          ? '⚠️ Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.'
          : '🎤 Suara belum terdengar jelas, coba ucapkan lagi ya!';
        this.dom.syllableVoiceStatus.textContent = errMsg;
        this.dom.syllableVoiceStatus.classList.remove('hidden');
      }
    };

    recognition.onend = () => {
      this.isListeningSyllable = false;
      if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.remove('listening');
      if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Jawab Suara';
    };

    try {
      recognition.start();
    } catch (e) {
      this.stopSyllableVoice();
    }
  }


  stopActiveVoice() {
    if (this.activeVoiceRec) {
      try { this.activeVoiceRec.abort(); } catch (e) {}
      this.activeVoiceRec = null;
    }
    if (this.activeVoiceBtn) {
      this.activeVoiceBtn.classList.remove('listening');
      const lbl = this.activeVoiceBtn.querySelector('.voice-btn-label');
      if (lbl) lbl.textContent = 'Jawab Suara';
      this.activeVoiceBtn = null;
    }
  }

  spokenMatchesNumber(transcript, targetNum) {
    const raw = String(transcript || '').toLowerCase().trim();
    const digits = raw.match(/\d+/g);
    if (digits && digits.some((d) => Number(d) === targetNum)) return true;

    const wordMap = {
      nol: 0, kosong: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5,
      enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10,
      sebelas: 11, 'dua belas': 12, 'tiga belas': 13, 'empat belas': 14,
      'lima belas': 15, 'enam belas': 16, 'tujuh belas': 17,
      'delapan belas': 18, 'sembilan belas': 19, 'dua puluh': 20
    };
    const clean = raw.replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
    for (const [word, val] of Object.entries(wordMap)) {
      if (val === targetNum && (clean === word || clean.includes(word))) return true;
    }
    return false;
  }

  spokenMatchesWord(transcript, targetWord) {
    const target = String(targetWord || '').toUpperCase().replace(/[^A-Z]/g, '');
    const clean = String(transcript || '').toUpperCase().replace(/[^A-Z]/g, '');
    return Boolean(target) && (clean === target || clean.includes(target));
  }

  spokenMatchesShape(transcript, shapeName, colorName) {
    const clean = String(transcript || '').toLowerCase();
    const s = String(shapeName || '').toLowerCase();
    const c = String(colorName || '').toLowerCase();
    return clean.includes(s) && clean.includes(c);
  }

  toggleGenericVoiceAnswer(mode, btnEl) {
    if (this.dom.celebrationOverlay.classList.contains('active')) return;
    if (this.activeVoiceBtn === btnEl && this.activeVoiceRec) {
      this.stopActiveVoice();
      return;
    }
    this.stopActiveVoice();

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = 'Browser ini belum mendukung jawab suara. Gunakan Chrome/Edge ya!';
      this.renderMascot('motivate', msg);
      this.showMotivationBanner(msg, false);
      return;
    }

    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    const recognition = new SpeechRec();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 4;

    this.activeVoiceRec = recognition;
    this.activeVoiceBtn = btnEl;
    btnEl.classList.add('listening');
    const lbl = btnEl.querySelector('.voice-btn-label');
    if (lbl) lbl.textContent = 'Mendengarkan...';
    this.showMotivationBanner('🎤 Silakan ucapkan jawabannya sekarang!', false);

    recognition.onresult = (event) => {
      const res = event.results && event.results[0];
      if (!res) return;

      let heard = '';
      let matched = false;
      const alts = [];
      for (let i = 0; i < res.length; i++) {
        const t = String(res[i].transcript || '').trim();
        if (i === 0) heard = t;
        alts.push(t);
      }

      if (mode === 'riddle' && this.riddleState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.riddleState.target.word));
      } else if (mode === 'spelling') {
        const wd = WORDS_DATABASE[this.spellingIndex];
        matched = wd && alts.some((t) => this.spokenMatchesWord(t, wd.word));
      } else if (mode === 'shapes' && this.shapesTarget) {
        matched = alts.some((t) => this.spokenMatchesShape(t, this.shapesTarget.shape.name, this.shapesTarget.color.name));
      } else if (mode === 'numadd' && this.numAddState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.numAddState.sum));
      } else if (mode === 'addition' && this.additionState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.additionState.sum));
      } else if (mode === 'subtraction' && this.subtractionState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.subtractionState.diff));
      } else if (mode === 'counting') {
        const nd = NUMBERS_DATABASE[this.countingIndex];
        matched = nd && alts.some((t) => this.spokenMatchesNumber(t, nd.number));
      } else if (mode === 'sequence' && this.sequenceState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.sequenceState.answer));
      } else if (mode === 'clock' && this.clockState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.clockState.hour));
      } else if (mode === 'days' && this.daysState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.daysState.answer));
      } else if (mode === 'position' && this.positionState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.positionState.answer));
      }

      this.stopActiveVoice();
      if (matched) {
        if (mode === 'riddle') this.handleRiddleChoice(this.riddleState.target);
        else if (mode === 'spelling') {
          const wd = WORDS_DATABASE[this.spellingIndex];
          this.spellingFilled = [...wd.letters];
          this.renderSpellingSlots();
          this.triggerSpellingSuccess();
        } else if (mode === 'shapes') {
          const correctBtn = this.dom.shapesOptions.querySelector('[data-correct="1"]');
          this.handleShapeChoice(correctBtn, this.shapesTarget, true);
        } else if (mode === 'numadd') this.handleNumAddChoice(this.numAddState.sum, this.numAddState.sum);
        else if (mode === 'addition') this.handleAdditionChoice(this.additionState.sum, this.additionState.sum);
        else if (mode === 'subtraction') this.handleSubtractionChoice(this.subtractionState.diff, this.subtractionState.diff);
        else if (mode === 'counting') {
          const n = NUMBERS_DATABASE[this.countingIndex].number;
          this.handleNumberChoice(n, n);
        } else if (mode === 'sequence') this.handleSequenceChoice(this.sequenceState.answer);
        else if (mode === 'clock') this.handleClockChoice(this.clockState.hour);
        else if (mode === 'days') this.handleDaysChoice(this.daysState.answer);
        else if (mode === 'position') this.handlePositionChoice(this.positionState.answer);
      } else {
        this.showMotivationBanner(`🗣️ Terdengar: "${heard || '-'}" — coba lagi ya!`, false);
        this.triggerGentleEncouragement();
      }
    };

    recognition.onerror = (event) => {
      this.stopActiveVoice();
      const errMsg = event.error === 'not-allowed'
        ? '⚠️ Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.'
        : '🎤 Suara belum terdengar jelas, coba ucapkan lagi ya!';
      this.showMotivationBanner(errMsg, false);
    };

    recognition.onend = () => {
      this.stopActiveVoice();
    };

    try {
      recognition.start();
    } catch (e) {
      this.stopActiveVoice();
    }
  }

  // ==========================================
  // MODE PENGURANGAN (1–10)
  // ==========================================
  startSubtractionMode() {
    this.switchScreen('subtraction');
    this.loadSubtractionRound();
  }

  getSubtractionPromptText() {
    if (!this.subtractionState) return '';
    const { a, b } = this.subtractionState;
    return `${a} dikurangi ${b} sama dengan berapa?`;
  }

  loadSubtractionRound() {
    const lv = this.getGameLevel('subtraction');
    const maxTotal = lv === 1 ? 6 : (lv === 2 ? 10 : Math.max(15, this.mathMax || 20));
    const a = Math.floor(Math.random() * (maxTotal - 1)) + 2;
    const b = Math.floor(Math.random() * (a - 1)) + 1;
    const diff = a - b;
    const item = NUMBERS_DATABASE[Math.floor(Math.random() * NUMBERS_DATABASE.length)];
    const optCount = lv === 1 ? 3 : 5;

    const opts = new Set([diff]);
    let guard = 0;
    while (opts.size < optCount && guard++ < 80) {
      const delta = Math.floor(Math.random() * 7) - 3;
      const cand = diff + delta;
      if (cand >= 1 && cand <= Math.max(optCount, maxTotal - 1)) opts.add(cand);
    }
    while (opts.size < optCount) {
      opts.add(Math.floor(Math.random() * Math.max(optCount, maxTotal - 1)) + 1);
    }
    const options = [...opts].sort((x, y) => x - y);

    this.subtractionState = { a, b, diff, item, options, tappedSet: new Set() };

    if (this.dom.subtractionPrompt) this.dom.subtractionPrompt.textContent = `Berapa ${a} - ${b}?`;
    if (this.dom.subNumA) this.dom.subNumA.textContent = a;
    if (this.dom.subNumB) this.dom.subNumB.textContent = b;
    if (this.dom.subTakenCount) this.dom.subTakenCount.textContent = b;

    if (this.dom.subtractionItemsA) {
      this.dom.subtractionItemsA.innerHTML = '';
      for (let i = 0; i < diff; i++) {
        const el = document.createElement('div');
        el.className = 'counting-item subtraction-item';
        el.innerHTML = item.svg;
        const idx = i + 1;
        el.addEventListener('click', () => this.handleSubtractionItemTap(el, idx));
        this.dom.subtractionItemsA.appendChild(el);
      }
    }

    if (this.dom.subtractionItemsB) {
      this.dom.subtractionItemsB.innerHTML = '';
      for (let i = 0; i < b; i++) {
        const el = document.createElement('div');
        el.className = 'counting-item subtraction-item removed';
        el.innerHTML = item.svg;
        el.title = 'Sudah diambil';
        this.dom.subtractionItemsB.appendChild(el);
      }
    }

    if (this.dom.subtractionOptions) {
      this.dom.subtractionOptions.innerHTML = '';
      options.forEach(num => {
        const btn = document.createElement('button');
        btn.className = 'btn-number-choice subtraction-choice';
        const dots = '●'.repeat(num);
        btn.innerHTML = `
          <span class="choice-num">${num}</span>
          <span class="choice-dots">${dots}</span>
        `;
        btn.addEventListener('click', () => this.handleSubtractionChoice(num, diff));
        this.dom.subtractionOptions.appendChild(btn);
      });
    }

    const speakText = this.getSubtractionPromptText();
    this.renderMascot('happy', `Ayo hitung sisa ${a} - ${b}! Sentuh gambar yang tersisa ya! ➖`);
    soundEngine.speak(speakText);
  }

  handleSubtractionItemTap(itemEl, index) {
    if (!this.subtractionState) return;
    const { tappedSet } = this.subtractionState;
    if (!tappedSet.has(index)) {
      tappedSet.add(index);
      itemEl.classList.add('tapped');
      const tag = document.createElement('span');
      tag.className = 'counting-tag';
      tag.textContent = tappedSet.size;
      itemEl.appendChild(tag);

      soundEngine.playCountNote(tappedSet.size);
      const indonesianNumbers = ['Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh'];
      const spokenNum = indonesianNumbers[tappedSet.size - 1] || `${tappedSet.size}`;
      soundEngine.speak(spokenNum);
    } else {
      soundEngine.playPop();
    }
  }

  autoCountSubtractionHint() {
    if (!this.subtractionState || !this.dom.subtractionItemsA) return 1000;
    const items = [...this.dom.subtractionItemsA.querySelectorAll('.subtraction-item')];
    this.subtractionState.tappedSet.clear();
    items.forEach(it => {
      it.classList.remove('tapped');
      const tag = it.querySelector('.counting-tag');
      if (tag) tag.remove();
    });

    const { a, b, diff } = this.subtractionState;
    this.renderMascot('happy', 'Ayo hitung sisa benda bersama Ciko! 👆');
    const step = 750;
    items.forEach((it, i) => {
      setTimeout(() => {
        if (this.currentMode !== 'subtraction' || !it.isConnected || this.dom.celebrationOverlay.classList.contains('active')) return;
        this.handleSubtractionItemTap(it, i + 1);
        if (i === items.length - 1) {
          this.renderMascot('cheer', `${a} - ${b} = ${diff}! Ayo pilih angka ${diff}! ➖`);
        }
      }, 300 + i * step);
    });
    return 300 + items.length * step;
  }

  handleSubtractionChoice(selectedNum, correctNum) {
    if (this.dom.celebrationOverlay.classList.contains('active')) return;
    if (selectedNum === correctNum) {
      const { a, b } = this.subtractionState;
      this.addStar();
      soundEngine.playCorrect();
      confetti.burst({ count: 90 });

      this.renderMascot('cheer', `Hebat sekali! ${a} - ${b} = ${correctNum}! 🥳`);
      soundEngine.speak(`Pintar! ${a} dikurangi ${b} sama dengan ${correctNum}!`);

      if (this.pendingClownReward) {
        this.showCelebrationModal(
          '🎪 REWARD BINTANG TERCAPAI! 🎪',
          `Horeee! Kamu berhasil mengumpulkan <b>${this.stars}</b> Bintang! Tekan Lanjut untuk menonton Badut Berjoget Ceria! 🎉`
        );
      } else {
        this.showCelebrationModal(
          'Hebat Pengurangannya! ➖',
          `Benar! <b>${a} - ${b} = ${correctNum}</b>!`
        );
      }
    } else {
      this.triggerGentleEncouragement();
    }
  }


  stopSyllableVoice() {
    if (this.syllableRecognition && this.isListeningSyllable) {
      try { this.syllableRecognition.abort(); } catch (e) {}
    }
    this.isListeningSyllable = false;
    if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.remove('listening');
    if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Jawab Suara';
  }

  toggleSyllableVoiceAnswer() {
    if (!this.syllableState || this.dom.celebrationOverlay.classList.contains('active')) return;
    if (this.isListeningSyllable) {
      this.stopSyllableVoice();
      return;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = 'Browser ini belum mendukung jawab suara. Gunakan Chrome/Edge atau pilih tombol kata ya!';
      this.renderMascot('motivate', msg);
      this.showMotivationBanner(msg, false);
      return;
    }

    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    const recognition = new SpeechRec();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;
    this.syllableRecognition = recognition;
    this.isListeningSyllable = true;

    if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.add('listening');
    if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Mendengarkan...';
    if (this.dom.syllableVoiceStatus) {
      this.dom.syllableVoiceStatus.textContent = '🎤 Silakan ucapkan jawabannya sekarang...';
      this.dom.syllableVoiceStatus.classList.remove('hidden');
    }

    recognition.onresult = (event) => {
      const res = event.results && event.results[0];
      if (!res || !this.syllableState) return;
      const target = this.syllableState.word.toUpperCase();
      let matched = false;
      let heardText = '';

      for (let i = 0; i < res.length; i++) {
        const raw = String(res[i].transcript || '').trim();
        if (i === 0) heardText = raw;
        const normalized = raw.toUpperCase().replace(/[^A-Z]/g, '');
        if (normalized === target || normalized.includes(target)) {
          matched = true;
          break;
        }
      }

      if (this.dom.syllableVoiceStatus) {
        this.dom.syllableVoiceStatus.textContent = `🗣️ Terdengar: "${heardText || '-'}"`;
        this.dom.syllableVoiceStatus.classList.remove('hidden');
      }

      this.stopSyllableVoice();
      if (matched) {
        this.handleSyllableChoice(target, target);
      } else {
        this.triggerGentleEncouragement();
      }
    };

    recognition.onerror = (event) => {
      this.stopSyllableVoice();
      if (this.dom.syllableVoiceStatus) {
        const errMsg = event.error === 'not-allowed'
          ? '⚠️ Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.'
          : '🎤 Suara belum terdengar jelas, coba ucapkan lagi ya!';
        this.dom.syllableVoiceStatus.textContent = errMsg;
        this.dom.syllableVoiceStatus.classList.remove('hidden');
      }
    };

    recognition.onend = () => {
      this.isListeningSyllable = false;
      if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.remove('listening');
      if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Jawab Suara';
    };

    try {
      recognition.start();
    } catch (e) {
      this.stopSyllableVoice();
    }
  }


  stopActiveVoice() {
    if (this.activeVoiceRec) {
      try { this.activeVoiceRec.abort(); } catch (e) {}
      this.activeVoiceRec = null;
    }
    if (this.activeVoiceBtn) {
      this.activeVoiceBtn.classList.remove('listening');
      const lbl = this.activeVoiceBtn.querySelector('.voice-btn-label');
      if (lbl) lbl.textContent = 'Jawab Suara';
      this.activeVoiceBtn = null;
    }
  }

  spokenMatchesNumber(transcript, targetNum) {
    const raw = String(transcript || '').toLowerCase().trim();
    const digits = raw.match(/\d+/g);
    if (digits && digits.some((d) => Number(d) === targetNum)) return true;

    const wordMap = {
      nol: 0, kosong: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5,
      enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10,
      sebelas: 11, 'dua belas': 12, 'tiga belas': 13, 'empat belas': 14,
      'lima belas': 15, 'enam belas': 16, 'tujuh belas': 17,
      'delapan belas': 18, 'sembilan belas': 19, 'dua puluh': 20
    };
    const clean = raw.replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
    for (const [word, val] of Object.entries(wordMap)) {
      if (val === targetNum && (clean === word || clean.includes(word))) return true;
    }
    return false;
  }

  spokenMatchesWord(transcript, targetWord) {
    const target = String(targetWord || '').toUpperCase().replace(/[^A-Z]/g, '');
    const clean = String(transcript || '').toUpperCase().replace(/[^A-Z]/g, '');
    return Boolean(target) && (clean === target || clean.includes(target));
  }

  spokenMatchesShape(transcript, shapeName, colorName) {
    const clean = String(transcript || '').toLowerCase();
    const s = String(shapeName || '').toLowerCase();
    const c = String(colorName || '').toLowerCase();
    return clean.includes(s) && clean.includes(c);
  }

  toggleGenericVoiceAnswer(mode, btnEl) {
    if (this.dom.celebrationOverlay.classList.contains('active')) return;
    if (this.activeVoiceBtn === btnEl && this.activeVoiceRec) {
      this.stopActiveVoice();
      return;
    }
    this.stopActiveVoice();

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = 'Browser ini belum mendukung jawab suara. Gunakan Chrome/Edge ya!';
      this.renderMascot('motivate', msg);
      this.showMotivationBanner(msg, false);
      return;
    }

    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    const recognition = new SpeechRec();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 4;

    this.activeVoiceRec = recognition;
    this.activeVoiceBtn = btnEl;
    btnEl.classList.add('listening');
    const lbl = btnEl.querySelector('.voice-btn-label');
    if (lbl) lbl.textContent = 'Mendengarkan...';
    this.showMotivationBanner('🎤 Silakan ucapkan jawabannya sekarang!', false);

    recognition.onresult = (event) => {
      const res = event.results && event.results[0];
      if (!res) return;

      let heard = '';
      let matched = false;
      const alts = [];
      for (let i = 0; i < res.length; i++) {
        const t = String(res[i].transcript || '').trim();
        if (i === 0) heard = t;
        alts.push(t);
      }

      if (mode === 'riddle' && this.riddleState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.riddleState.target.word));
      } else if (mode === 'spelling') {
        const wd = WORDS_DATABASE[this.spellingIndex];
        matched = wd && alts.some((t) => this.spokenMatchesWord(t, wd.word));
      } else if (mode === 'shapes' && this.shapesTarget) {
        matched = alts.some((t) => this.spokenMatchesShape(t, this.shapesTarget.shape.name, this.shapesTarget.color.name));
      } else if (mode === 'numadd' && this.numAddState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.numAddState.sum));
      } else if (mode === 'addition' && this.additionState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.additionState.sum));
      } else if (mode === 'subtraction' && this.subtractionState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.subtractionState.diff));
      } else if (mode === 'counting') {
        const nd = NUMBERS_DATABASE[this.countingIndex];
        matched = nd && alts.some((t) => this.spokenMatchesNumber(t, nd.number));
      } else if (mode === 'sequence' && this.sequenceState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.sequenceState.answer));
      } else if (mode === 'clock' && this.clockState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.clockState.hour));
      } else if (mode === 'days' && this.daysState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.daysState.answer));
      } else if (mode === 'position' && this.positionState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.positionState.answer));
      }

      this.stopActiveVoice();
      if (matched) {
        if (mode === 'riddle') this.handleRiddleChoice(this.riddleState.target);
        else if (mode === 'spelling') {
          const wd = WORDS_DATABASE[this.spellingIndex];
          this.spellingFilled = [...wd.letters];
          this.renderSpellingSlots();
          this.triggerSpellingSuccess();
        } else if (mode === 'shapes') {
          const correctBtn = this.dom.shapesOptions.querySelector('[data-correct="1"]');
          this.handleShapeChoice(correctBtn, this.shapesTarget, true);
        } else if (mode === 'numadd') this.handleNumAddChoice(this.numAddState.sum, this.numAddState.sum);
        else if (mode === 'addition') this.handleAdditionChoice(this.additionState.sum, this.additionState.sum);
        else if (mode === 'subtraction') this.handleSubtractionChoice(this.subtractionState.diff, this.subtractionState.diff);
        else if (mode === 'counting') {
          const n = NUMBERS_DATABASE[this.countingIndex].number;
          this.handleNumberChoice(n, n);
        } else if (mode === 'sequence') this.handleSequenceChoice(this.sequenceState.answer);
        else if (mode === 'clock') this.handleClockChoice(this.clockState.hour);
        else if (mode === 'days') this.handleDaysChoice(this.daysState.answer);
        else if (mode === 'position') this.handlePositionChoice(this.positionState.answer);
      } else {
        this.showMotivationBanner(`🗣️ Terdengar: "${heard || '-'}" — coba lagi ya!`, false);
        this.triggerGentleEncouragement();
      }
    };

    recognition.onerror = (event) => {
      this.stopActiveVoice();
      const errMsg = event.error === 'not-allowed'
        ? '⚠️ Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.'
        : '🎤 Suara belum terdengar jelas, coba ucapkan lagi ya!';
      this.showMotivationBanner(errMsg, false);
    };

    recognition.onend = () => {
      this.stopActiveVoice();
    };

    try {
      recognition.start();
    } catch (e) {
      this.stopActiveVoice();
    }
  }

  // ==========================================
  // MODE MEMORI KARTU (COCOKKAN PASANGAN)
  // ==========================================
  startMemoryMode() {
    this.switchScreen('memory');
    this.loadMemoryRound();
  }

  loadMemoryRound() {
    const lv = this.getGameLevel('memory');
    const pairCount = lv === 1 ? 4 : (lv === 2 ? 6 : 8);
    const pool = [...NUMBERS_DATABASE].sort(() => Math.random() - 0.5).slice(0, pairCount);
    const cards = [];
    pool.forEach((item, idx) => {
      cards.push({ pairId: idx, item, matched: false, flipped: false });
      cards.push({ pairId: idx, item, matched: false, flipped: false });
    });
    cards.sort(() => Math.random() - 0.5);

    this.memoryState = { cards, pairCount, matchedPairs: 0, openIndices: [], locked: false };
    if (this.dom.memoryStatusPill) this.dom.memoryStatusPill.textContent = `Pasangan: 0 / ${pairCount}`;

    if (this.dom.memoryGrid) {
      this.dom.memoryGrid.innerHTML = '';
      cards.forEach((card, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'memory-card';
        btn.setAttribute('data-idx', i);
        btn.setAttribute('data-pair', card.pairId);
        const label = (card.item.itemWord || card.item.itemName || 'Gambar').replace(/^\w/, ch => ch.toUpperCase());
        btn.innerHTML = `
          <span class="mem-back">❓</span>
          <span class="mem-front">${card.item.svg}<span>${label}</span></span>
        `;
        btn.addEventListener('click', () => this.handleMemoryCardTap(i));
        this.dom.memoryGrid.appendChild(btn);
      });
    }
    this.renderMascot('happy', 'Ayo cari pasangan gambar yang sama! 🃏');
    soundEngine.speak('Ayo cari pasangan gambar yang sama!');
  }

  handleMemoryCardTap(idx) {
    const st = this.memoryState;
    if (!st || st.locked) return;
    const card = st.cards[idx];
    if (!card || card.matched || card.flipped) return;

    soundEngine.playPop();
    card.flipped = true;
    const el = this.dom.memoryGrid.querySelector(`[data-idx="${idx}"]`);
    if (el) el.classList.add('flipped');
    st.openIndices.push(idx);

    if (st.openIndices.length === 2) {
      st.locked = true;
      const [i1, i2] = st.openIndices;
      const c1 = st.cards[i1];
      const c2 = st.cards[i2];
      const el1 = this.dom.memoryGrid.querySelector(`[data-idx="${i1}"]`);
      const el2 = this.dom.memoryGrid.querySelector(`[data-idx="${i2}"]`);

      if (c1.pairId === c2.pairId) {
        c1.matched = true;
        c2.matched = true;
        if (el1) el1.classList.add('matched');
        if (el2) el2.classList.add('matched');
        st.matchedPairs += 1;
        st.openIndices = [];
        st.locked = false;
        if (this.dom.memoryStatusPill) this.dom.memoryStatusPill.textContent = `Pasangan: ${st.matchedPairs} / ${st.pairCount}`;
        soundEngine.playCorrect();
        const matchLabel = c1.item.itemWord || c1.item.itemName || 'Gambar';
        soundEngine.speak(`Cocok! ${matchLabel}!`);

        if (st.matchedPairs >= st.pairCount) {
          this.addStar();
          confetti.burst({ count: 90 });
          this.renderMascot('cheer', 'Hebat! Semua kartu cocok! 🥳');
          setTimeout(() => {
            if (this.pendingClownReward) {
              this.showCelebrationModal('🎪 REWARD BINTANG TERCAPAI! 🎪', `Horeee! Kamu mengumpulkan <b>${this.stars}</b> Bintang!`);
            } else {
              this.showCelebrationModal('Ingatan Hebat! 🃏', 'Semua pasangan gambar berhasil kamu cocokkan!');
            }
          }, 450);
        }
      } else {
        setTimeout(() => {
          c1.flipped = false;
          c2.flipped = false;
          if (el1) el1.classList.remove('flipped');
          if (el2) el2.classList.remove('flipped');
          st.openIndices = [];
          st.locked = false;
        }, 700);
      }
    }
  }

  // ==========================================
  // MODE BANDINGKAN (LEBIH BANYAK / SEDIKIT)
  // ==========================================
  startCompareMode() {
    this.switchScreen('compare');
    this.loadCompareRound();
  }

  loadCompareRound() {
    const maxVal = Math.min(10, this.mathMax || 10);
    const a = Math.floor(Math.random() * maxVal) + 1;
    let b = Math.floor(Math.random() * maxVal) + 1;
    while (b === a) b = Math.floor(Math.random() * maxVal) + 1;

    const askMore = Math.random() < 0.5;
    const answer = askMore ? (a > b ? 'left' : 'right') : (a < b ? 'left' : 'right');
    const item = NUMBERS_DATABASE[Math.floor(Math.random() * NUMBERS_DATABASE.length)];
    const promptText = askMore ? 'Mana yang LEBIH BANYAK? ⚖️' : 'Mana yang LEBIH SEDIKIT? ⚖️';
    const promptSpeak = askMore ? 'Mana yang lebih banyak? Kiri atau kanan?' : 'Mana yang lebih sedikit? Kiri atau kanan?';

    this.compareState = { a, b, askMore, answer, item, promptSpeak };
    if (this.dom.comparePrompt) this.dom.comparePrompt.textContent = promptText;
    if (this.dom.compareVsBadge) this.dom.compareVsBadge.textContent = '?';

    if (this.dom.compareGroupLeft) this.dom.compareGroupLeft.innerHTML = item.svg.repeat(a);
    if (this.dom.compareGroupRight) this.dom.compareGroupRight.innerHTML = item.svg.repeat(b);

    this.renderMascot('happy', askMore ? 'Pilih kotak yang jumlahnya lebih banyak! ⚖️' : 'Pilih kotak yang jumlahnya lebih sedikit! ⚖️');
    soundEngine.speak(promptSpeak);
  }

  handleCompareChoice(side) {
    if (!this.compareState || this.dom.celebrationOverlay.classList.contains('active')) return;
    const { a, b, askMore, answer } = this.compareState;
    if (side === answer) {
      if (this.dom.compareVsBadge) this.dom.compareVsBadge.textContent = a > b ? '>' : '<';
      this.addStar();
      soundEngine.playCorrect();
      confetti.burst({ count: 90 });
      const msg = askMore ? `Benar! ${Math.max(a, b)} lebih banyak dari ${Math.min(a, b)}!` : `Benar! ${Math.min(a, b)} lebih sedikit dari ${Math.max(a, b)}!`;
      this.renderMascot('cheer', `${msg} 🥳`);
      soundEngine.speak(msg);
      if (this.pendingClownReward) {
        this.showCelebrationModal('🎪 REWARD BINTANG TERCAPAI! 🎪', `Horeee! Kamu mengumpulkan <b>${this.stars}</b> Bintang!`);
      } else {
        this.showCelebrationModal('Hebat Membandingkan! ⚖️', `<b>${a} ${a > b ? '&gt;' : '&lt;'} ${b}</b> — ${msg}`);
      }
    } else {
      this.triggerGentleEncouragement();
    }
  }


  stopSyllableVoice() {
    if (this.syllableRecognition && this.isListeningSyllable) {
      try { this.syllableRecognition.abort(); } catch (e) {}
    }
    this.isListeningSyllable = false;
    if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.remove('listening');
    if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Jawab Suara';
  }

  toggleSyllableVoiceAnswer() {
    if (!this.syllableState || this.dom.celebrationOverlay.classList.contains('active')) return;
    if (this.isListeningSyllable) {
      this.stopSyllableVoice();
      return;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = 'Browser ini belum mendukung jawab suara. Gunakan Chrome/Edge atau pilih tombol kata ya!';
      this.renderMascot('motivate', msg);
      this.showMotivationBanner(msg, false);
      return;
    }

    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    const recognition = new SpeechRec();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;
    this.syllableRecognition = recognition;
    this.isListeningSyllable = true;

    if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.add('listening');
    if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Mendengarkan...';
    if (this.dom.syllableVoiceStatus) {
      this.dom.syllableVoiceStatus.textContent = '🎤 Silakan ucapkan jawabannya sekarang...';
      this.dom.syllableVoiceStatus.classList.remove('hidden');
    }

    recognition.onresult = (event) => {
      const res = event.results && event.results[0];
      if (!res || !this.syllableState) return;
      const target = this.syllableState.word.toUpperCase();
      let matched = false;
      let heardText = '';

      for (let i = 0; i < res.length; i++) {
        const raw = String(res[i].transcript || '').trim();
        if (i === 0) heardText = raw;
        const normalized = raw.toUpperCase().replace(/[^A-Z]/g, '');
        if (normalized === target || normalized.includes(target)) {
          matched = true;
          break;
        }
      }

      if (this.dom.syllableVoiceStatus) {
        this.dom.syllableVoiceStatus.textContent = `🗣️ Terdengar: "${heardText || '-'}"`;
        this.dom.syllableVoiceStatus.classList.remove('hidden');
      }

      this.stopSyllableVoice();
      if (matched) {
        this.handleSyllableChoice(target, target);
      } else {
        this.triggerGentleEncouragement();
      }
    };

    recognition.onerror = (event) => {
      this.stopSyllableVoice();
      if (this.dom.syllableVoiceStatus) {
        const errMsg = event.error === 'not-allowed'
          ? '⚠️ Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.'
          : '🎤 Suara belum terdengar jelas, coba ucapkan lagi ya!';
        this.dom.syllableVoiceStatus.textContent = errMsg;
        this.dom.syllableVoiceStatus.classList.remove('hidden');
      }
    };

    recognition.onend = () => {
      this.isListeningSyllable = false;
      if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.remove('listening');
      if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Jawab Suara';
    };

    try {
      recognition.start();
    } catch (e) {
      this.stopSyllableVoice();
    }
  }


  stopActiveVoice() {
    if (this.activeVoiceRec) {
      try { this.activeVoiceRec.abort(); } catch (e) {}
      this.activeVoiceRec = null;
    }
    if (this.activeVoiceBtn) {
      this.activeVoiceBtn.classList.remove('listening');
      const lbl = this.activeVoiceBtn.querySelector('.voice-btn-label');
      if (lbl) lbl.textContent = 'Jawab Suara';
      this.activeVoiceBtn = null;
    }
  }

  spokenMatchesNumber(transcript, targetNum) {
    const raw = String(transcript || '').toLowerCase().trim();
    const digits = raw.match(/\d+/g);
    if (digits && digits.some((d) => Number(d) === targetNum)) return true;

    const wordMap = {
      nol: 0, kosong: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5,
      enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10,
      sebelas: 11, 'dua belas': 12, 'tiga belas': 13, 'empat belas': 14,
      'lima belas': 15, 'enam belas': 16, 'tujuh belas': 17,
      'delapan belas': 18, 'sembilan belas': 19, 'dua puluh': 20
    };
    const clean = raw.replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
    for (const [word, val] of Object.entries(wordMap)) {
      if (val === targetNum && (clean === word || clean.includes(word))) return true;
    }
    return false;
  }

  spokenMatchesWord(transcript, targetWord) {
    const target = String(targetWord || '').toUpperCase().replace(/[^A-Z]/g, '');
    const clean = String(transcript || '').toUpperCase().replace(/[^A-Z]/g, '');
    return Boolean(target) && (clean === target || clean.includes(target));
  }

  spokenMatchesShape(transcript, shapeName, colorName) {
    const clean = String(transcript || '').toLowerCase();
    const s = String(shapeName || '').toLowerCase();
    const c = String(colorName || '').toLowerCase();
    return clean.includes(s) && clean.includes(c);
  }

  toggleGenericVoiceAnswer(mode, btnEl) {
    if (this.dom.celebrationOverlay.classList.contains('active')) return;
    if (this.activeVoiceBtn === btnEl && this.activeVoiceRec) {
      this.stopActiveVoice();
      return;
    }
    this.stopActiveVoice();

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = 'Browser ini belum mendukung jawab suara. Gunakan Chrome/Edge ya!';
      this.renderMascot('motivate', msg);
      this.showMotivationBanner(msg, false);
      return;
    }

    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    const recognition = new SpeechRec();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 4;

    this.activeVoiceRec = recognition;
    this.activeVoiceBtn = btnEl;
    btnEl.classList.add('listening');
    const lbl = btnEl.querySelector('.voice-btn-label');
    if (lbl) lbl.textContent = 'Mendengarkan...';
    this.showMotivationBanner('🎤 Silakan ucapkan jawabannya sekarang!', false);

    recognition.onresult = (event) => {
      const res = event.results && event.results[0];
      if (!res) return;

      let heard = '';
      let matched = false;
      const alts = [];
      for (let i = 0; i < res.length; i++) {
        const t = String(res[i].transcript || '').trim();
        if (i === 0) heard = t;
        alts.push(t);
      }

      if (mode === 'riddle' && this.riddleState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.riddleState.target.word));
      } else if (mode === 'spelling') {
        const wd = WORDS_DATABASE[this.spellingIndex];
        matched = wd && alts.some((t) => this.spokenMatchesWord(t, wd.word));
      } else if (mode === 'shapes' && this.shapesTarget) {
        matched = alts.some((t) => this.spokenMatchesShape(t, this.shapesTarget.shape.name, this.shapesTarget.color.name));
      } else if (mode === 'numadd' && this.numAddState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.numAddState.sum));
      } else if (mode === 'addition' && this.additionState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.additionState.sum));
      } else if (mode === 'subtraction' && this.subtractionState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.subtractionState.diff));
      } else if (mode === 'counting') {
        const nd = NUMBERS_DATABASE[this.countingIndex];
        matched = nd && alts.some((t) => this.spokenMatchesNumber(t, nd.number));
      } else if (mode === 'sequence' && this.sequenceState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.sequenceState.answer));
      } else if (mode === 'clock' && this.clockState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.clockState.hour));
      } else if (mode === 'days' && this.daysState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.daysState.answer));
      } else if (mode === 'position' && this.positionState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.positionState.answer));
      }

      this.stopActiveVoice();
      if (matched) {
        if (mode === 'riddle') this.handleRiddleChoice(this.riddleState.target);
        else if (mode === 'spelling') {
          const wd = WORDS_DATABASE[this.spellingIndex];
          this.spellingFilled = [...wd.letters];
          this.renderSpellingSlots();
          this.triggerSpellingSuccess();
        } else if (mode === 'shapes') {
          const correctBtn = this.dom.shapesOptions.querySelector('[data-correct="1"]');
          this.handleShapeChoice(correctBtn, this.shapesTarget, true);
        } else if (mode === 'numadd') this.handleNumAddChoice(this.numAddState.sum, this.numAddState.sum);
        else if (mode === 'addition') this.handleAdditionChoice(this.additionState.sum, this.additionState.sum);
        else if (mode === 'subtraction') this.handleSubtractionChoice(this.subtractionState.diff, this.subtractionState.diff);
        else if (mode === 'counting') {
          const n = NUMBERS_DATABASE[this.countingIndex].number;
          this.handleNumberChoice(n, n);
        } else if (mode === 'sequence') this.handleSequenceChoice(this.sequenceState.answer);
        else if (mode === 'clock') this.handleClockChoice(this.clockState.hour);
        else if (mode === 'days') this.handleDaysChoice(this.daysState.answer);
        else if (mode === 'position') this.handlePositionChoice(this.positionState.answer);
      } else {
        this.showMotivationBanner(`🗣️ Terdengar: "${heard || '-'}" — coba lagi ya!`, false);
        this.triggerGentleEncouragement();
      }
    };

    recognition.onerror = (event) => {
      this.stopActiveVoice();
      const errMsg = event.error === 'not-allowed'
        ? '⚠️ Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.'
        : '🎤 Suara belum terdengar jelas, coba ucapkan lagi ya!';
      this.showMotivationBanner(errMsg, false);
    };

    recognition.onend = () => {
      this.stopActiveVoice();
    };

    try {
      recognition.start();
    } catch (e) {
      this.stopActiveVoice();
    }
  }

  // ==========================================
  // MODE TEBAK POLA BERULANG
  // ==========================================
  startPatternMode() {
    this.switchScreen('pattern');
    this.loadPatternRound();
  }

  loadPatternRound() {
    const tokens = [
      { emoji: '🍎', name: 'Apel' },
      { emoji: '🍌', name: 'Pisang' },
      { emoji: '🍇', name: 'Anggur' },
      { emoji: '🍓', name: 'Stroberi' },
      { emoji: '🚗', name: 'Mobil' },
      { emoji: '⭐', name: 'Bintang' },
      { emoji: '🌸', name: 'Bunga' },
      { emoji: '🐶', name: 'Anjing' }
    ].sort(() => Math.random() - 0.5);

    const [tA, tB, tC] = tokens;
    const isABAB = Math.random() < 0.65;
    const seq = isABAB ? [tA, tB, tA, tB] : [tA, tA, tB, tA, tA];
    const answer = isABAB ? tA : tB;
    const options = [tA, tB, tC].sort(() => Math.random() - 0.5);
    const speakText = `Perhatikan polanya: ${seq.map(x => x.name).join(', ')}. Selanjutnya apa ya?`;

    this.patternState = { seq, answer, options, speakText };
    if (this.dom.patternSequence) {
      this.dom.patternSequence.innerHTML =
        seq.map(t => `<div class="pattern-token">${t.emoji}</div>`).join('') +
        `<div class="pattern-token missing">?</div>`;
    }
    if (this.dom.patternOptions) {
      this.dom.patternOptions.innerHTML = '';
      options.forEach(opt => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-pattern-choice';
        btn.textContent = opt.emoji;
        if (opt.name === answer.name) btn.setAttribute('data-correct', '1');
        btn.addEventListener('click', () => this.handlePatternChoice(opt));
        this.dom.patternOptions.appendChild(btn);
      });
    }
    this.renderMascot('happy', 'Ayo tebak gambar setelahnya! 🧩');
    soundEngine.speak(speakText);
  }

  handlePatternChoice(opt) {
    if (!this.patternState || this.dom.celebrationOverlay.classList.contains('active')) return;
    const { answer } = this.patternState;
    if (opt.name === answer.name) {
      this.addStar();
      soundEngine.playCorrect();
      confetti.burst({ count: 90 });
      this.renderMascot('cheer', `Tepat sekali! Jawabannya ${answer.name} ${answer.emoji}! 🥳`);
      soundEngine.speak(`Hebat! Jawabannya ${answer.name}!`);
      if (this.pendingClownReward) {
        this.showCelebrationModal('🎪 REWARD BINTANG TERCAPAI! 🎪', `Horeee! Kamu mengumpulkan <b>${this.stars}</b> Bintang!`);
      } else {
        this.showCelebrationModal('Hebat Menebak Pola! 🧩', `Benar! Gambar berikutnya adalah <b>${answer.emoji} ${answer.name}</b>!`);
      }
    } else {
      this.triggerGentleEncouragement();
    }
  }


  stopSyllableVoice() {
    if (this.syllableRecognition && this.isListeningSyllable) {
      try { this.syllableRecognition.abort(); } catch (e) {}
    }
    this.isListeningSyllable = false;
    if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.remove('listening');
    if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Jawab Suara';
  }

  toggleSyllableVoiceAnswer() {
    if (!this.syllableState || this.dom.celebrationOverlay.classList.contains('active')) return;
    if (this.isListeningSyllable) {
      this.stopSyllableVoice();
      return;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = 'Browser ini belum mendukung jawab suara. Gunakan Chrome/Edge atau pilih tombol kata ya!';
      this.renderMascot('motivate', msg);
      this.showMotivationBanner(msg, false);
      return;
    }

    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    const recognition = new SpeechRec();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;
    this.syllableRecognition = recognition;
    this.isListeningSyllable = true;

    if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.add('listening');
    if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Mendengarkan...';
    if (this.dom.syllableVoiceStatus) {
      this.dom.syllableVoiceStatus.textContent = '🎤 Silakan ucapkan jawabannya sekarang...';
      this.dom.syllableVoiceStatus.classList.remove('hidden');
    }

    recognition.onresult = (event) => {
      const res = event.results && event.results[0];
      if (!res || !this.syllableState) return;
      const target = this.syllableState.word.toUpperCase();
      let matched = false;
      let heardText = '';

      for (let i = 0; i < res.length; i++) {
        const raw = String(res[i].transcript || '').trim();
        if (i === 0) heardText = raw;
        const normalized = raw.toUpperCase().replace(/[^A-Z]/g, '');
        if (normalized === target || normalized.includes(target)) {
          matched = true;
          break;
        }
      }

      if (this.dom.syllableVoiceStatus) {
        this.dom.syllableVoiceStatus.textContent = `🗣️ Terdengar: "${heardText || '-'}"`;
        this.dom.syllableVoiceStatus.classList.remove('hidden');
      }

      this.stopSyllableVoice();
      if (matched) {
        this.handleSyllableChoice(target, target);
      } else {
        this.triggerGentleEncouragement();
      }
    };

    recognition.onerror = (event) => {
      this.stopSyllableVoice();
      if (this.dom.syllableVoiceStatus) {
        const errMsg = event.error === 'not-allowed'
          ? '⚠️ Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.'
          : '🎤 Suara belum terdengar jelas, coba ucapkan lagi ya!';
        this.dom.syllableVoiceStatus.textContent = errMsg;
        this.dom.syllableVoiceStatus.classList.remove('hidden');
      }
    };

    recognition.onend = () => {
      this.isListeningSyllable = false;
      if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.remove('listening');
      if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Jawab Suara';
    };

    try {
      recognition.start();
    } catch (e) {
      this.stopSyllableVoice();
    }
  }


  stopActiveVoice() {
    if (this.activeVoiceRec) {
      try { this.activeVoiceRec.abort(); } catch (e) {}
      this.activeVoiceRec = null;
    }
    if (this.activeVoiceBtn) {
      this.activeVoiceBtn.classList.remove('listening');
      const lbl = this.activeVoiceBtn.querySelector('.voice-btn-label');
      if (lbl) lbl.textContent = 'Jawab Suara';
      this.activeVoiceBtn = null;
    }
  }

  spokenMatchesNumber(transcript, targetNum) {
    const raw = String(transcript || '').toLowerCase().trim();
    const digits = raw.match(/\d+/g);
    if (digits && digits.some((d) => Number(d) === targetNum)) return true;

    const wordMap = {
      nol: 0, kosong: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5,
      enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10,
      sebelas: 11, 'dua belas': 12, 'tiga belas': 13, 'empat belas': 14,
      'lima belas': 15, 'enam belas': 16, 'tujuh belas': 17,
      'delapan belas': 18, 'sembilan belas': 19, 'dua puluh': 20
    };
    const clean = raw.replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
    for (const [word, val] of Object.entries(wordMap)) {
      if (val === targetNum && (clean === word || clean.includes(word))) return true;
    }
    return false;
  }

  spokenMatchesWord(transcript, targetWord) {
    const target = String(targetWord || '').toUpperCase().replace(/[^A-Z]/g, '');
    const clean = String(transcript || '').toUpperCase().replace(/[^A-Z]/g, '');
    return Boolean(target) && (clean === target || clean.includes(target));
  }

  spokenMatchesShape(transcript, shapeName, colorName) {
    const clean = String(transcript || '').toLowerCase();
    const s = String(shapeName || '').toLowerCase();
    const c = String(colorName || '').toLowerCase();
    return clean.includes(s) && clean.includes(c);
  }

  toggleGenericVoiceAnswer(mode, btnEl) {
    if (this.dom.celebrationOverlay.classList.contains('active')) return;
    if (this.activeVoiceBtn === btnEl && this.activeVoiceRec) {
      this.stopActiveVoice();
      return;
    }
    this.stopActiveVoice();

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = 'Browser ini belum mendukung jawab suara. Gunakan Chrome/Edge ya!';
      this.renderMascot('motivate', msg);
      this.showMotivationBanner(msg, false);
      return;
    }

    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    const recognition = new SpeechRec();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 4;

    this.activeVoiceRec = recognition;
    this.activeVoiceBtn = btnEl;
    btnEl.classList.add('listening');
    const lbl = btnEl.querySelector('.voice-btn-label');
    if (lbl) lbl.textContent = 'Mendengarkan...';
    this.showMotivationBanner('🎤 Silakan ucapkan jawabannya sekarang!', false);

    recognition.onresult = (event) => {
      const res = event.results && event.results[0];
      if (!res) return;

      let heard = '';
      let matched = false;
      const alts = [];
      for (let i = 0; i < res.length; i++) {
        const t = String(res[i].transcript || '').trim();
        if (i === 0) heard = t;
        alts.push(t);
      }

      if (mode === 'riddle' && this.riddleState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.riddleState.target.word));
      } else if (mode === 'spelling') {
        const wd = WORDS_DATABASE[this.spellingIndex];
        matched = wd && alts.some((t) => this.spokenMatchesWord(t, wd.word));
      } else if (mode === 'shapes' && this.shapesTarget) {
        matched = alts.some((t) => this.spokenMatchesShape(t, this.shapesTarget.shape.name, this.shapesTarget.color.name));
      } else if (mode === 'numadd' && this.numAddState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.numAddState.sum));
      } else if (mode === 'addition' && this.additionState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.additionState.sum));
      } else if (mode === 'subtraction' && this.subtractionState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.subtractionState.diff));
      } else if (mode === 'counting') {
        const nd = NUMBERS_DATABASE[this.countingIndex];
        matched = nd && alts.some((t) => this.spokenMatchesNumber(t, nd.number));
      } else if (mode === 'sequence' && this.sequenceState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.sequenceState.answer));
      } else if (mode === 'clock' && this.clockState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.clockState.hour));
      } else if (mode === 'days' && this.daysState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.daysState.answer));
      } else if (mode === 'position' && this.positionState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.positionState.answer));
      }

      this.stopActiveVoice();
      if (matched) {
        if (mode === 'riddle') this.handleRiddleChoice(this.riddleState.target);
        else if (mode === 'spelling') {
          const wd = WORDS_DATABASE[this.spellingIndex];
          this.spellingFilled = [...wd.letters];
          this.renderSpellingSlots();
          this.triggerSpellingSuccess();
        } else if (mode === 'shapes') {
          const correctBtn = this.dom.shapesOptions.querySelector('[data-correct="1"]');
          this.handleShapeChoice(correctBtn, this.shapesTarget, true);
        } else if (mode === 'numadd') this.handleNumAddChoice(this.numAddState.sum, this.numAddState.sum);
        else if (mode === 'addition') this.handleAdditionChoice(this.additionState.sum, this.additionState.sum);
        else if (mode === 'subtraction') this.handleSubtractionChoice(this.subtractionState.diff, this.subtractionState.diff);
        else if (mode === 'counting') {
          const n = NUMBERS_DATABASE[this.countingIndex].number;
          this.handleNumberChoice(n, n);
        } else if (mode === 'sequence') this.handleSequenceChoice(this.sequenceState.answer);
        else if (mode === 'clock') this.handleClockChoice(this.clockState.hour);
        else if (mode === 'days') this.handleDaysChoice(this.daysState.answer);
        else if (mode === 'position') this.handlePositionChoice(this.positionState.answer);
      } else {
        this.showMotivationBanner(`🗣️ Terdengar: "${heard || '-'}" — coba lagi ya!`, false);
        this.triggerGentleEncouragement();
      }
    };

    recognition.onerror = (event) => {
      this.stopActiveVoice();
      const errMsg = event.error === 'not-allowed'
        ? '⚠️ Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.'
        : '🎤 Suara belum terdengar jelas, coba ucapkan lagi ya!';
      this.showMotivationBanner(errMsg, false);
    };

    recognition.onend = () => {
      this.stopActiveVoice();
    };

    try {
      recognition.start();
    } catch (e) {
      this.stopActiveVoice();
    }
  }

  // ==========================================
  // MODE MEWARNAI GAMBAR (TAP-TO-FILL)
  // ==========================================
  startColoringMode() {
    this.switchScreen('coloring');
    this.renderColoringPalette();
    this.renderColoringTemplate();
    this.renderMascot('happy', 'Pilih warna kesukaanmu lalu sentuh gambarnya! 🖍️');
    soundEngine.speak('Pilih warna kesukaanmu lalu sentuh gambarnya ya!');
  }

  renderColoringPalette() {
    if (!this.dom.coloringPalette) return;
    const colors = ['#FF595E', '#FF924C', '#FFCA3A', '#8AC926', '#1982C4', '#6A4C93', '#FF70A6', '#FFFFFF'];
    this.dom.coloringPalette.innerHTML = '';
    colors.forEach(col => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `color-swatch ${this.coloringColor === col ? 'active' : ''}`;
      btn.style.background = col;
      btn.addEventListener('click', () => {
        soundEngine.playClick();
        this.coloringColor = col;
        this.dom.coloringPalette.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
        btn.classList.add('active');
      });
      this.dom.coloringPalette.appendChild(btn);
    });
  }

  renderColoringTemplate() {
    const templates = [
      {
        title: 'Rumah Ceria',
        svg: `<svg viewBox="0 0 220 180">
          <polygon class="colorable" points="110,18 28,82 192,82" fill="#FFFFFF" stroke="#334155" stroke-width="4" stroke-linejoin="round"/>
          <rect class="colorable" x="46" y="82" width="128" height="82" rx="6" fill="#FFFFFF" stroke="#334155" stroke-width="4"/>
          <rect class="colorable" x="92" y="114" width="36" height="50" rx="4" fill="#FFFFFF" stroke="#334155" stroke-width="4"/>
          <rect class="colorable" x="58" y="98" width="24" height="24" rx="4" fill="#FFFFFF" stroke="#334155" stroke-width="3.5"/>
          <rect class="colorable" x="138" y="98" width="24" height="24" rx="4" fill="#FFFFFF" stroke="#334155" stroke-width="3.5"/>
          <circle class="colorable" cx="184" cy="34" r="18" fill="#FFFFFF" stroke="#334155" stroke-width="3.5"/>
        </svg>`
      },
      {
        title: 'Mobil Lucu',
        svg: `<svg viewBox="0 0 220 160">
          <path class="colorable" d="M55,75 L78,40 L145,40 L168,75 Z" fill="#FFFFFF" stroke="#334155" stroke-width="4" stroke-linejoin="round"/>
          <rect class="colorable" x="26" y="75" width="168" height="44" rx="16" fill="#FFFFFF" stroke="#334155" stroke-width="4"/>
          <rect class="colorable" x="78" y="48" width="28" height="22" rx="4" fill="#FFFFFF" stroke="#334155" stroke-width="3"/>
          <rect class="colorable" x="114" y="48" width="28" height="22" rx="4" fill="#FFFFFF" stroke="#334155" stroke-width="3"/>
          <circle class="colorable" cx="65" cy="122" r="20" fill="#FFFFFF" stroke="#334155" stroke-width="4"/>
          <circle class="colorable" cx="155" cy="122" r="20" fill="#FFFFFF" stroke="#334155" stroke-width="4"/>
        </svg>`
      },
      {
        title: 'Bunga Matahari',
        svg: `<svg viewBox="0 0 200 180">
          <rect class="colorable" x="94" y="96" width="12" height="70" rx="5" fill="#FFFFFF" stroke="#334155" stroke-width="3.5"/>
          <ellipse class="colorable" cx="72" cy="132" rx="22" ry="11" transform="rotate(-25 72 132)" fill="#FFFFFF" stroke="#334155" stroke-width="3.5"/>
          <ellipse class="colorable" cx="128" cy="132" rx="22" ry="11" transform="rotate(25 128 132)" fill="#FFFFFF" stroke="#334155" stroke-width="3.5"/>
          <circle class="colorable" cx="100" cy="30" r="18" fill="#FFFFFF" stroke="#334155" stroke-width="3.5"/>
          <circle class="colorable" cx="136" cy="48" r="18" fill="#FFFFFF" stroke="#334155" stroke-width="3.5"/>
          <circle class="colorable" cx="136" cy="86" r="18" fill="#FFFFFF" stroke="#334155" stroke-width="3.5"/>
          <circle class="colorable" cx="64" cy="48" r="18" fill="#FFFFFF" stroke="#334155" stroke-width="3.5"/>
          <circle class="colorable" cx="64" cy="86" r="18" fill="#FFFFFF" stroke="#334155" stroke-width="3.5"/>
          <circle class="colorable" cx="100" cy="67" r="24" fill="#FFFFFF" stroke="#334155" stroke-width="4"/>
        </svg>`
      },
      {
        title: 'Kupu-Kupu',
        svg: `<svg viewBox="0 0 220 170">
          <ellipse class="colorable" cx="68" cy="60" rx="40" ry="32" fill="#FFFFFF" stroke="#334155" stroke-width="4"/>
          <ellipse class="colorable" cx="152" cy="60" rx="40" ry="32" fill="#FFFFFF" stroke="#334155" stroke-width="4"/>
          <ellipse class="colorable" cx="76" cy="114" rx="30" ry="26" fill="#FFFFFF" stroke="#334155" stroke-width="4"/>
          <ellipse class="colorable" cx="144" cy="114" rx="30" ry="26" fill="#FFFFFF" stroke="#334155" stroke-width="4"/>
          <rect class="colorable" x="101" y="42" width="18" height="92" rx="9" fill="#FFFFFF" stroke="#334155" stroke-width="4"/>
          <circle class="colorable" cx="110" cy="34" r="14" fill="#FFFFFF" stroke="#334155" stroke-width="4"/>
        </svg>`
      }
    ];
    const tpl = templates[this.coloringIndex % templates.length];
    if (this.dom.coloringTitlePill) this.dom.coloringTitlePill.textContent = tpl.title;
    if (this.dom.coloringCanvasWrap) {
      this.dom.coloringCanvasWrap.innerHTML = tpl.svg;
      this.dom.coloringCanvasWrap.querySelectorAll('.colorable').forEach(part => {
        part.addEventListener('click', () => {
          soundEngine.playPop();
          part.setAttribute('fill', this.coloringColor);
        });
      });
    }
  }

  finishColoring() {
    this.addStar();
    soundEngine.playCorrect();
    confetti.burst({ count: 90 });
    this.renderMascot('cheer', 'Wah bagus sekali warnanya! Kamu seniman hebat! 🎨');
    soundEngine.speak('Wah bagus sekali warnanya! Kamu hebat!');
    if (this.pendingClownReward) {
      this.showCelebrationModal('🎪 REWARD BINTANG TERCAPAI! 🎪', `Horeee! Kamu mengumpulkan <b>${this.stars}</b> Bintang!`);
    } else {
      this.showCelebrationModal('Karya Indah! 🖍️', 'Gambarmu sangat berwarna dan cantik!');
    }
  }

  // ==========================================
  // MODE KUIS TEBAK CIKO (PETUNJUK BERSUARA)
  // ==========================================
  startRiddleMode() {
    this.switchScreen('riddle');
    this.loadRiddleRound();
  }

  loadRiddleRound() {
    const extraItems = [
      {
        word: 'BULAN',
        svg: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="#1E1B4B"/><path d="M58,18 A30,30 0 1,0 82,66 A24,24 0 1,1 58,18 Z" fill="#FDE047"/><circle cx="72" cy="30" r="3" fill="#FEF08A"/><circle cx="30" cy="28" r="2.5" fill="#FEF08A"/></svg>`
      },
      {
        word: 'BALON',
        svg: `<svg viewBox="0 0 100 100"><ellipse cx="50" cy="40" rx="26" ry="31" fill="#F43F5E"/><ellipse cx="41" cy="30" rx="7" ry="12" fill="#FDA4AF" opacity="0.65"/><polygon points="46,71 54,71 50,77" fill="#E11D48"/><path d="M50,77 Q45,86 52,95" fill="none" stroke="#64748B" stroke-width="3" stroke-linecap="round"/></svg>`
      },
      {
        word: 'PISANG',
        svg: `<svg viewBox="0 0 100 100"><path d="M26,70 Q58,82 78,24 Q82,18 74,20 Q56,62 24,58 Q18,62 26,70 Z" fill="#FACC15" stroke="#CA8A04" stroke-width="3" stroke-linejoin="round"/><path d="M74,20 L78,14" stroke="#713F12" stroke-width="4" stroke-linecap="round"/></svg>`
      },
      {
        word: 'KUCING',
        svg: `<svg viewBox="0 0 100 100"><polygon points="24,42 30,16 46,32" fill="#FB923C"/><polygon points="76,42 70,16 54,32" fill="#FB923C"/><circle cx="50" cy="56" r="28" fill="#FDBA74"/><circle cx="40" cy="52" r="4" fill="#1E293B"/><circle cx="60" cy="52" r="4" fill="#1E293B"/><polygon points="47,60 53,60 50,64" fill="#F43F5E"/><path d="M44,67 Q50,72 56,67" fill="none" stroke="#1E293B" stroke-width="2.5" stroke-linecap="round"/></svg>`
      }
    ];

    const allRiddlePool = [...WORDS_DATABASE, ...extraItems];
    const riddles = [
      { word: 'BULAN', clue: 'Aku bersinar terang di langit malam hari. Siapa aku?' },
      { word: 'BALON', clue: 'Aku ringan, berwarna-warni, dan bisa terbang tinggi. Siapa aku?' },
      { word: 'PISANG', clue: 'Aku buah panjang berwarna kuning dan sangat disukai monyet. Siapa aku?' },
      { word: 'KUCING', clue: 'Aku hewan berbulu lembut yang suaranya meong. Siapa aku?' },
      { word: 'APEL', clue: 'Aku buah berwarna merah, bulat, dan rasanya segar. Siapa aku?' },
      { word: 'MOBIL', clue: 'Aku punya empat roda dan berjalan di jalan raya. Siapa aku?' },
      { word: 'BOLA', clue: 'Bentukku bulat dan aku suka ditendang saat bermain. Siapa aku?' },
      { word: 'BUKU', clue: 'Aku punya banyak halaman berisi cerita dan gambar. Siapa aku?' },
      { word: 'IKAN', clue: 'Aku hidup dan berenang di dalam air. Siapa aku?' },
      { word: 'ROTI', clue: 'Aku makanan empuk yang enak dimakan saat sarapan. Siapa aku?' },
      { word: 'SUSU', clue: 'Aku minuman sehat berwarna putih yang kaya kalsium. Siapa aku?' },
      { word: 'TOPI', clue: 'Aku dipakai di atas kepala untuk melindungi dari panas matahari. Siapa aku?' }
    ];

    const picked = riddles[Math.floor(Math.random() * riddles.length)];
    const targetWord = allRiddlePool.find(w => w.word === picked.word);
    const riddleOptCount = this.getGameLevel('riddle') === 1 ? 3 : (this.getGameLevel('riddle') === 2 ? 4 : 5);
    const distractors = allRiddlePool
      .filter(w => w.word !== targetWord.word)
      .sort(() => Math.random() - 0.5)
      .slice(0, riddleOptCount - 1);
    const options = [targetWord, ...distractors].sort(() => Math.random() - 0.5);

    this.riddleState = { clue: picked.clue, target: targetWord, options };
    if (this.dom.riddleClueText) this.dom.riddleClueText.textContent = picked.clue;
    if (this.dom.riddleOptions) {
      this.dom.riddleOptions.innerHTML = '';
      options.forEach(opt => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-riddle-choice';
        if (opt.word === targetWord.word) btn.setAttribute('data-correct', '1');
        btn.innerHTML = `${opt.svg}<span>${opt.word}</span>`;
        btn.addEventListener('click', () => this.handleRiddleChoice(opt));
        this.dom.riddleOptions.appendChild(btn);
      });
    }
    this.renderMascot('happy', 'Dengarkan teka-teki Ciko ya! 🕵️');
    soundEngine.speak(picked.clue);
  }

  handleRiddleChoice(opt) {
    if (!this.riddleState || this.dom.celebrationOverlay.classList.contains('active')) return;
    const { target } = this.riddleState;
    if (opt.word === target.word) {
      this.addStar();
      soundEngine.playCorrect();
      confetti.burst({ count: 90 });
      this.renderMascot('cheer', `Benar! Jawabannya adalah ${target.word}! 🥳`);
      soundEngine.speak(`Pintar! Jawabannya adalah ${target.word}!`);
      if (this.pendingClownReward) {
        this.showCelebrationModal('🎪 REWARD BINTANG TERCAPAI! 🎪', `Horeee! Kamu mengumpulkan <b>${this.stars}</b> Bintang!`);
      } else {
        this.showCelebrationModal('Tebakan Tepat! 🕵️', `Hebat! Jawabannya adalah <b>${target.word}</b>!`);
      }
    } else {
      this.triggerGentleEncouragement();
    }
  }


  stopSyllableVoice() {
    if (this.syllableRecognition && this.isListeningSyllable) {
      try { this.syllableRecognition.abort(); } catch (e) {}
    }
    this.isListeningSyllable = false;
    if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.remove('listening');
    if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Jawab Suara';
  }

  toggleSyllableVoiceAnswer() {
    if (!this.syllableState || this.dom.celebrationOverlay.classList.contains('active')) return;
    if (this.isListeningSyllable) {
      this.stopSyllableVoice();
      return;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = 'Browser ini belum mendukung jawab suara. Gunakan Chrome/Edge atau pilih tombol kata ya!';
      this.renderMascot('motivate', msg);
      this.showMotivationBanner(msg, false);
      return;
    }

    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    const recognition = new SpeechRec();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;
    this.syllableRecognition = recognition;
    this.isListeningSyllable = true;

    if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.add('listening');
    if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Mendengarkan...';
    if (this.dom.syllableVoiceStatus) {
      this.dom.syllableVoiceStatus.textContent = '🎤 Silakan ucapkan jawabannya sekarang...';
      this.dom.syllableVoiceStatus.classList.remove('hidden');
    }

    recognition.onresult = (event) => {
      const res = event.results && event.results[0];
      if (!res || !this.syllableState) return;
      const target = this.syllableState.word.toUpperCase();
      let matched = false;
      let heardText = '';

      for (let i = 0; i < res.length; i++) {
        const raw = String(res[i].transcript || '').trim();
        if (i === 0) heardText = raw;
        const normalized = raw.toUpperCase().replace(/[^A-Z]/g, '');
        if (normalized === target || normalized.includes(target)) {
          matched = true;
          break;
        }
      }

      if (this.dom.syllableVoiceStatus) {
        this.dom.syllableVoiceStatus.textContent = `🗣️ Terdengar: "${heardText || '-'}"`;
        this.dom.syllableVoiceStatus.classList.remove('hidden');
      }

      this.stopSyllableVoice();
      if (matched) {
        this.handleSyllableChoice(target, target);
      } else {
        this.triggerGentleEncouragement();
      }
    };

    recognition.onerror = (event) => {
      this.stopSyllableVoice();
      if (this.dom.syllableVoiceStatus) {
        const errMsg = event.error === 'not-allowed'
          ? '⚠️ Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.'
          : '🎤 Suara belum terdengar jelas, coba ucapkan lagi ya!';
        this.dom.syllableVoiceStatus.textContent = errMsg;
        this.dom.syllableVoiceStatus.classList.remove('hidden');
      }
    };

    recognition.onend = () => {
      this.isListeningSyllable = false;
      if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.remove('listening');
      if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Jawab Suara';
    };

    try {
      recognition.start();
    } catch (e) {
      this.stopSyllableVoice();
    }
  }


  stopActiveVoice() {
    if (this.activeVoiceRec) {
      try { this.activeVoiceRec.abort(); } catch (e) {}
      this.activeVoiceRec = null;
    }
    if (this.activeVoiceBtn) {
      this.activeVoiceBtn.classList.remove('listening');
      const lbl = this.activeVoiceBtn.querySelector('.voice-btn-label');
      if (lbl) lbl.textContent = 'Jawab Suara';
      this.activeVoiceBtn = null;
    }
  }

  spokenMatchesNumber(transcript, targetNum) {
    const raw = String(transcript || '').toLowerCase().trim();
    const digits = raw.match(/\d+/g);
    if (digits && digits.some((d) => Number(d) === targetNum)) return true;

    const wordMap = {
      nol: 0, kosong: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5,
      enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10,
      sebelas: 11, 'dua belas': 12, 'tiga belas': 13, 'empat belas': 14,
      'lima belas': 15, 'enam belas': 16, 'tujuh belas': 17,
      'delapan belas': 18, 'sembilan belas': 19, 'dua puluh': 20
    };
    const clean = raw.replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
    for (const [word, val] of Object.entries(wordMap)) {
      if (val === targetNum && (clean === word || clean.includes(word))) return true;
    }
    return false;
  }

  spokenMatchesWord(transcript, targetWord) {
    const target = String(targetWord || '').toUpperCase().replace(/[^A-Z]/g, '');
    const clean = String(transcript || '').toUpperCase().replace(/[^A-Z]/g, '');
    return Boolean(target) && (clean === target || clean.includes(target));
  }

  spokenMatchesShape(transcript, shapeName, colorName) {
    const clean = String(transcript || '').toLowerCase();
    const s = String(shapeName || '').toLowerCase();
    const c = String(colorName || '').toLowerCase();
    return clean.includes(s) && clean.includes(c);
  }

  toggleGenericVoiceAnswer(mode, btnEl) {
    if (this.dom.celebrationOverlay.classList.contains('active')) return;
    if (this.activeVoiceBtn === btnEl && this.activeVoiceRec) {
      this.stopActiveVoice();
      return;
    }
    this.stopActiveVoice();

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = 'Browser ini belum mendukung jawab suara. Gunakan Chrome/Edge ya!';
      this.renderMascot('motivate', msg);
      this.showMotivationBanner(msg, false);
      return;
    }

    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    const recognition = new SpeechRec();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 4;

    this.activeVoiceRec = recognition;
    this.activeVoiceBtn = btnEl;
    btnEl.classList.add('listening');
    const lbl = btnEl.querySelector('.voice-btn-label');
    if (lbl) lbl.textContent = 'Mendengarkan...';
    this.showMotivationBanner('🎤 Silakan ucapkan jawabannya sekarang!', false);

    recognition.onresult = (event) => {
      const res = event.results && event.results[0];
      if (!res) return;

      let heard = '';
      let matched = false;
      const alts = [];
      for (let i = 0; i < res.length; i++) {
        const t = String(res[i].transcript || '').trim();
        if (i === 0) heard = t;
        alts.push(t);
      }

      if (mode === 'riddle' && this.riddleState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.riddleState.target.word));
      } else if (mode === 'spelling') {
        const wd = WORDS_DATABASE[this.spellingIndex];
        matched = wd && alts.some((t) => this.spokenMatchesWord(t, wd.word));
      } else if (mode === 'shapes' && this.shapesTarget) {
        matched = alts.some((t) => this.spokenMatchesShape(t, this.shapesTarget.shape.name, this.shapesTarget.color.name));
      } else if (mode === 'numadd' && this.numAddState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.numAddState.sum));
      } else if (mode === 'addition' && this.additionState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.additionState.sum));
      } else if (mode === 'subtraction' && this.subtractionState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.subtractionState.diff));
      } else if (mode === 'counting') {
        const nd = NUMBERS_DATABASE[this.countingIndex];
        matched = nd && alts.some((t) => this.spokenMatchesNumber(t, nd.number));
      } else if (mode === 'sequence' && this.sequenceState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.sequenceState.answer));
      } else if (mode === 'clock' && this.clockState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.clockState.hour));
      } else if (mode === 'days' && this.daysState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.daysState.answer));
      } else if (mode === 'position' && this.positionState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.positionState.answer));
      }

      this.stopActiveVoice();
      if (matched) {
        if (mode === 'riddle') this.handleRiddleChoice(this.riddleState.target);
        else if (mode === 'spelling') {
          const wd = WORDS_DATABASE[this.spellingIndex];
          this.spellingFilled = [...wd.letters];
          this.renderSpellingSlots();
          this.triggerSpellingSuccess();
        } else if (mode === 'shapes') {
          const correctBtn = this.dom.shapesOptions.querySelector('[data-correct="1"]');
          this.handleShapeChoice(correctBtn, this.shapesTarget, true);
        } else if (mode === 'numadd') this.handleNumAddChoice(this.numAddState.sum, this.numAddState.sum);
        else if (mode === 'addition') this.handleAdditionChoice(this.additionState.sum, this.additionState.sum);
        else if (mode === 'subtraction') this.handleSubtractionChoice(this.subtractionState.diff, this.subtractionState.diff);
        else if (mode === 'counting') {
          const n = NUMBERS_DATABASE[this.countingIndex].number;
          this.handleNumberChoice(n, n);
        } else if (mode === 'sequence') this.handleSequenceChoice(this.sequenceState.answer);
        else if (mode === 'clock') this.handleClockChoice(this.clockState.hour);
        else if (mode === 'days') this.handleDaysChoice(this.daysState.answer);
        else if (mode === 'position') this.handlePositionChoice(this.positionState.answer);
      } else {
        this.showMotivationBanner(`🗣️ Terdengar: "${heard || '-'}" — coba lagi ya!`, false);
        this.triggerGentleEncouragement();
      }
    };

    recognition.onerror = (event) => {
      this.stopActiveVoice();
      const errMsg = event.error === 'not-allowed'
        ? '⚠️ Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.'
        : '🎤 Suara belum terdengar jelas, coba ucapkan lagi ya!';
      this.showMotivationBanner(errMsg, false);
    };

    recognition.onend = () => {
      this.stopActiveVoice();
    };

    try {
      recognition.start();
    } catch (e) {
      this.stopActiveVoice();
    }
  }

  // ==========================================
  // MODE MENJIPLAK HURUF & ANGKA (TRACING)
  // ==========================================
  getTracingChars() {
    return ['A', 'B', 'C', 'D', 'E', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  }

  startTracingMode() {
    this.switchScreen('tracing');
    this.renderTracingGuide();
  }

  renderTracingGuide() {
    const canvas = this.dom.tracingCanvas;
    if (!canvas) return;
    const ch = this.getTracingChars()[this.tracingIndex % this.getTracingChars().length];
    const isNum = /^[0-9]$/.test(ch);
    if (this.dom.tracingPrompt) {
      this.dom.tracingPrompt.textContent = `Ikuti garis ${isNum ? 'angka' : 'huruf'} ${ch} dengan jarimu! ✍️`;
    }
    if (this.dom.tracingTargetPill) {
      this.dom.tracingTargetPill.textContent = `${isNum ? 'Angka' : 'Huruf'} ${ch}`;
    }

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Gambar panduan putus-putus pada canvas utama
    ctx.save();
    ctx.font = '900 175px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFE4E6';
    ctx.fillText(ch, canvas.width / 2, canvas.height / 2 + 8);
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#FB7185';
    ctx.strokeText(ch, canvas.width / 2, canvas.height / 2 + 8);
    ctx.restore();

    // Siapkan offscreen mask:
    // 1) tracingMaskCanvas = garis tipis (untuk mengukur bentuk terjiplak sekali jalan)
    // 2) tracingTolCanvas = zona toleransi lebar (untuk cek agar coretan tidak keluar jauh)
    if (!this.tracingMaskCanvas) {
      this.tracingMaskCanvas = document.createElement('canvas');
      this.tracingMaskCanvas.width = canvas.width;
      this.tracingMaskCanvas.height = canvas.height;
    }
    if (!this.tracingTolCanvas) {
      this.tracingTolCanvas = document.createElement('canvas');
      this.tracingTolCanvas.width = canvas.width;
      this.tracingTolCanvas.height = canvas.height;
    }
    if (!this.tracingInkCanvas) {
      this.tracingInkCanvas = document.createElement('canvas');
      this.tracingInkCanvas.width = canvas.width;
      this.tracingInkCanvas.height = canvas.height;
    }

    const mCtx = this.tracingMaskCanvas.getContext('2d');
    mCtx.clearRect(0, 0, canvas.width, canvas.height);
    mCtx.save();
    mCtx.font = '900 175px system-ui, sans-serif';
    mCtx.textAlign = 'center';
    mCtx.textBaseline = 'middle';
    mCtx.lineWidth = 10;
    mCtx.lineJoin = 'round';
    mCtx.strokeStyle = '#000000';
    mCtx.strokeText(ch, canvas.width / 2, canvas.height / 2 + 8);
    mCtx.restore();

    const tCtx = this.tracingTolCanvas.getContext('2d');
    tCtx.clearRect(0, 0, canvas.width, canvas.height);
    tCtx.save();
    tCtx.font = '900 175px system-ui, sans-serif';
    tCtx.textAlign = 'center';
    tCtx.textBaseline = 'middle';
    tCtx.lineWidth = 26;
    tCtx.lineJoin = 'round';
    tCtx.strokeStyle = '#000000';
    tCtx.strokeText(ch, canvas.width / 2, canvas.height / 2 + 8);
    tCtx.restore();

    const iCtx = this.tracingInkCanvas.getContext('2d');
    iCtx.clearRect(0, 0, canvas.width, canvas.height);

    this.tracingHasInk = false;
    this.tracingCompleted = false;
    this.renderMascot('happy', `Ayo ikuti garis ${isNum ? 'angka' : 'huruf'} ${ch}! ✍️`);
    soundEngine.speak(`Ayo ikuti garis ${isNum ? 'angka' : 'huruf'} ${ch}`);
  }

  initTracingCanvasEvents() {
    const canvas = this.dom.tracingCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * canvas.width,
        y: ((e.clientY - rect.top) / rect.height) * canvas.height
      };
    };

    const strokeSegment = (targetCtx, x1, y1, x2, y2) => {
      targetCtx.beginPath();
      targetCtx.moveTo(x1, y1);
      targetCtx.lineWidth = this.tracingBrushSize || 26;
      targetCtx.lineCap = 'round';
      targetCtx.lineJoin = 'round';
      targetCtx.strokeStyle = '#E11D48';
      targetCtx.lineTo(x2, y2);
      targetCtx.stroke();
    };

    let lastPos = null;

    canvas.addEventListener('pointerdown', (e) => {
      if (this.tracingCompleted) return;
      this.tracingDrawing = true;
      this.tracingHasInk = true;
      canvas.setPointerCapture(e.pointerId);
      const p = getPos(e);
      lastPos = p;
      strokeSegment(ctx, p.x, p.y, p.x + 0.1, p.y + 0.1);
      if (this.tracingInkCanvas) {
        strokeSegment(this.tracingInkCanvas.getContext('2d'), p.x, p.y, p.x + 0.1, p.y + 0.1);
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!this.tracingDrawing || !lastPos || this.tracingCompleted) return;
      const p = getPos(e);
      strokeSegment(ctx, lastPos.x, lastPos.y, p.x, p.y);
      if (this.tracingInkCanvas) {
        strokeSegment(this.tracingInkCanvas.getContext('2d'), lastPos.x, lastPos.y, p.x, p.y);
      }
      lastPos = p;
    });

    const stopDraw = () => {
      if (!this.tracingDrawing) return;
      this.tracingDrawing = false;
      lastPos = null;
      this.checkTracingProgress(true);
    };
    canvas.addEventListener('pointerup', stopDraw);
    canvas.addEventListener('pointercancel', stopDraw);
  }

  evaluateTracingAccuracy() {
    const canvas = this.dom.tracingCanvas;
    if (!canvas || !this.tracingMaskCanvas || !this.tracingTolCanvas || !this.tracingInkCanvas) {
      return { coverage: 0, precision: 0, inkCount: 0 };
    }
    const w = canvas.width;
    const h = canvas.height;
    const maskData = this.tracingMaskCanvas.getContext('2d').getImageData(0, 0, w, h).data;
    const tolData = this.tracingTolCanvas.getContext('2d').getImageData(0, 0, w, h).data;
    const inkData = this.tracingInkCanvas.getContext('2d').getImageData(0, 0, w, h).data;

    let guideCount = 0;
    let inkCount = 0;
    let hitGuideCount = 0;
    let hitTolCount = 0;

    // Sampling tiap 2px untuk performa instan
    for (let y = 0; y < h; y += 2) {
      for (let x = 0; x < w; x += 2) {
        const alphaIdx = (y * w + x) * 4 + 3;
        const inGuide = maskData[alphaIdx] > 40;
        const inTol = tolData[alphaIdx] > 40;
        const inInk = inkData[alphaIdx] > 40;
        if (inGuide) guideCount++;
        if (inInk) inkCount++;
        if (inGuide && inInk) hitGuideCount++;
        if (inTol && inInk) hitTolCount++;
      }
    }

    const coverage = guideCount > 0 ? hitGuideCount / guideCount : 0;
    const precision = inkCount > 0 ? hitTolCount / inkCount : 0;
    return { coverage, precision, inkCount };
  }

  checkTracingProgress(isAuto = false) {
    if (this.tracingCompleted || !this.tracingHasInk) return;
    const { coverage, precision, inkCount } = this.evaluateTracingAccuracy();
    const ch = this.getTracingChars()[this.tracingIndex % this.getTracingChars().length];

    if (this.dom.tracingTargetPill) {
      const pct = Math.min(100, Math.round((coverage / 0.68) * 100));
      this.dom.tracingTargetPill.textContent = `${ch} · ${pct}%`;
    }

    // Koreksi otomatis: harus mengikuti garis bentuk dan tidak mencoret penuh di luar batas
    if (isAuto) {
      if (coverage >= 0.68 && precision >= 0.62) {
        this.completeTracingSuccess(ch);
      } else if (inkCount > 120 && precision < 0.52) {
        this.renderMascot('motivate', `Coretan keluar garis ${ch} ya! Tekan Ulangi lalu ikuti garis putus-putus pelan-pelan! ✍️`);
        soundEngine.speak(`Ups, keluar garis! Tekan ulangi dan ikuti garis ${ch} pelan-pelan ya.`);
      }
      return;
    }

    // Saat tombol "Selesai!" diklik manual
    if (coverage >= 0.58 && precision >= 0.58) {
      this.completeTracingSuccess(ch);
    } else if (precision < 0.58) {
      this.triggerGentleEncouragement();
      this.renderMascot('motivate', `Coretan keluar garis ${ch}! Tekan Ulangi lalu ikuti garis putus-putus ya! ✍️`);
      soundEngine.speak(`Coretan keluar garis ${ch}! Tekan ulangi dan ikuti garis putus-putusnya ya.`);
    } else {
      this.triggerGentleEncouragement();
      this.renderMascot('motivate', `Bentuk ${ch} belum lengkap! Yuk teruskan sedikit lagi! ✍️`);
      soundEngine.speak(`Bentuk ${ch} belum lengkap! Yuk teruskan sedikit lagi!`);
    }
  }

  completeTracingSuccess(ch) {
    if (this.tracingCompleted) return;
    this.tracingCompleted = true;
    this.addStar();
    soundEngine.playCorrect();
    confetti.burst({ count: 90 });
    this.renderMascot('cheer', `Hebat sekali menulis ${ch}! Rapi & tepat! 🥳`);
    soundEngine.speak(`Hebat sekali! Kamu pintar menulis ${ch}!`);
    if (this.pendingClownReward) {
      this.showCelebrationModal('🎪 REWARD BINTANG TERCAPAI! 🎪', `Horeee! Kamu mengumpulkan <b>${this.stars}</b> Bintang!`);
    } else {
      this.showCelebrationModal('Tulisan Rapi! ✍️', `Kamu berhasil menjiplak <b>${ch}</b> dengan tepat!`);
    }
  }

  finishTracing() {
    if (!this.tracingHasInk) {
      this.triggerGentleEncouragement();
      this.renderMascot('motivate', 'Belum ada coretan! Yuk ikuti garis dengan jarimu! ✍️');
      return;
    }
    this.checkTracingProgress(false);
  }

  // ==========================================
  // MODE URUTKAN ANGKA (SEQUENCE)
  // ==========================================
  startSequenceMode() {
    this.switchScreen('sequence');
    this.loadSequenceRound();
  }

  loadSequenceRound() {
    const lv = this.getGameLevel('sequence');
    const maxVal = lv === 1 ? 6 : (lv === 2 ? 10 : Math.max(15, this.mathMax || 20));
    const start = Math.floor(Math.random() * Math.max(1, maxVal - 3)) + 1;
    const seq = [start, start + 1, start + 2, start + 3];
    const missIdx = Math.floor(Math.random() * 4);
    const answer = seq[missIdx];
    const optCount = lv === 1 ? 3 : 5;

    const opts = new Set([answer]);
    let guard = 0;
    while (opts.size < optCount && guard++ < 80) {
      const cand = Math.max(1, answer + Math.floor(Math.random() * 7) - 3);
      if (cand <= maxVal + 3) opts.add(cand);
    }
    while (opts.size < optCount) {
      opts.add(Math.floor(Math.random() * Math.max(optCount, maxVal + 2)) + 1);
    }
    const options = [...opts].sort((x, y) => x - y);
    const speakText = `Urutkan angkanya: ${seq.map((n, i) => (i === missIdx ? 'titik titik' : n)).join(', ')}. Angka berapa yang hilang?`;

    this.sequenceState = { seq, missIdx, answer, options, speakText };
    if (this.dom.sequenceRow) {
      this.dom.sequenceRow.innerHTML = seq.map((n, i) => (
        i === missIdx
          ? `<div class="sequence-tile missing">?</div>`
          : `<div class="sequence-tile">${n}</div>`
      )).join('');
    }
    if (this.dom.sequenceOptions) {
      this.dom.sequenceOptions.innerHTML = '';
      options.forEach(num => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-number-choice';
        if (num === answer) btn.setAttribute('data-correct', '1');
        btn.innerHTML = `<span class="choice-num">${num}</span>`;
        btn.addEventListener('click', () => this.handleSequenceChoice(num));
        this.dom.sequenceOptions.appendChild(btn);
      });
    }
    this.renderMascot('happy', 'Angka berapa yang hilang di urutan ini? 🔢');
    soundEngine.speak(speakText);
  }

  handleSequenceChoice(num) {
    if (!this.sequenceState || this.dom.celebrationOverlay.classList.contains('active')) return;
    const { answer, seq } = this.sequenceState;
    if (num === answer) {
      this.addStar();
      soundEngine.playCorrect();
      confetti.burst({ count: 90 });
      this.renderMascot('cheer', `Betul! Urutannya ${seq.join(', ')}! 🥳`);
      soundEngine.speak(`Betul! Angkanya ${answer}!`);
      if (this.pendingClownReward) {
        this.showCelebrationModal('🎪 REWARD BINTANG TERCAPAI! 🎪', `Horeee! Kamu mengumpulkan <b>${this.stars}</b> Bintang!`);
      } else {
        this.showCelebrationModal('Urutan Tepat! 🔢', `Benar! Urutannya adalah <b>${seq.join(' - ')}</b>!`);
      }
    } else {
      this.triggerGentleEncouragement();
    }
  }


  stopSyllableVoice() {
    if (this.syllableRecognition && this.isListeningSyllable) {
      try { this.syllableRecognition.abort(); } catch (e) {}
    }
    this.isListeningSyllable = false;
    if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.remove('listening');
    if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Jawab Suara';
  }

  toggleSyllableVoiceAnswer() {
    if (!this.syllableState || this.dom.celebrationOverlay.classList.contains('active')) return;
    if (this.isListeningSyllable) {
      this.stopSyllableVoice();
      return;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = 'Browser ini belum mendukung jawab suara. Gunakan Chrome/Edge atau pilih tombol kata ya!';
      this.renderMascot('motivate', msg);
      this.showMotivationBanner(msg, false);
      return;
    }

    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    const recognition = new SpeechRec();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;
    this.syllableRecognition = recognition;
    this.isListeningSyllable = true;

    if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.add('listening');
    if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Mendengarkan...';
    if (this.dom.syllableVoiceStatus) {
      this.dom.syllableVoiceStatus.textContent = '🎤 Silakan ucapkan jawabannya sekarang...';
      this.dom.syllableVoiceStatus.classList.remove('hidden');
    }

    recognition.onresult = (event) => {
      const res = event.results && event.results[0];
      if (!res || !this.syllableState) return;
      const target = this.syllableState.word.toUpperCase();
      let matched = false;
      let heardText = '';

      for (let i = 0; i < res.length; i++) {
        const raw = String(res[i].transcript || '').trim();
        if (i === 0) heardText = raw;
        const normalized = raw.toUpperCase().replace(/[^A-Z]/g, '');
        if (normalized === target || normalized.includes(target)) {
          matched = true;
          break;
        }
      }

      if (this.dom.syllableVoiceStatus) {
        this.dom.syllableVoiceStatus.textContent = `🗣️ Terdengar: "${heardText || '-'}"`;
        this.dom.syllableVoiceStatus.classList.remove('hidden');
      }

      this.stopSyllableVoice();
      if (matched) {
        this.handleSyllableChoice(target, target);
      } else {
        this.triggerGentleEncouragement();
      }
    };

    recognition.onerror = (event) => {
      this.stopSyllableVoice();
      if (this.dom.syllableVoiceStatus) {
        const errMsg = event.error === 'not-allowed'
          ? '⚠️ Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.'
          : '🎤 Suara belum terdengar jelas, coba ucapkan lagi ya!';
        this.dom.syllableVoiceStatus.textContent = errMsg;
        this.dom.syllableVoiceStatus.classList.remove('hidden');
      }
    };

    recognition.onend = () => {
      this.isListeningSyllable = false;
      if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.remove('listening');
      if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Jawab Suara';
    };

    try {
      recognition.start();
    } catch (e) {
      this.stopSyllableVoice();
    }
  }


  stopActiveVoice() {
    if (this.activeVoiceRec) {
      try { this.activeVoiceRec.abort(); } catch (e) {}
      this.activeVoiceRec = null;
    }
    if (this.activeVoiceBtn) {
      this.activeVoiceBtn.classList.remove('listening');
      const lbl = this.activeVoiceBtn.querySelector('.voice-btn-label');
      if (lbl) lbl.textContent = 'Jawab Suara';
      this.activeVoiceBtn = null;
    }
  }

  spokenMatchesNumber(transcript, targetNum) {
    const raw = String(transcript || '').toLowerCase().trim();
    const digits = raw.match(/\d+/g);
    if (digits && digits.some((d) => Number(d) === targetNum)) return true;

    const wordMap = {
      nol: 0, kosong: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5,
      enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10,
      sebelas: 11, 'dua belas': 12, 'tiga belas': 13, 'empat belas': 14,
      'lima belas': 15, 'enam belas': 16, 'tujuh belas': 17,
      'delapan belas': 18, 'sembilan belas': 19, 'dua puluh': 20
    };
    const clean = raw.replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
    for (const [word, val] of Object.entries(wordMap)) {
      if (val === targetNum && (clean === word || clean.includes(word))) return true;
    }
    return false;
  }

  spokenMatchesWord(transcript, targetWord) {
    const target = String(targetWord || '').toUpperCase().replace(/[^A-Z]/g, '');
    const clean = String(transcript || '').toUpperCase().replace(/[^A-Z]/g, '');
    return Boolean(target) && (clean === target || clean.includes(target));
  }

  spokenMatchesShape(transcript, shapeName, colorName) {
    const clean = String(transcript || '').toLowerCase();
    const s = String(shapeName || '').toLowerCase();
    const c = String(colorName || '').toLowerCase();
    return clean.includes(s) && clean.includes(c);
  }

  toggleGenericVoiceAnswer(mode, btnEl) {
    if (this.dom.celebrationOverlay.classList.contains('active')) return;
    if (this.activeVoiceBtn === btnEl && this.activeVoiceRec) {
      this.stopActiveVoice();
      return;
    }
    this.stopActiveVoice();

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = 'Browser ini belum mendukung jawab suara. Gunakan Chrome/Edge ya!';
      this.renderMascot('motivate', msg);
      this.showMotivationBanner(msg, false);
      return;
    }

    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    const recognition = new SpeechRec();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 4;

    this.activeVoiceRec = recognition;
    this.activeVoiceBtn = btnEl;
    btnEl.classList.add('listening');
    const lbl = btnEl.querySelector('.voice-btn-label');
    if (lbl) lbl.textContent = 'Mendengarkan...';
    this.showMotivationBanner('🎤 Silakan ucapkan jawabannya sekarang!', false);

    recognition.onresult = (event) => {
      const res = event.results && event.results[0];
      if (!res) return;

      let heard = '';
      let matched = false;
      const alts = [];
      for (let i = 0; i < res.length; i++) {
        const t = String(res[i].transcript || '').trim();
        if (i === 0) heard = t;
        alts.push(t);
      }

      if (mode === 'riddle' && this.riddleState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.riddleState.target.word));
      } else if (mode === 'spelling') {
        const wd = WORDS_DATABASE[this.spellingIndex];
        matched = wd && alts.some((t) => this.spokenMatchesWord(t, wd.word));
      } else if (mode === 'shapes' && this.shapesTarget) {
        matched = alts.some((t) => this.spokenMatchesShape(t, this.shapesTarget.shape.name, this.shapesTarget.color.name));
      } else if (mode === 'numadd' && this.numAddState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.numAddState.sum));
      } else if (mode === 'addition' && this.additionState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.additionState.sum));
      } else if (mode === 'subtraction' && this.subtractionState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.subtractionState.diff));
      } else if (mode === 'counting') {
        const nd = NUMBERS_DATABASE[this.countingIndex];
        matched = nd && alts.some((t) => this.spokenMatchesNumber(t, nd.number));
      } else if (mode === 'sequence' && this.sequenceState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.sequenceState.answer));
      } else if (mode === 'clock' && this.clockState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.clockState.hour));
      } else if (mode === 'days' && this.daysState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.daysState.answer));
      } else if (mode === 'position' && this.positionState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.positionState.answer));
      }

      this.stopActiveVoice();
      if (matched) {
        if (mode === 'riddle') this.handleRiddleChoice(this.riddleState.target);
        else if (mode === 'spelling') {
          const wd = WORDS_DATABASE[this.spellingIndex];
          this.spellingFilled = [...wd.letters];
          this.renderSpellingSlots();
          this.triggerSpellingSuccess();
        } else if (mode === 'shapes') {
          const correctBtn = this.dom.shapesOptions.querySelector('[data-correct="1"]');
          this.handleShapeChoice(correctBtn, this.shapesTarget, true);
        } else if (mode === 'numadd') this.handleNumAddChoice(this.numAddState.sum, this.numAddState.sum);
        else if (mode === 'addition') this.handleAdditionChoice(this.additionState.sum, this.additionState.sum);
        else if (mode === 'subtraction') this.handleSubtractionChoice(this.subtractionState.diff, this.subtractionState.diff);
        else if (mode === 'counting') {
          const n = NUMBERS_DATABASE[this.countingIndex].number;
          this.handleNumberChoice(n, n);
        } else if (mode === 'sequence') this.handleSequenceChoice(this.sequenceState.answer);
        else if (mode === 'clock') this.handleClockChoice(this.clockState.hour);
        else if (mode === 'days') this.handleDaysChoice(this.daysState.answer);
        else if (mode === 'position') this.handlePositionChoice(this.positionState.answer);
      } else {
        this.showMotivationBanner(`🗣️ Terdengar: "${heard || '-'}" — coba lagi ya!`, false);
        this.triggerGentleEncouragement();
      }
    };

    recognition.onerror = (event) => {
      this.stopActiveVoice();
      const errMsg = event.error === 'not-allowed'
        ? '⚠️ Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.'
        : '🎤 Suara belum terdengar jelas, coba ucapkan lagi ya!';
      this.showMotivationBanner(errMsg, false);
    };

    recognition.onend = () => {
      this.stopActiveVoice();
    };

    try {
      recognition.start();
    } catch (e) {
      this.stopActiveVoice();
    }
  }

  // ==========================================
  // MODE URUTAN HARI (SENIN - MINGGU)
  // ==========================================
  startDaysMode() {
    this.switchScreen('days');
    this.loadDaysRound();
  }

  loadDaysRound() {
    const allDays = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
    const startIdx = Math.floor(Math.random() * allDays.length);
    const seq = [0, 1, 2, 3].map((offset) => allDays[(startIdx + offset) % allDays.length]);
    const missIdx = Math.floor(Math.random() * 4);
    const answer = seq[missIdx];

    const dayOptCount = this.getGameLevel('days') === 1 ? 3 : (this.getGameLevel('days') === 2 ? 4 : 5);
    const opts = new Set([answer]);
    while (opts.size < dayOptCount) {
      opts.add(allDays[Math.floor(Math.random() * allDays.length)]);
    }
    const options = [...opts].sort((a, b) => allDays.indexOf(a) - allDays.indexOf(b));
    const speakText = `Urutan hari: ${seq.map((d, i) => (i === missIdx ? 'titik titik' : d)).join(', ')}. Hari apa yang hilang?`;

    this.daysState = { seq, missIdx, answer, options, speakText };
    if (this.dom.daysSequenceRow) {
      this.dom.daysSequenceRow.innerHTML = seq.map((d, i) => (
        i === missIdx
          ? `<div class="sequence-tile missing">?</div>`
          : `<div class="sequence-tile">${d}</div>`
      )).join('');
    }
    if (this.dom.daysOptions) {
      this.dom.daysOptions.innerHTML = '';
      options.forEach((day) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-day-choice';
        btn.textContent = day;
        btn.addEventListener('click', () => this.handleDaysChoice(day));
        this.dom.daysOptions.appendChild(btn);
      });
    }
    this.renderMascot('happy', 'Hari apa yang hilang di urutan ini? 📅');
    soundEngine.speak(speakText);
  }

  handleDaysChoice(selectedDay) {
    if (!this.daysState || this.dom.celebrationOverlay.classList.contains('active')) return;
    const { answer, seq } = this.daysState;
    if (selectedDay === answer) {
      this.addStar();
      soundEngine.playCorrect();
      confetti.burst({ count: 90 });
      this.renderMascot('cheer', `Betul! Harinya adalah ${answer}! 🥳`);
      soundEngine.speak(`Betul! Harinya adalah ${answer}!`);
      if (this.pendingClownReward) {
        this.showCelebrationModal('🎪 REWARD BINTANG TERCAPAI! 🎪', `Horeee! Kamu mengumpulkan <b>${this.stars}</b> Bintang!`);
      } else {
        this.showCelebrationModal('Urutan Hari Tepat! 📅', `Benar! Urutannya adalah <b>${seq.join(' → ')}</b>!`);
      }
    } else {
      this.triggerGentleEncouragement();
    }
  }

  // ==========================================
  // MODE ARAH & POSISI (ATAS, BAWAH, KIRI, KANAN)
  // ==========================================
  startPositionMode() {
    this.switchScreen('position');
    this.loadPositionRound();
  }

  loadPositionRound() {
    const positions = [
      { id: 'Atas', emoji: '⬆️', row: 0, col: 1 },
      { id: 'Bawah', emoji: '⬇️', row: 2, col: 1 },
      { id: 'Kiri', emoji: '⬅️', row: 1, col: 0 },
      { id: 'Kanan', emoji: '➡️', row: 1, col: 2 }
    ];
    const target = positions[Math.floor(Math.random() * positions.length)];
    const allChoices = [
      { id: 'Atas', label: '⬆️ Atas' },
      { id: 'Bawah', label: '⬇️ Bawah' },
      { id: 'Kiri', label: '⬅️ Kiri' },
      { id: 'Kanan', label: '➡️ Kanan' },
      { id: 'Tengah', label: '🎯 Tengah' }
    ];

    this.positionState = { answer: target.id };

    if (this.dom.positionStage) {
      let cellsHtml = '';
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          if (r === 1 && c === 1) {
            cellsHtml += `<div class="pos-cell anchor" title="Kotak">📦</div>`;
          } else if (r === target.row && c === target.col) {
            cellsHtml += `<div class="pos-cell ciko-here" title="Ciko">🐱</div>`;
          } else {
            cellsHtml += `<div class="pos-cell"></div>`;
          }
        }
      }
      this.dom.positionStage.innerHTML = cellsHtml;
    }

    if (this.dom.positionOptions) {
      this.dom.positionOptions.innerHTML = '';
      allChoices.forEach((choice) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-pos-choice';
        btn.textContent = choice.label;
        btn.addEventListener('click', () => this.handlePositionChoice(choice.id));
        this.dom.positionOptions.appendChild(btn);
      });
    }

    this.renderMascot('happy', 'Di mana posisi Ciko terhadap kotak? 🧭');
    soundEngine.speak('Di mana posisi Ciko terhadap kotak?');
  }

  handlePositionChoice(selectedPos) {
    if (!this.positionState || this.dom.celebrationOverlay.classList.contains('active')) return;
    const { answer } = this.positionState;
    if (selectedPos === answer) {
      this.addStar();
      soundEngine.playCorrect();
      confetti.burst({ count: 90 });
      this.renderMascot('cheer', `Benar! Ciko ada di ${answer} kotak! 🥳`);
      soundEngine.speak(`Pintar! Ciko ada di sebelah ${answer.toLowerCase()} kotak!`);
      if (this.pendingClownReward) {
        this.showCelebrationModal('🎪 REWARD BINTANG TERCAPAI! 🎪', `Horeee! Kamu mengumpulkan <b>${this.stars}</b> Bintang!`);
      } else {
        this.showCelebrationModal('Arah Tepat! 🧭', `Hebat! Ciko berada di posisi <b>${answer}</b> kotak!`);
      }
    } else {
      this.triggerGentleEncouragement();
    }
  }

  // ==========================================
  // MODE MENGENAL JAM SEDERHANA
  // ==========================================
  startClockMode() {
    this.switchScreen('clock');
    this.loadClockRound();
  }

  loadClockRound() {
    const lv = this.getGameLevel('clock');
    const hour = Math.floor(Math.random() * 12) + 1; // 1..12
    const optCount = lv === 1 ? 3 : (lv === 2 ? 4 : 5);
    const opts = new Set([hour]);
    while (opts.size < optCount) {
      opts.add(Math.floor(Math.random() * 12) + 1);
    }
    const options = [...opts].sort((x, y) => x - y);
    this.clockState = { hour, options };

    if (this.dom.clockFaceWrap) {
      const hourAngle = (hour % 12) * 30;
      let numsSvg = '';
      for (let h = 1; h <= 12; h++) {
        const rad = ((h * 30) - 90) * (Math.PI / 180);
        const nx = 100 + Math.cos(rad) * 72;
        const ny = 100 + Math.sin(rad) * 72 + 5;
        numsSvg += `<text x="${nx.toFixed(1)}" y="${ny.toFixed(1)}" text-anchor="middle" font-size="14" font-weight="800" fill="#1E293B">${h}</text>`;
      }
      this.dom.clockFaceWrap.innerHTML = `
        <svg viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="92" fill="#FFFFFF" stroke="#FACC15" stroke-width="10"/>
          <circle cx="100" cy="100" r="85" fill="#FEFCE8" stroke="#FEF08A" stroke-width="2"/>
          ${numsSvg}
          <!-- Jarum Menit (ke 12) -->
          <line x1="100" y1="100" x2="100" y2="34" stroke="#38BDF8" stroke-width="5" stroke-linecap="round"/>
          <!-- Jarum Jam -->
          <g transform="rotate(${hourAngle} 100 100)">
            <line x1="100" y1="100" x2="100" y2="52" stroke="#EF4444" stroke-width="8" stroke-linecap="round"/>
          </g>
          <circle cx="100" cy="100" r="7" fill="#1E293B"/>
        </svg>
      `;
    }

    if (this.dom.clockOptions) {
      this.dom.clockOptions.innerHTML = '';
      options.forEach(h => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-clock-choice';
        if (h === hour) btn.setAttribute('data-correct', '1');
        btn.textContent = `Pukul ${h}`;
        btn.addEventListener('click', () => this.handleClockChoice(h));
        this.dom.clockOptions.appendChild(btn);
      });
    }

    this.renderMascot('happy', 'Lihat jarum pendek berwarna merah menunjuk angka berapa? 🕒');
    soundEngine.speak('Sekarang pukul berapa ya? Lihat jarum pendeknya!');
  }

  handleClockChoice(selectedHour) {
    if (!this.clockState || this.dom.celebrationOverlay.classList.contains('active')) return;
    const { hour } = this.clockState;
    if (selectedHour === hour) {
      this.addStar();
      soundEngine.playCorrect();
      confetti.burst({ count: 90 });
      this.renderMascot('cheer', `Hebat! Sekarang pukul ${hour}! 🥳`);
      soundEngine.speak(`Pintar! Sekarang pukul ${hour}!`);
      if (this.pendingClownReward) {
        this.showCelebrationModal('🎪 REWARD BINTANG TERCAPAI! 🎪', `Horeee! Kamu mengumpulkan <b>${this.stars}</b> Bintang!`);
      } else {
        this.showCelebrationModal('Tepat Waktu! 🕒', `Benar! Jarum jam menunjukkan <b>Pukul ${hour}</b>!`);
      }
    } else {
      this.triggerGentleEncouragement();
    }
  }


  stopSyllableVoice() {
    if (this.syllableRecognition && this.isListeningSyllable) {
      try { this.syllableRecognition.abort(); } catch (e) {}
    }
    this.isListeningSyllable = false;
    if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.remove('listening');
    if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Jawab Suara';
  }

  toggleSyllableVoiceAnswer() {
    if (!this.syllableState || this.dom.celebrationOverlay.classList.contains('active')) return;
    if (this.isListeningSyllable) {
      this.stopSyllableVoice();
      return;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = 'Browser ini belum mendukung jawab suara. Gunakan Chrome/Edge atau pilih tombol kata ya!';
      this.renderMascot('motivate', msg);
      this.showMotivationBanner(msg, false);
      return;
    }

    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    const recognition = new SpeechRec();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;
    this.syllableRecognition = recognition;
    this.isListeningSyllable = true;

    if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.add('listening');
    if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Mendengarkan...';
    if (this.dom.syllableVoiceStatus) {
      this.dom.syllableVoiceStatus.textContent = '🎤 Silakan ucapkan jawabannya sekarang...';
      this.dom.syllableVoiceStatus.classList.remove('hidden');
    }

    recognition.onresult = (event) => {
      const res = event.results && event.results[0];
      if (!res || !this.syllableState) return;
      const target = this.syllableState.word.toUpperCase();
      let matched = false;
      let heardText = '';

      for (let i = 0; i < res.length; i++) {
        const raw = String(res[i].transcript || '').trim();
        if (i === 0) heardText = raw;
        const normalized = raw.toUpperCase().replace(/[^A-Z]/g, '');
        if (normalized === target || normalized.includes(target)) {
          matched = true;
          break;
        }
      }

      if (this.dom.syllableVoiceStatus) {
        this.dom.syllableVoiceStatus.textContent = `🗣️ Terdengar: "${heardText || '-'}"`;
        this.dom.syllableVoiceStatus.classList.remove('hidden');
      }

      this.stopSyllableVoice();
      if (matched) {
        this.handleSyllableChoice(target, target);
      } else {
        this.triggerGentleEncouragement();
      }
    };

    recognition.onerror = (event) => {
      this.stopSyllableVoice();
      if (this.dom.syllableVoiceStatus) {
        const errMsg = event.error === 'not-allowed'
          ? '⚠️ Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.'
          : '🎤 Suara belum terdengar jelas, coba ucapkan lagi ya!';
        this.dom.syllableVoiceStatus.textContent = errMsg;
        this.dom.syllableVoiceStatus.classList.remove('hidden');
      }
    };

    recognition.onend = () => {
      this.isListeningSyllable = false;
      if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.remove('listening');
      if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Jawab Suara';
    };

    try {
      recognition.start();
    } catch (e) {
      this.stopSyllableVoice();
    }
  }


  stopActiveVoice() {
    if (this.activeVoiceRec) {
      try { this.activeVoiceRec.abort(); } catch (e) {}
      this.activeVoiceRec = null;
    }
    if (this.activeVoiceBtn) {
      this.activeVoiceBtn.classList.remove('listening');
      const lbl = this.activeVoiceBtn.querySelector('.voice-btn-label');
      if (lbl) lbl.textContent = 'Jawab Suara';
      this.activeVoiceBtn = null;
    }
  }

  spokenMatchesNumber(transcript, targetNum) {
    const raw = String(transcript || '').toLowerCase().trim();
    const digits = raw.match(/\d+/g);
    if (digits && digits.some((d) => Number(d) === targetNum)) return true;

    const wordMap = {
      nol: 0, kosong: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5,
      enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10,
      sebelas: 11, 'dua belas': 12, 'tiga belas': 13, 'empat belas': 14,
      'lima belas': 15, 'enam belas': 16, 'tujuh belas': 17,
      'delapan belas': 18, 'sembilan belas': 19, 'dua puluh': 20
    };
    const clean = raw.replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
    for (const [word, val] of Object.entries(wordMap)) {
      if (val === targetNum && (clean === word || clean.includes(word))) return true;
    }
    return false;
  }

  spokenMatchesWord(transcript, targetWord) {
    const target = String(targetWord || '').toUpperCase().replace(/[^A-Z]/g, '');
    const clean = String(transcript || '').toUpperCase().replace(/[^A-Z]/g, '');
    return Boolean(target) && (clean === target || clean.includes(target));
  }

  spokenMatchesShape(transcript, shapeName, colorName) {
    const clean = String(transcript || '').toLowerCase();
    const s = String(shapeName || '').toLowerCase();
    const c = String(colorName || '').toLowerCase();
    return clean.includes(s) && clean.includes(c);
  }

  toggleGenericVoiceAnswer(mode, btnEl) {
    if (this.dom.celebrationOverlay.classList.contains('active')) return;
    if (this.activeVoiceBtn === btnEl && this.activeVoiceRec) {
      this.stopActiveVoice();
      return;
    }
    this.stopActiveVoice();

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = 'Browser ini belum mendukung jawab suara. Gunakan Chrome/Edge ya!';
      this.renderMascot('motivate', msg);
      this.showMotivationBanner(msg, false);
      return;
    }

    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    const recognition = new SpeechRec();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 4;

    this.activeVoiceRec = recognition;
    this.activeVoiceBtn = btnEl;
    btnEl.classList.add('listening');
    const lbl = btnEl.querySelector('.voice-btn-label');
    if (lbl) lbl.textContent = 'Mendengarkan...';
    this.showMotivationBanner('🎤 Silakan ucapkan jawabannya sekarang!', false);

    recognition.onresult = (event) => {
      const res = event.results && event.results[0];
      if (!res) return;

      let heard = '';
      let matched = false;
      const alts = [];
      for (let i = 0; i < res.length; i++) {
        const t = String(res[i].transcript || '').trim();
        if (i === 0) heard = t;
        alts.push(t);
      }

      if (mode === 'riddle' && this.riddleState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.riddleState.target.word));
      } else if (mode === 'spelling') {
        const wd = WORDS_DATABASE[this.spellingIndex];
        matched = wd && alts.some((t) => this.spokenMatchesWord(t, wd.word));
      } else if (mode === 'shapes' && this.shapesTarget) {
        matched = alts.some((t) => this.spokenMatchesShape(t, this.shapesTarget.shape.name, this.shapesTarget.color.name));
      } else if (mode === 'numadd' && this.numAddState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.numAddState.sum));
      } else if (mode === 'addition' && this.additionState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.additionState.sum));
      } else if (mode === 'subtraction' && this.subtractionState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.subtractionState.diff));
      } else if (mode === 'counting') {
        const nd = NUMBERS_DATABASE[this.countingIndex];
        matched = nd && alts.some((t) => this.spokenMatchesNumber(t, nd.number));
      } else if (mode === 'sequence' && this.sequenceState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.sequenceState.answer));
      } else if (mode === 'clock' && this.clockState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.clockState.hour));
      } else if (mode === 'days' && this.daysState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.daysState.answer));
      } else if (mode === 'position' && this.positionState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.positionState.answer));
      }

      this.stopActiveVoice();
      if (matched) {
        if (mode === 'riddle') this.handleRiddleChoice(this.riddleState.target);
        else if (mode === 'spelling') {
          const wd = WORDS_DATABASE[this.spellingIndex];
          this.spellingFilled = [...wd.letters];
          this.renderSpellingSlots();
          this.triggerSpellingSuccess();
        } else if (mode === 'shapes') {
          const correctBtn = this.dom.shapesOptions.querySelector('[data-correct="1"]');
          this.handleShapeChoice(correctBtn, this.shapesTarget, true);
        } else if (mode === 'numadd') this.handleNumAddChoice(this.numAddState.sum, this.numAddState.sum);
        else if (mode === 'addition') this.handleAdditionChoice(this.additionState.sum, this.additionState.sum);
        else if (mode === 'subtraction') this.handleSubtractionChoice(this.subtractionState.diff, this.subtractionState.diff);
        else if (mode === 'counting') {
          const n = NUMBERS_DATABASE[this.countingIndex].number;
          this.handleNumberChoice(n, n);
        } else if (mode === 'sequence') this.handleSequenceChoice(this.sequenceState.answer);
        else if (mode === 'clock') this.handleClockChoice(this.clockState.hour);
        else if (mode === 'days') this.handleDaysChoice(this.daysState.answer);
        else if (mode === 'position') this.handlePositionChoice(this.positionState.answer);
      } else {
        this.showMotivationBanner(`🗣️ Terdengar: "${heard || '-'}" — coba lagi ya!`, false);
        this.triggerGentleEncouragement();
      }
    };

    recognition.onerror = (event) => {
      this.stopActiveVoice();
      const errMsg = event.error === 'not-allowed'
        ? '⚠️ Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.'
        : '🎤 Suara belum terdengar jelas, coba ucapkan lagi ya!';
      this.showMotivationBanner(errMsg, false);
    };

    recognition.onend = () => {
      this.stopActiveVoice();
    };

    try {
      recognition.start();
    } catch (e) {
      this.stopActiveVoice();
    }
  }

  // ==========================================
  // SPELLING MODE LOGIC
  // ==========================================
  startSpellingMode() {
    this.switchScreen('spelling');
    this.loadSpellingQuestion();
  }

  loadSpellingQuestion() {
    const wordData = WORDS_DATABASE[this.spellingIndex];
    this.spellingFilled = new Array(wordData.letters.length).fill(null);

    this.dom.spellingIllustration.innerHTML = wordData.svg + 
      `<div class="speaker-hint-btn" title="Dengarkan Suara">🔊</div>`;
    this.dom.spellingCategory.textContent = `Kategori: ${wordData.category}`;

    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const targetLetters = [...wordData.letters];
    const extraCount = 2;
    for (let i = 0; i < extraCount; i++) {
      let randChar;
      do {
        randChar = alphabet[Math.floor(Math.random() * alphabet.length)];
      } while (targetLetters.includes(randChar));
      targetLetters.push(randChar);
    }

    this.availableLetters = targetLetters
      .map((letter, id) => ({ letter, id, used: false }))
      .sort(() => Math.random() - 0.5);

    this.renderSpellingSlots();
    this.renderSpellingBank();

    this.renderMascot('happy', `Ayo susun huruf untuk kata: ${wordData.word}! 🎨`);
    soundEngine.speak(wordData.word);
  }

  resetCurrentSpellingWord() {
    this.spellingFilled = new Array(WORDS_DATABASE[this.spellingIndex].letters.length).fill(null);
    this.availableLetters.forEach(l => l.used = false);
    this.renderSpellingSlots();
    this.renderSpellingBank();
  }

  renderSpellingSlots() {
    const wordData = WORDS_DATABASE[this.spellingIndex];
    this.dom.spellingSlotsContainer.innerHTML = '';

    wordData.letters.forEach((targetChar, index) => {
      const slot = document.createElement('div');
      slot.className = 'letter-slot';
      const filledLetterObj = this.spellingFilled[index];

      if (filledLetterObj) {
        slot.textContent = filledLetterObj.letter;
        slot.classList.add('filled');
        slot.addEventListener('click', () => {
          this.removeLetterFromSlot(index);
        });
      } else {
        slot.textContent = '';
      }

      this.dom.spellingSlotsContainer.appendChild(slot);
    });
  }

  renderSpellingBank() {
    this.dom.spellingBankContainer.innerHTML = '';

    this.availableLetters.forEach((item) => {
      const bubble = document.createElement('button');
      bubble.className = `letter-bubble ${item.used ? 'used' : ''}`;
      bubble.textContent = item.letter;
      bubble.dataset.id = item.id;

      bubble.addEventListener('click', () => {
        if (!item.used) {
          this.handleLetterChoice(item);
        }
      });

      this.dom.spellingBankContainer.appendChild(bubble);
    });
  }

  handleLetterChoice(letterObj) {
    if (this.dom.celebrationOverlay.classList.contains('active')) return;
    const wordData = WORDS_DATABASE[this.spellingIndex];
    const nextSlotIndex = this.spellingFilled.findIndex(val => val === null);
    if (nextSlotIndex === -1) return;

    const targetExpectedLetter = wordData.letters[nextSlotIndex];

    if (letterObj.letter === targetExpectedLetter) {
      soundEngine.playPop();
      soundEngine.speak(letterObj.letter);

      this.spellingFilled[nextSlotIndex] = letterObj;
      letterObj.used = true;

      this.renderSpellingSlots();
      this.renderSpellingBank();

      const isComplete = this.spellingFilled.every(item => item !== null);
      if (isComplete) {
        this.triggerSpellingSuccess();
      }
    } else {
      this.triggerGentleEncouragement();
    }
  }


  stopSyllableVoice() {
    if (this.syllableRecognition && this.isListeningSyllable) {
      try { this.syllableRecognition.abort(); } catch (e) {}
    }
    this.isListeningSyllable = false;
    if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.remove('listening');
    if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Jawab Suara';
  }

  toggleSyllableVoiceAnswer() {
    if (!this.syllableState || this.dom.celebrationOverlay.classList.contains('active')) return;
    if (this.isListeningSyllable) {
      this.stopSyllableVoice();
      return;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = 'Browser ini belum mendukung jawab suara. Gunakan Chrome/Edge atau pilih tombol kata ya!';
      this.renderMascot('motivate', msg);
      this.showMotivationBanner(msg, false);
      return;
    }

    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    const recognition = new SpeechRec();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;
    this.syllableRecognition = recognition;
    this.isListeningSyllable = true;

    if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.add('listening');
    if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Mendengarkan...';
    if (this.dom.syllableVoiceStatus) {
      this.dom.syllableVoiceStatus.textContent = '🎤 Silakan ucapkan jawabannya sekarang...';
      this.dom.syllableVoiceStatus.classList.remove('hidden');
    }

    recognition.onresult = (event) => {
      const res = event.results && event.results[0];
      if (!res || !this.syllableState) return;
      const target = this.syllableState.word.toUpperCase();
      let matched = false;
      let heardText = '';

      for (let i = 0; i < res.length; i++) {
        const raw = String(res[i].transcript || '').trim();
        if (i === 0) heardText = raw;
        const normalized = raw.toUpperCase().replace(/[^A-Z]/g, '');
        if (normalized === target || normalized.includes(target)) {
          matched = true;
          break;
        }
      }

      if (this.dom.syllableVoiceStatus) {
        this.dom.syllableVoiceStatus.textContent = `🗣️ Terdengar: "${heardText || '-'}"`;
        this.dom.syllableVoiceStatus.classList.remove('hidden');
      }

      this.stopSyllableVoice();
      if (matched) {
        this.handleSyllableChoice(target, target);
      } else {
        this.triggerGentleEncouragement();
      }
    };

    recognition.onerror = (event) => {
      this.stopSyllableVoice();
      if (this.dom.syllableVoiceStatus) {
        const errMsg = event.error === 'not-allowed'
          ? '⚠️ Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.'
          : '🎤 Suara belum terdengar jelas, coba ucapkan lagi ya!';
        this.dom.syllableVoiceStatus.textContent = errMsg;
        this.dom.syllableVoiceStatus.classList.remove('hidden');
      }
    };

    recognition.onend = () => {
      this.isListeningSyllable = false;
      if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.remove('listening');
      if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Jawab Suara';
    };

    try {
      recognition.start();
    } catch (e) {
      this.stopSyllableVoice();
    }
  }


  stopActiveVoice() {
    if (this.activeVoiceRec) {
      try { this.activeVoiceRec.abort(); } catch (e) {}
      this.activeVoiceRec = null;
    }
    if (this.activeVoiceBtn) {
      this.activeVoiceBtn.classList.remove('listening');
      const lbl = this.activeVoiceBtn.querySelector('.voice-btn-label');
      if (lbl) lbl.textContent = 'Jawab Suara';
      this.activeVoiceBtn = null;
    }
  }

  spokenMatchesNumber(transcript, targetNum) {
    const raw = String(transcript || '').toLowerCase().trim();
    const digits = raw.match(/\d+/g);
    if (digits && digits.some((d) => Number(d) === targetNum)) return true;

    const wordMap = {
      nol: 0, kosong: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5,
      enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10,
      sebelas: 11, 'dua belas': 12, 'tiga belas': 13, 'empat belas': 14,
      'lima belas': 15, 'enam belas': 16, 'tujuh belas': 17,
      'delapan belas': 18, 'sembilan belas': 19, 'dua puluh': 20
    };
    const clean = raw.replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
    for (const [word, val] of Object.entries(wordMap)) {
      if (val === targetNum && (clean === word || clean.includes(word))) return true;
    }
    return false;
  }

  spokenMatchesWord(transcript, targetWord) {
    const target = String(targetWord || '').toUpperCase().replace(/[^A-Z]/g, '');
    const clean = String(transcript || '').toUpperCase().replace(/[^A-Z]/g, '');
    return Boolean(target) && (clean === target || clean.includes(target));
  }

  spokenMatchesShape(transcript, shapeName, colorName) {
    const clean = String(transcript || '').toLowerCase();
    const s = String(shapeName || '').toLowerCase();
    const c = String(colorName || '').toLowerCase();
    return clean.includes(s) && clean.includes(c);
  }

  toggleGenericVoiceAnswer(mode, btnEl) {
    if (this.dom.celebrationOverlay.classList.contains('active')) return;
    if (this.activeVoiceBtn === btnEl && this.activeVoiceRec) {
      this.stopActiveVoice();
      return;
    }
    this.stopActiveVoice();

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = 'Browser ini belum mendukung jawab suara. Gunakan Chrome/Edge ya!';
      this.renderMascot('motivate', msg);
      this.showMotivationBanner(msg, false);
      return;
    }

    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    const recognition = new SpeechRec();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 4;

    this.activeVoiceRec = recognition;
    this.activeVoiceBtn = btnEl;
    btnEl.classList.add('listening');
    const lbl = btnEl.querySelector('.voice-btn-label');
    if (lbl) lbl.textContent = 'Mendengarkan...';
    this.showMotivationBanner('🎤 Silakan ucapkan jawabannya sekarang!', false);

    recognition.onresult = (event) => {
      const res = event.results && event.results[0];
      if (!res) return;

      let heard = '';
      let matched = false;
      const alts = [];
      for (let i = 0; i < res.length; i++) {
        const t = String(res[i].transcript || '').trim();
        if (i === 0) heard = t;
        alts.push(t);
      }

      if (mode === 'riddle' && this.riddleState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.riddleState.target.word));
      } else if (mode === 'spelling') {
        const wd = WORDS_DATABASE[this.spellingIndex];
        matched = wd && alts.some((t) => this.spokenMatchesWord(t, wd.word));
      } else if (mode === 'shapes' && this.shapesTarget) {
        matched = alts.some((t) => this.spokenMatchesShape(t, this.shapesTarget.shape.name, this.shapesTarget.color.name));
      } else if (mode === 'numadd' && this.numAddState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.numAddState.sum));
      } else if (mode === 'addition' && this.additionState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.additionState.sum));
      } else if (mode === 'subtraction' && this.subtractionState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.subtractionState.diff));
      } else if (mode === 'counting') {
        const nd = NUMBERS_DATABASE[this.countingIndex];
        matched = nd && alts.some((t) => this.spokenMatchesNumber(t, nd.number));
      } else if (mode === 'sequence' && this.sequenceState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.sequenceState.answer));
      } else if (mode === 'clock' && this.clockState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.clockState.hour));
      } else if (mode === 'days' && this.daysState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.daysState.answer));
      } else if (mode === 'position' && this.positionState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.positionState.answer));
      }

      this.stopActiveVoice();
      if (matched) {
        if (mode === 'riddle') this.handleRiddleChoice(this.riddleState.target);
        else if (mode === 'spelling') {
          const wd = WORDS_DATABASE[this.spellingIndex];
          this.spellingFilled = [...wd.letters];
          this.renderSpellingSlots();
          this.triggerSpellingSuccess();
        } else if (mode === 'shapes') {
          const correctBtn = this.dom.shapesOptions.querySelector('[data-correct="1"]');
          this.handleShapeChoice(correctBtn, this.shapesTarget, true);
        } else if (mode === 'numadd') this.handleNumAddChoice(this.numAddState.sum, this.numAddState.sum);
        else if (mode === 'addition') this.handleAdditionChoice(this.additionState.sum, this.additionState.sum);
        else if (mode === 'subtraction') this.handleSubtractionChoice(this.subtractionState.diff, this.subtractionState.diff);
        else if (mode === 'counting') {
          const n = NUMBERS_DATABASE[this.countingIndex].number;
          this.handleNumberChoice(n, n);
        } else if (mode === 'sequence') this.handleSequenceChoice(this.sequenceState.answer);
        else if (mode === 'clock') this.handleClockChoice(this.clockState.hour);
        else if (mode === 'days') this.handleDaysChoice(this.daysState.answer);
        else if (mode === 'position') this.handlePositionChoice(this.positionState.answer);
      } else {
        this.showMotivationBanner(`🗣️ Terdengar: "${heard || '-'}" — coba lagi ya!`, false);
        this.triggerGentleEncouragement();
      }
    };

    recognition.onerror = (event) => {
      this.stopActiveVoice();
      const errMsg = event.error === 'not-allowed'
        ? '⚠️ Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.'
        : '🎤 Suara belum terdengar jelas, coba ucapkan lagi ya!';
      this.showMotivationBanner(errMsg, false);
    };

    recognition.onend = () => {
      this.stopActiveVoice();
    };

    try {
      recognition.start();
    } catch (e) {
      this.stopActiveVoice();
    }
  }

  removeLetterFromSlot(slotIndex) {
    const removedLetterObj = this.spellingFilled[slotIndex];
    if (!removedLetterObj) return;

    soundEngine.playClick();
    removedLetterObj.used = false;
    this.spellingFilled[slotIndex] = null;

    this.renderSpellingSlots();
    this.renderSpellingBank();
  }

  triggerSpellingSuccess() {
    const wordData = WORDS_DATABASE[this.spellingIndex];
    
    // Flash slots green
    const slots = this.dom.spellingSlotsContainer.querySelectorAll('.letter-slot');
    slots.forEach(s => s.classList.add('success-flash'));

    this.addStar();
    soundEngine.playCorrect();
    confetti.doubleCannon();

    this.renderMascot('cheer', `Horeee! ${wordData.word}! Kamu hebat! 🎉`);

    // Voice in background (asynchronous, non-blocking!)
    soundEngine.speak(`Horeee! ${wordData.word}! Pintar sekali!`);

    // Show celebration modal: Wait for user to decide to continue or go home
    if (this.pendingClownReward) {
      this.showCelebrationModal(
        '🎪 REWARD BINTANG TERCAPAI! 🎪',
        `Horeee! Kamu berhasil mengumpulkan <b>${this.stars}</b> Bintang! Tekan Lanjut untuk menonton Badut Berjoget Ceria! 🎉`
      );
    } else {
      this.showCelebrationModal(
        'Horeee! Luar Biasa! 🎉',
        `Kamu berhasil mengeja kata <b>${wordData.word}</b> dengan tepat!`
      );
    }
  }

  // ==========================================
  // COUNTING MODE LOGIC
  // ==========================================
  startCountingMode() {
    this.switchScreen('counting');
    this.loadCountingQuestion();
  }

  loadCountingQuestion() {
    const numberData = NUMBERS_DATABASE[this.countingIndex];
    this.tappedItemIndices.clear();

    this.dom.countingPrompt.textContent = numberData.voicePrompt;
    this.updateCountingBadge(0, numberData.number);

    this.dom.countingPlayground.innerHTML = '';
    for (let i = 0; i < numberData.number; i++) {
      const itemEl = document.createElement('div');
      itemEl.className = 'counting-item';
      itemEl.innerHTML = numberData.svg;

      itemEl.addEventListener('click', () => {
        this.handleItemTap(itemEl, i + 1);
      });

      this.dom.countingPlayground.appendChild(itemEl);
    }

    this.dom.countingOptions.innerHTML = '';
    const countLv = this.getGameLevel('counting');
    const countTargetLen = countLv === 1 ? 3 : (countLv === 2 ? 4 : 5);
    const countOptsSet = new Set(countLv === 1 ? (numberData.options || [numberData.number]).slice(0, 3) : (numberData.options || [numberData.number]));
    let cGuard = 0;
    while (countOptsSet.size < countTargetLen && cGuard++ < 60) {
      countOptsSet.add(Math.floor(Math.random() * 10) + 1);
    }
    const countOptions = [...countOptsSet].sort((x, y) => x - y);
    countOptions.forEach(num => {
      const btn = document.createElement('button');
      btn.className = 'btn-number-choice';
      const dots = '●'.repeat(num);

      btn.innerHTML = `
        <span class="choice-num">${num}</span>
        <span class="choice-dots">${dots}</span>
      `;

      btn.addEventListener('click', () => {
        this.handleNumberChoice(num, numberData.number);
      });

      this.dom.countingOptions.appendChild(btn);
    });

    this.renderMascot('happy', `Sentuh gambarnya untuk berhitung ya! 🔢✨`);
    soundEngine.speak(numberData.voicePrompt);
  }

  handleItemTap(itemEl, index) {
    if (!this.tappedItemIndices.has(index)) {
      this.tappedItemIndices.add(index);
      itemEl.classList.add('tapped');

      const tag = document.createElement('span');
      tag.className = 'counting-tag';
      tag.textContent = this.tappedItemIndices.size;
      itemEl.appendChild(tag);

      soundEngine.playCountNote(this.tappedItemIndices.size);
      const indonesianNumbers = ['Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh'];
      const spokenNum = indonesianNumbers[this.tappedItemIndices.size - 1] || `${this.tappedItemIndices.size}`;
      soundEngine.speak(spokenNum);

      const targetCount = NUMBERS_DATABASE[this.countingIndex].number;
      this.updateCountingBadge(this.tappedItemIndices.size, targetCount);
    } else {
      soundEngine.playPop();
    }
  }

  updateCountingBadge(current, total) {
    this.dom.countingCounterBadge.innerHTML = `👆 Disentuh: <b>${current}</b> dari <b>${total}</b>`;
  }

  handleNumberChoice(selectedNumber, correctNumber) {
    if (this.dom.celebrationOverlay.classList.contains('active')) return;
    if (selectedNumber === correctNumber) {
      this.addStar();
      soundEngine.playCorrect();
      confetti.burst({ count: 90 });

      this.renderMascot('cheer', `Hebat sekali! Benar, ada ${correctNumber}! 🥳`);
      soundEngine.speak(`Pintar! Ada ${correctNumber}!`);

      if (this.pendingClownReward) {
        this.showCelebrationModal(
          '🎪 REWARD BINTANG TERCAPAI! 🎪',
          `Horeee! Kamu berhasil mengumpulkan <b>${this.stars}</b> Bintang! Tekan Lanjut untuk menonton Badut Berjoget Ceria! 🎉`
        );
      } else {
        this.showCelebrationModal(
          'Pintar Sekali! ⭐',
          `Jawabanmu benar! Ada <b>${correctNumber}</b> benda yang lucu!`
        );
      }
    } else {
      this.triggerGentleEncouragement();
    }
  }


  stopSyllableVoice() {
    if (this.syllableRecognition && this.isListeningSyllable) {
      try { this.syllableRecognition.abort(); } catch (e) {}
    }
    this.isListeningSyllable = false;
    if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.remove('listening');
    if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Jawab Suara';
  }

  toggleSyllableVoiceAnswer() {
    if (!this.syllableState || this.dom.celebrationOverlay.classList.contains('active')) return;
    if (this.isListeningSyllable) {
      this.stopSyllableVoice();
      return;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = 'Browser ini belum mendukung jawab suara. Gunakan Chrome/Edge atau pilih tombol kata ya!';
      this.renderMascot('motivate', msg);
      this.showMotivationBanner(msg, false);
      return;
    }

    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    const recognition = new SpeechRec();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;
    this.syllableRecognition = recognition;
    this.isListeningSyllable = true;

    if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.add('listening');
    if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Mendengarkan...';
    if (this.dom.syllableVoiceStatus) {
      this.dom.syllableVoiceStatus.textContent = '🎤 Silakan ucapkan jawabannya sekarang...';
      this.dom.syllableVoiceStatus.classList.remove('hidden');
    }

    recognition.onresult = (event) => {
      const res = event.results && event.results[0];
      if (!res || !this.syllableState) return;
      const target = this.syllableState.word.toUpperCase();
      let matched = false;
      let heardText = '';

      for (let i = 0; i < res.length; i++) {
        const raw = String(res[i].transcript || '').trim();
        if (i === 0) heardText = raw;
        const normalized = raw.toUpperCase().replace(/[^A-Z]/g, '');
        if (normalized === target || normalized.includes(target)) {
          matched = true;
          break;
        }
      }

      if (this.dom.syllableVoiceStatus) {
        this.dom.syllableVoiceStatus.textContent = `🗣️ Terdengar: "${heardText || '-'}"`;
        this.dom.syllableVoiceStatus.classList.remove('hidden');
      }

      this.stopSyllableVoice();
      if (matched) {
        this.handleSyllableChoice(target, target);
      } else {
        this.triggerGentleEncouragement();
      }
    };

    recognition.onerror = (event) => {
      this.stopSyllableVoice();
      if (this.dom.syllableVoiceStatus) {
        const errMsg = event.error === 'not-allowed'
          ? '⚠️ Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.'
          : '🎤 Suara belum terdengar jelas, coba ucapkan lagi ya!';
        this.dom.syllableVoiceStatus.textContent = errMsg;
        this.dom.syllableVoiceStatus.classList.remove('hidden');
      }
    };

    recognition.onend = () => {
      this.isListeningSyllable = false;
      if (this.dom.btnVoiceSyllable) this.dom.btnVoiceSyllable.classList.remove('listening');
      if (this.dom.btnVoiceSyllableLabel) this.dom.btnVoiceSyllableLabel.textContent = 'Jawab Suara';
    };

    try {
      recognition.start();
    } catch (e) {
      this.stopSyllableVoice();
    }
  }


  stopActiveVoice() {
    if (this.activeVoiceRec) {
      try { this.activeVoiceRec.abort(); } catch (e) {}
      this.activeVoiceRec = null;
    }
    if (this.activeVoiceBtn) {
      this.activeVoiceBtn.classList.remove('listening');
      const lbl = this.activeVoiceBtn.querySelector('.voice-btn-label');
      if (lbl) lbl.textContent = 'Jawab Suara';
      this.activeVoiceBtn = null;
    }
  }

  spokenMatchesNumber(transcript, targetNum) {
    const raw = String(transcript || '').toLowerCase().trim();
    const digits = raw.match(/\d+/g);
    if (digits && digits.some((d) => Number(d) === targetNum)) return true;

    const wordMap = {
      nol: 0, kosong: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5,
      enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10,
      sebelas: 11, 'dua belas': 12, 'tiga belas': 13, 'empat belas': 14,
      'lima belas': 15, 'enam belas': 16, 'tujuh belas': 17,
      'delapan belas': 18, 'sembilan belas': 19, 'dua puluh': 20
    };
    const clean = raw.replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
    for (const [word, val] of Object.entries(wordMap)) {
      if (val === targetNum && (clean === word || clean.includes(word))) return true;
    }
    return false;
  }

  spokenMatchesWord(transcript, targetWord) {
    const target = String(targetWord || '').toUpperCase().replace(/[^A-Z]/g, '');
    const clean = String(transcript || '').toUpperCase().replace(/[^A-Z]/g, '');
    return Boolean(target) && (clean === target || clean.includes(target));
  }

  spokenMatchesShape(transcript, shapeName, colorName) {
    const clean = String(transcript || '').toLowerCase();
    const s = String(shapeName || '').toLowerCase();
    const c = String(colorName || '').toLowerCase();
    return clean.includes(s) && clean.includes(c);
  }

  toggleGenericVoiceAnswer(mode, btnEl) {
    if (this.dom.celebrationOverlay.classList.contains('active')) return;
    if (this.activeVoiceBtn === btnEl && this.activeVoiceRec) {
      this.stopActiveVoice();
      return;
    }
    this.stopActiveVoice();

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = 'Browser ini belum mendukung jawab suara. Gunakan Chrome/Edge ya!';
      this.renderMascot('motivate', msg);
      this.showMotivationBanner(msg, false);
      return;
    }

    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    const recognition = new SpeechRec();
    recognition.lang = 'id-ID';
    recognition.interimResults = false;
    recognition.maxAlternatives = 4;

    this.activeVoiceRec = recognition;
    this.activeVoiceBtn = btnEl;
    btnEl.classList.add('listening');
    const lbl = btnEl.querySelector('.voice-btn-label');
    if (lbl) lbl.textContent = 'Mendengarkan...';
    this.showMotivationBanner('🎤 Silakan ucapkan jawabannya sekarang!', false);

    recognition.onresult = (event) => {
      const res = event.results && event.results[0];
      if (!res) return;

      let heard = '';
      let matched = false;
      const alts = [];
      for (let i = 0; i < res.length; i++) {
        const t = String(res[i].transcript || '').trim();
        if (i === 0) heard = t;
        alts.push(t);
      }

      if (mode === 'riddle' && this.riddleState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.riddleState.target.word));
      } else if (mode === 'spelling') {
        const wd = WORDS_DATABASE[this.spellingIndex];
        matched = wd && alts.some((t) => this.spokenMatchesWord(t, wd.word));
      } else if (mode === 'shapes' && this.shapesTarget) {
        matched = alts.some((t) => this.spokenMatchesShape(t, this.shapesTarget.shape.name, this.shapesTarget.color.name));
      } else if (mode === 'numadd' && this.numAddState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.numAddState.sum));
      } else if (mode === 'addition' && this.additionState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.additionState.sum));
      } else if (mode === 'subtraction' && this.subtractionState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.subtractionState.diff));
      } else if (mode === 'counting') {
        const nd = NUMBERS_DATABASE[this.countingIndex];
        matched = nd && alts.some((t) => this.spokenMatchesNumber(t, nd.number));
      } else if (mode === 'sequence' && this.sequenceState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.sequenceState.answer));
      } else if (mode === 'clock' && this.clockState) {
        matched = alts.some((t) => this.spokenMatchesNumber(t, this.clockState.hour));
      } else if (mode === 'days' && this.daysState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.daysState.answer));
      } else if (mode === 'position' && this.positionState) {
        matched = alts.some((t) => this.spokenMatchesWord(t, this.positionState.answer));
      }

      this.stopActiveVoice();
      if (matched) {
        if (mode === 'riddle') this.handleRiddleChoice(this.riddleState.target);
        else if (mode === 'spelling') {
          const wd = WORDS_DATABASE[this.spellingIndex];
          this.spellingFilled = [...wd.letters];
          this.renderSpellingSlots();
          this.triggerSpellingSuccess();
        } else if (mode === 'shapes') {
          const correctBtn = this.dom.shapesOptions.querySelector('[data-correct="1"]');
          this.handleShapeChoice(correctBtn, this.shapesTarget, true);
        } else if (mode === 'numadd') this.handleNumAddChoice(this.numAddState.sum, this.numAddState.sum);
        else if (mode === 'addition') this.handleAdditionChoice(this.additionState.sum, this.additionState.sum);
        else if (mode === 'subtraction') this.handleSubtractionChoice(this.subtractionState.diff, this.subtractionState.diff);
        else if (mode === 'counting') {
          const n = NUMBERS_DATABASE[this.countingIndex].number;
          this.handleNumberChoice(n, n);
        } else if (mode === 'sequence') this.handleSequenceChoice(this.sequenceState.answer);
        else if (mode === 'clock') this.handleClockChoice(this.clockState.hour);
        else if (mode === 'days') this.handleDaysChoice(this.daysState.answer);
        else if (mode === 'position') this.handlePositionChoice(this.positionState.answer);
      } else {
        this.showMotivationBanner(`🗣️ Terdengar: "${heard || '-'}" — coba lagi ya!`, false);
        this.triggerGentleEncouragement();
      }
    };

    recognition.onerror = (event) => {
      this.stopActiveVoice();
      const errMsg = event.error === 'not-allowed'
        ? '⚠️ Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.'
        : '🎤 Suara belum terdengar jelas, coba ucapkan lagi ya!';
      this.showMotivationBanner(errMsg, false);
    };

    recognition.onend = () => {
      this.stopActiveVoice();
    };

    try {
      recognition.start();
    } catch (e) {
      this.stopActiveVoice();
    }
  }

  // ==========================================
  // BALLOONS MINI-GAME LOGIC
  // ==========================================
  startBalloonsMode() {
    this.switchScreen('balloons');
    this.loadBalloonRound();
  }

  loadBalloonRound() {
    const isLetter = Math.random() > 0.4;
    this.balloonType = isLetter ? 'letter' : 'number';

    const colors = ['#FF477E', '#3A86FF', '#06D6A0', '#FFD166', '#8338EC', '#FF9F1C'];
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    let targetSymbol = '';
    let pool = [];

    const bLv = this.getGameLevel('balloons');
    const balloonCount = bLv === 1 ? 3 : (bLv === 2 ? 5 : 6);
    if (isLetter) {
      targetSymbol = alphabet[Math.floor(Math.random() * alphabet.length)];
      pool = [targetSymbol];
      while (pool.length < balloonCount) {
        const rand = alphabet[Math.floor(Math.random() * alphabet.length)];
        if (!pool.includes(rand)) pool.push(rand);
      }
    } else {
      const randNum = Math.floor(Math.random() * 9) + 1;
      targetSymbol = `${randNum}`;
      pool = [targetSymbol];
      while (pool.length < balloonCount) {
        const rand = `${Math.floor(Math.random() * 9) + 1}`;
        if (!pool.includes(rand)) pool.push(rand);
      }
    }

    this.currentBalloonTarget = targetSymbol;
    this.dom.balloonTargetSymbol.textContent = targetSymbol;
    const promptText = `Pecahkan balon dengan ${isLetter ? 'huruf' : 'angka'} ${targetSymbol}!`;
    this.dom.balloonTargetPrompt.textContent = promptText;

    // Shuffle pool
    pool.sort(() => Math.random() - 0.5);

    // Render balloons in sky
    this.dom.balloonsSky.innerHTML = '';
    pool.forEach((symbol, index) => {
      const balloon = document.createElement('div');
      balloon.className = 'floating-balloon';
      const color = colors[index % colors.length];
      balloon.style.background = color;
      balloon.style.animationDelay = `${(index * 0.4).toFixed(1)}s`;

      balloon.innerHTML = `
        <span class="balloon-symbol">${symbol}</span>
        <div class="floating-balloon-string"></div>
      `;

      balloon.addEventListener('click', (e) => {
        this.handleBalloonTap(balloon, symbol, e);
      });

      this.dom.balloonsSky.appendChild(balloon);
    });

    this.renderMascot('happy', promptText);
    soundEngine.speak(promptText);
  }

  speakBalloonPrompt() {
    const isLetter = this.balloonType === 'letter';
    soundEngine.speak(`Pecahkan balon dengan ${isLetter ? 'huruf' : 'angka'} ${this.currentBalloonTarget}!`);
  }

  handleBalloonTap(balloonEl, symbol, event) {
    if (this.dom.celebrationOverlay.classList.contains('active')) return;
    if (symbol === this.currentBalloonTarget) {
      // Pop balloon!
      soundEngine.playBalloonPop();
      balloonEl.classList.add('balloon-popping');

      // Confetti burst from balloon position
      const rect = balloonEl.getBoundingClientRect();
      confetti.burst({ count: 50, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });

      this.addStar();
      soundEngine.playCorrect();
      this.renderMascot('cheer', `Horeee! Balon ${symbol} pecah! 🎉`);
      soundEngine.speak(`Hebat! Balon ${symbol}!`);

      if (this.pendingClownReward) {
        this.showCelebrationModal(
          '🎪 REWARD BINTANG TERCAPAI! 🎪',
          `Horeee! Kamu berhasil mengumpulkan <b>${this.stars}</b> Bintang! Tekan Lanjut untuk menonton Badut Berjoget Ceria! 🎉`
        );
      } else {
        this.showCelebrationModal(
          'Balon Pecah! 🎈',
          `Kamu berhasil memecahkan balon <b>${symbol}</b>!`
        );
      }
    } else {
      // Wrong balloon tapped: gentle wobble
      soundEngine.playPop();
      balloonEl.classList.add('gentle-wiggle');
      setTimeout(() => balloonEl.classList.remove('gentle-wiggle'), 400);

      this.triggerGentleEncouragement();
    }
  }

  // ==========================================
  // CELEBRATION & ENCOURAGEMENT SYSTEM
  // ==========================================
  showCelebrationModal(title, message) {
    this.clearAutoAdvance();
    this.dom.celebrationTitle.innerHTML = title;
    this.dom.celebrationMessage.innerHTML = message;
    this.dom.celebrationOverlay.classList.add('active');

    const labelEl = this.dom.btnCelebrationNextLabel;
    if (this.autoNextSeconds > 0) {
      let rem = this.autoNextSeconds;
      if (labelEl) labelEl.textContent = `Lanjut Main! (${rem}d)`;
      this.autoAdvanceInterval = setInterval(() => {
        rem--;
        if (rem > 0) {
          if (labelEl) labelEl.textContent = `Lanjut Main! (${rem}d)`;
        } else {
          this.triggerNextQuestionImmediately();
        }
      }, 1000);
    } else {
      if (labelEl) labelEl.textContent = 'Lanjut Main!';
    }
  }

  showQuickCelebration(title, message) {
    this.showCelebrationModal(title, message);
  }

  closeCelebration() {
    this.clearAutoAdvance();
    this.dom.celebrationOverlay.classList.remove('active');
    if (this.dom.btnCelebrationNextLabel) {
      this.dom.btnCelebrationNextLabel.textContent = 'Lanjut Main!';
    }
  }

  triggerGentleEncouragement() {
    this.wrongStreak = (this.wrongStreak || 0) + 1;
    const isThreeInARow = this.wrongStreak >= 3;
    if (isThreeInARow) {
      this.wrongStreak = 0;
    }

    soundEngine.playEncourage();

    const boxSelectors = {
      spelling: '#screen-spelling .spelling-box',
      syllable: '#screen-syllable .syllable-box',
      counting: '#screen-counting .counting-box',
      balloons: '#screen-balloons .balloons-box',
      shapes: '#screen-shapes .shapes-box',
      addition: '#screen-addition .addition-box',
      numadd: '#screen-numadd .numadd-box',
      subtraction: '#screen-subtraction .subtraction-box',
      memory: '#screen-memory .memory-box',
      compare: '#screen-compare .compare-box',
      pattern: '#screen-pattern .pattern-box',
      coloring: '#screen-coloring .coloring-box',
      riddle: '#screen-riddle .riddle-box',
      tracing: '#screen-tracing .tracing-box',
      sequence: '#screen-sequence .sequence-box',
      clock: '#screen-clock .clock-box',
      days: '#screen-days .days-box',
      position: '#screen-position .position-box'
    };
    const activeBox = boxSelectors[this.currentMode] ? document.querySelector(boxSelectors[this.currentMode]) : null;
    
    if (activeBox) {
      activeBox.classList.remove('gentle-wiggle', 'streak-error-shake');
      void activeBox.offsetWidth;
      activeBox.classList.add(isThreeInARow ? 'streak-error-shake' : 'gentle-wiggle');
      if (isThreeInARow) {
        setTimeout(() => activeBox.classList.remove('streak-error-shake'), 700);
      }
    }

    if (isThreeInARow) {
      const msg3x = 'Hiii! Sudah 3x salah beruntun! Ayo coba lebih teliti lagi! 👻';
      this.renderMascot('motivate', msg3x);
      this.showMotivationBanner(msg3x, true);
      if (this.dom.scaryErrorOverlay) {
        this.dom.scaryErrorOverlay.classList.add('active');
      }
      soundEngine.speak('Hiii! Sudah tiga kali salah! Ayo coba lebih teliti lagi ya!');
    } else {
      const randomEncourage = this.encouragePhrases[Math.floor(Math.random() * this.encouragePhrases.length)];
      this.renderMascot('motivate', randomEncourage);
      this.showMotivationBanner(randomEncourage, false);
      soundEngine.speak(randomEncourage);
    }
  }

  showMotivationBanner(text, isError3x = false) {
    this.dom.motivationText.textContent = text;
    this.dom.motivationBanner.classList.toggle('error-3x', Boolean(isError3x));
    this.dom.motivationBanner.classList.add('active');

    if (this.bannerTimer) clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => {
      this.dom.motivationBanner.classList.remove('active');
    }, 2400);
  }

  // ==========================================
  // STICKER ALBUM MODAL
  // ==========================================
  openAlbumModal() {
    this.dom.stickersGrid.innerHTML = '';

    STICKERS_DATABASE.forEach(sticker => {
      const isUnlocked = this.stars >= sticker.starsRequired;
      const card = document.createElement('div');
      card.className = `sticker-card ${isUnlocked ? 'unlocked' : 'locked'}`;

      card.innerHTML = `
        ${!isUnlocked ? `<span class="sticker-lock-badge">⭐ ${sticker.starsRequired}</span>` : ''}
        <div class="sticker-svg-wrapper">${sticker.svg}</div>
        <div class="sticker-name">${sticker.name}</div>
      `;

      card.addEventListener('click', () => {
        if (isUnlocked) {
          soundEngine.playStar();
          soundEngine.speak(`${sticker.name}. ${sticker.desc}`);
          confetti.burst({ count: 35 });
        } else {
          soundEngine.playEncourage();
          soundEngine.speak(`Kumpulkan ${sticker.starsRequired} bintang untuk membuka stiker ini!`);
        }
      });

      this.dom.stickersGrid.appendChild(card);
    });

    this.dom.albumOverlay.classList.add('active');
  }

  // ==========================================
  // SETTINGS & CUSTOMIZATION SCREEN CONTROLLER
  // ==========================================
  openSettingsScreen(tab = 'clown') {
    if (!this.settingsDataInitialized) {
      this.initSettingsData();
      this.settingsDataInitialized = true;
    }
    this.switchSettingsTab(tab);
  }

  switchSettingsTab(tabName) {
    if (this.dom.setTabBtnClown) this.dom.setTabBtnClown.classList.toggle('active', tabName === 'clown');
    if (this.dom.setTabBtnWord) this.dom.setTabBtnWord.classList.toggle('active', tabName === 'word');
    if (this.dom.setTabBtnCount) this.dom.setTabBtnCount.classList.toggle('active', tabName === 'count');
    if (this.dom.setTabBtnBalloon) this.dom.setTabBtnBalloon.classList.toggle('active', tabName === 'balloon');

    if (this.dom.setTabContentClown) this.dom.setTabContentClown.classList.toggle('active', tabName === 'clown');
    if (this.dom.setTabContentWord) this.dom.setTabContentWord.classList.toggle('active', tabName === 'word');
    if (this.dom.setTabContentCount) this.dom.setTabContentCount.classList.toggle('active', tabName === 'count');
    if (this.dom.setTabContentBalloon) this.dom.setTabContentBalloon.classList.toggle('active', tabName === 'balloon');

    if (tabName === 'word' && this.dom.inputSettingsWord) {
      setTimeout(() => this.dom.inputSettingsWord.focus(), 150);
    }
  }

  initSettingsData() {
    // 1. Sync Star Target & Duration inputs/pills
    if (this.dom.inputCustomStarTarget) {
      this.dom.inputCustomStarTarget.value = this.starTarget;
    }
    const starPills = document.querySelectorAll('.btn-star-target-pill');
    starPills.forEach(p => {
      const val = parseInt(p.getAttribute('data-target'), 10);
      p.classList.toggle('active', val === this.starTarget);
    });

    const durPills = document.querySelectorAll('.btn-clown-duration-pill');
    durPills.forEach(p => {
      const val = parseInt(p.getAttribute('data-duration'), 10);
      p.classList.toggle('active', val === this.clownDuration);
    });

    if (this.dom.inputCustomAutoNext) {
      this.dom.inputCustomAutoNext.value = this.autoNextSeconds;
    }
    const autoPills = document.querySelectorAll('.btn-auto-next-pill');
    autoPills.forEach(p => {
      const val = parseInt(p.getAttribute('data-auto'), 10);
      p.classList.toggle('active', val === this.autoNextSeconds);
    });

    const mathPills = document.querySelectorAll('.btn-math-level-pill');
    mathPills.forEach(p => {
      const val = parseInt(p.getAttribute('data-max'), 10);
      p.classList.toggle('active', val === this.mathMax);
    });

    // 2. Render Clown Models Selection Grid
    this.renderClownModelSettingsGrid();

    // 3. Populate Word Presets
    this.populateSettingsWordPresets();

    // 4. Populate Number Buttons
    this.populateSettingsNumbers();

    // 5. Populate Balloon Grid
    this.populateSettingsBalloonSymbols();
  }

  setStarTarget(val) {
    this.starTarget = val;
    localStorage.setItem('edu_star_target', val.toString());
    this.updateMenuProgress();
  }

  setClownDuration(sec) {
    this.clownDuration = sec;
    localStorage.setItem('edu_clown_duration', sec.toString());
  }

  setAutoNextSeconds(sec) {
    this.autoNextSeconds = Math.max(0, Math.min(30, parseInt(sec, 10) || 0));
    localStorage.setItem('edu_auto_next_sec', this.autoNextSeconds.toString());
  }

  setClownModel(modelId) {
    this.clownModel = modelId;
    localStorage.setItem('edu_clown_model', modelId);
    this.renderClownModelSettingsGrid();
  }

  renderClownModelSettingsGrid() {
    if (!this.dom.clownModelsSelectionGrid) return;
    this.dom.clownModelsSelectionGrid.innerHTML = '';

    // Option 1: Random Variatif
    const randomCard = document.createElement('div');
    randomCard.className = `clown-model-card ${this.clownModel === 'random' ? 'active' : ''}`;
    randomCard.innerHTML = `
      <div class="clown-card-avatar" style="background: #FEF3C7;">🎲</div>
      <div class="clown-card-name">Acak Bergantian</div>
      <div class="clown-card-badge">Selalu Variasi</div>
    `;
    randomCard.addEventListener('click', () => {
      soundEngine.playPop();
      this.setClownModel('random');
    });
    this.dom.clownModelsSelectionGrid.appendChild(randomCard);

    // Specific clown cards from CLOWNS_DATABASE
    CLOWNS_DATABASE.forEach(clown => {
      const card = document.createElement('div');
      card.className = `clown-model-card ${this.clownModel === clown.id ? 'active' : ''}`;
      card.innerHTML = `
        <div class="clown-card-avatar" style="background: ${clown.bgColor};">${clown.icon || '🤡'}</div>
        <div class="clown-card-name">${clown.name.split(' ')[0]} ${clown.name.split(' ')[1] || ''}</div>
        <div class="clown-card-badge">${clown.role.split('&')[0]}</div>
      `;
      card.addEventListener('click', () => {
        soundEngine.playPop();
        this.setClownModel(clown.id);
      });
      this.dom.clownModelsSelectionGrid.appendChild(card);
    });
  }

  populateSettingsWordPresets() {
    if (!this.dom.settingsWordsPresets) return;
    const presets = [
      'MAMA', 'PAPA', 'AYAH', 'IBU', 
      'DINO', 'BUKU', 'ADIK', 'KUCING', 
      'AYAM', 'BUNGA', 'RUMAH', 'MOBIL', 
      'PISANG', 'BINTANG'
    ];

    this.dom.settingsWordsPresets.innerHTML = '';
    presets.forEach(word => {
      const chip = document.createElement('button');
      chip.className = 'custom-chip';
      chip.textContent = word;
      chip.addEventListener('click', () => {
        soundEngine.playClick();
        this.dom.inputSettingsWord.value = word;
        this.handleSettingsWordSubmit();
      });
      this.dom.settingsWordsPresets.appendChild(chip);
    });
  }

  populateSettingsNumbers() {
    if (!this.dom.settingsNumberButtons) return;
    this.dom.settingsNumberButtons.innerHTML = '';
    for (let i = 1; i <= 10; i++) {
      const btn = document.createElement('button');
      btn.className = 'btn-custom-num-choice';
      btn.textContent = i;
      btn.title = `Pilih Angka ${i}`;
      btn.addEventListener('click', () => {
        soundEngine.playClick();
        this.playCustomNumber(i);
      });
      this.dom.settingsNumberButtons.appendChild(btn);
    }
  }

  setSettingsBalloonFilter(filterType) {
    this.currentBalloonFilter = filterType;
    if (this.dom.settingsBalloonFilterLetters) this.dom.settingsBalloonFilterLetters.classList.toggle('active', filterType === 'letters');
    if (this.dom.settingsBalloonFilterNumbers) this.dom.settingsBalloonFilterNumbers.classList.toggle('active', filterType === 'numbers');
    this.populateSettingsBalloonSymbols();
  }

  populateSettingsBalloonSymbols() {
    if (!this.dom.settingsBalloonGrid) return;
    this.dom.settingsBalloonGrid.innerHTML = '';

    if (this.currentBalloonFilter === 'letters') {
      const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      for (let char of alphabet) {
        const btn = document.createElement('button');
        btn.className = 'btn-custom-symbol-choice';
        btn.textContent = char;
        btn.title = `Target Huruf ${char}`;
        btn.addEventListener('click', () => {
          soundEngine.playClick();
          this.playCustomBalloon(char, true);
        });
        this.dom.settingsBalloonGrid.appendChild(btn);
      }
    } else {
      for (let i = 1; i <= 9; i++) {
        const btn = document.createElement('button');
        btn.className = 'btn-custom-symbol-choice';
        btn.textContent = i;
        btn.title = `Target Angka ${i}`;
        btn.addEventListener('click', () => {
          soundEngine.playClick();
          this.playCustomBalloon(`${i}`, false);
        });
        this.dom.settingsBalloonGrid.appendChild(btn);
      }
    }
  }

  handleSettingsWordSubmit() {
    const rawVal = this.dom.inputSettingsWord.value.trim().toUpperCase();
    const cleanWord = rawVal.replace(/[^A-Z]/g, '').slice(0, 7);

    if (!cleanWord || cleanWord.length < 2) {
      soundEngine.playEncourage();
      this.showMotivationBanner('Ketik kata minimal 2 huruf ya! ✍️');
      soundEngine.speak('Ketik kata minimal dua huruf ya!');
      return;
    }

    // Create custom word entry
    const customWordObj = {
      id: 'custom_' + Date.now(),
      word: cleanWord,
      letters: cleanWord.split(''),
      category: 'Kustom Kamu ✏️',
      themeColor: '#8338EC',
      bgColor: '#F3E8FF',
      soundText: cleanWord,
      sentence: `Ayo susun kata ${cleanWord}! Kamu pasti bisa!`,
      svg: this.generateCustomWordSVG(cleanWord)
    };

    // Prepend to WORDS_DATABASE and select
    WORDS_DATABASE.unshift(customWordObj);
    this.spellingIndex = 0;

    this.switchScreen('spelling');
    this.loadSpellingQuestion();

    soundEngine.playCorrect();
    confetti.burst({ count: 45 });
    this.renderMascot('cheer', `Kata baru: ${cleanWord}! Ayo dieja ya! 🚀`);
    soundEngine.speak(`Ayo susun huruf untuk kata ${cleanWord}!`);
    this.dom.inputSettingsWord.value = '';
  }

  generateCustomWordSVG(word) {
    const sparkles = `
      <polygon points="25,25 28,33 36,33 30,38 32,46 25,41 18,46 20,38 14,33 22,33" fill="#FFD166"/>
      <polygon points="135,28 137,34 143,34 138,38 140,44 135,40 130,44 132,38 127,34 133,34" fill="#FFD166"/>
      <circle cx="28" cy="125" r="4" fill="#38BDF8"/>
      <circle cx="132" cy="125" r="5" fill="#F472B6"/>
    `;

    return `
      <svg viewBox="0 0 160 160" width="100%" height="100%">
        <defs>
          <linearGradient id="customBadgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#C084FC" />
            <stop offset="100%" stop-color="#7C3AED" />
          </linearGradient>
        </defs>
        ${sparkles}
        <rect x="18" y="24" width="124" height="112" rx="28" fill="url(#customBadgeGrad)" filter="drop-shadow(0 8px 14px rgba(124, 58, 237, 0.35))"/>
        <rect x="24" y="30" width="112" height="100" rx="22" fill="#FFFFFF" opacity="0.18"/>
        <!-- Mascot smiley in badge -->
        <circle cx="80" cy="62" r="22" fill="#FFD166" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="72" cy="59" r="3" fill="#1E293B"/>
        <circle cx="88" cy="59" r="3" fill="#1E293B"/>
        <path d="M74,68 Q80,74 86,68" stroke="#1E293B" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <!-- Custom Word in Badge -->
        <text x="80" y="112" font-size="20" font-family="'Nunito', sans-serif" font-weight="900" fill="#FFFFFF" text-anchor="middle" letter-spacing="1">
          ${word}
        </text>
      </svg>
    `;
  }

  playCustomNumber(numberVal) {
    const foundIndex = NUMBERS_DATABASE.findIndex(n => n.number === numberVal);
    this.countingIndex = foundIndex !== -1 ? foundIndex : 0;

    this.switchScreen('counting');
    this.loadCountingQuestion();

    soundEngine.playPop();
    confetti.burst({ count: 45 });
    this.renderMascot('happy', `Ayo hitung ada berapa benda di layar! 🔢`);
  }

  playCustomBalloon(symbol, isLetter) {
    this.switchScreen('balloons');
    this.loadCustomBalloonRound(symbol, isLetter);
  }

  loadCustomBalloonRound(targetSymbol, isLetter) {
    this.balloonType = isLetter ? 'letter' : 'number';
    this.currentBalloonTarget = targetSymbol;
    this.dom.balloonTargetSymbol.textContent = targetSymbol;

    const colors = ['#FF477E', '#3A86FF', '#06D6A0', '#FFD166', '#8338EC', '#FF9F1C'];
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    let pool = [targetSymbol];
    if (isLetter) {
      while (pool.length < 5) {
        const rand = alphabet[Math.floor(Math.random() * alphabet.length)];
        if (!pool.includes(rand)) pool.push(rand);
      }
    } else {
      while (pool.length < 5) {
        const rand = `${Math.floor(Math.random() * 9) + 1}`;
        if (!pool.includes(rand)) pool.push(rand);
      }
    }

    const promptText = `Pecahkan balon dengan ${isLetter ? 'huruf' : 'angka'} ${targetSymbol}!`;
    this.dom.balloonTargetPrompt.textContent = promptText;

    // Shuffle pool
    pool.sort(() => Math.random() - 0.5);

    // Render balloons in sky
    this.dom.balloonsSky.innerHTML = '';
    pool.forEach((symbol, index) => {
      const balloon = document.createElement('div');
      balloon.className = 'floating-balloon';
      const color = colors[index % colors.length];
      balloon.style.background = color;
      balloon.style.animationDelay = `${(index * 0.4).toFixed(1)}s`;

      balloon.innerHTML = `
        <span class="balloon-symbol">${symbol}</span>
        <div class="floating-balloon-string"></div>
      `;

      balloon.addEventListener('click', (e) => {
        this.handleBalloonTap(balloon, symbol, e);
      });

      this.dom.balloonsSky.appendChild(balloon);
    });

    this.renderMascot('cheer', promptText);
    soundEngine.speak(promptText);
  }

  // ==========================================
  // DANCING CLOWN REWARD SYSTEM
  // ==========================================
  startClownReward(previewDuration = null) {
    this.isClownPreview = previewDuration !== null;
    const duration = previewDuration || this.clownDuration || 10;

    const randomIndex = Math.floor(Math.random() * CLOWNS_DATABASE.length);
    const selectedClown = CLOWNS_DATABASE[randomIndex];
    this.currentLiveClownId = selectedClown.id;

    // Render clown on stage
    this.renderClownOnStage(selectedClown);

    // Audio & Confetti
    soundEngine.startCarnivalMusic();
    soundEngine.playHornHonk();
    confetti.doubleCannon();

    // Show Overlay
    this.dom.clownRewardOverlay.classList.add('active');
    this.dom.clownRewardTitle.textContent = `Horeee! ${selectedClown.name} Berjoget! 🎉`;
    soundEngine.speak(`Horeee! Hadiah bintang tercapai! Lihat ${selectedClown.name} berjoget gembira!`);

    // Countdown Timer + otomatis ganti animasi badut secara acak
    let remaining = duration;
    this.dom.clownCountdownTimer.textContent = remaining;

    if (this.clownTimer) clearInterval(this.clownTimer);
    this.clownTimer = setInterval(() => {
      remaining--;
      this.dom.clownCountdownTimer.textContent = remaining;

      if (remaining > 0 && remaining % 3 === 0) {
        confetti.burst({ count: 30 });
        const pool = CLOWNS_DATABASE.filter(c => c.id !== this.currentLiveClownId);
        const nextClown = pool.length ? pool[Math.floor(Math.random() * pool.length)] : CLOWNS_DATABASE[0];
        this.currentLiveClownId = nextClown.id;
        this.renderClownOnStage(nextClown);
        this.dom.clownRewardTitle.textContent = `Horeee! ${nextClown.name} Berjoget! 🎉`;
      }

      if (remaining <= 0) {
        this.stopClownReward();
      }
    }, 1000);
  }

  renderClownOnStage(clownObj) {
    this.dom.clownSvgStage.className = 'clown-animated-character ' + (clownObj.animClass || '');
    this.dom.clownSvgStage.innerHTML = clownObj.svg;
  }

  switchClownLive() {
    const currentIndex = CLOWNS_DATABASE.findIndex(c => c.id === this.currentLiveClownId);
    const nextIndex = (currentIndex + 1) % CLOWNS_DATABASE.length;
    const nextClown = CLOWNS_DATABASE[nextIndex];
    this.currentLiveClownId = nextClown.id;

    this.renderClownOnStage(nextClown);
    this.dom.clownRewardTitle.textContent = `Horeee! ${nextClown.name} Berjoget! 🎉`;
    soundEngine.playHornHonk();
    confetti.burst({ count: 40 });
  }

  stopClownReward() {
    if (this.clownTimer) {
      clearInterval(this.clownTimer);
      this.clownTimer = null;
    }
    soundEngine.stopCarnivalMusic();
    this.dom.clownRewardOverlay.classList.remove('active');
    soundEngine.playPop();

    if (!this.isClownPreview && this.currentMode !== 'menu' && this.currentMode !== 'settings') {
      this.triggerNextQuestionImmediately();
    }
    this.isClownPreview = false;
  }

  // ==========================================
  // MASCOT CIKO THE CAT (SVG RENDERER)
  // ==========================================
  renderMascot(mood = 'happy', speechText = '') {
    this.dom.mascotSpeechText.textContent = speechText;

    let mascotEye = '';
    let mascotMouth = '';
    let mascotAccessory = '';

    if (mood === 'happy') {
      mascotEye = `
        <ellipse cx="36" cy="48" rx="5.5" ry="6.5" fill="#1E293B"/>
        <ellipse cx="64" cy="48" rx="5.5" ry="6.5" fill="#1E293B"/>
        <circle cx="38" cy="46" r="2.2" fill="#FFFFFF"/>
        <circle cx="66" cy="46" r="2.2" fill="#FFFFFF"/>
      `;
      mascotMouth = `<path d="M44,56 Q47,60 50,56 Q53,60 56,56" stroke="#1E293B" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    } else if (mood === 'cheer') {
      mascotEye = `
        <path d="M31,48 Q36,41 41,48" stroke="#1E293B" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M59,48 Q64,41 69,48" stroke="#1E293B" stroke-width="3" fill="none" stroke-linecap="round"/>
      `;
      mascotMouth = `<path d="M44,55 Q50,65 56,55 Z" fill="#EF4444"/>`;
      mascotAccessory = `
        <polygon points="50,10 38,32 62,32" fill="#FFD166" stroke="#F59E0B" stroke-width="2"/>
        <circle cx="50" cy="9" r="4" fill="#FF5E7E"/>
      `;
    } else if (mood === 'motivate') {
      mascotEye = `
        <path d="M30,48 Q35,43 40,48" stroke="#1E293B" stroke-width="3" fill="none" stroke-linecap="round"/>
        <ellipse cx="64" cy="48" rx="5.5" ry="6.5" fill="#1E293B"/>
        <circle cx="66" cy="46" r="2.2" fill="#FFFFFF"/>
      `;
      mascotMouth = `<path d="M46,56 Q50,61 54,56" stroke="#1E293B" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
      mascotAccessory = `
        <polygon points="78,54 81,61 88,61 82,65 84,72 78,68 72,72 74,65 68,61 75,61" fill="#FFD166" stroke="#F59E0B" stroke-width="1.5"/>
      `;
    }

    const svg = `
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <defs>
          <radialGradient id="catHeadGrad" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#FFDE7D"/>
            <stop offset="100%" stop-color="#F8B400"/>
          </radialGradient>
        </defs>
        <!-- Telinga -->
        <polygon points="26,40 18,16 42,28" fill="#F8B400"/>
        <polygon points="26,38 21,21 38,29" fill="#FF9A76"/>
        <polygon points="74,40 82,16 58,28" fill="#F8B400"/>
        <polygon points="74,38 79,21 62,29" fill="#FF9A76"/>
        <!-- Kepala -->
        <circle cx="50" cy="52" r="32" fill="url(#catHeadGrad)"/>
        <!-- Pipi -->
        <circle cx="28" cy="55" r="5" fill="#FF85A1" opacity="0.75"/>
        <circle cx="72" cy="55" r="5" fill="#FF85A1" opacity="0.75"/>
        <!-- Hidung -->
        <polygon points="50,53 47,50 53,50" fill="#FF5E7E"/>
        <!-- Mata & Mulut -->
        ${mascotEye}
        ${mascotMouth}
        <!-- Kumis -->
        <line x1="20" y1="52" x2="10" y2="50" stroke="#78350F" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="20" y1="56" x2="12" y2="58" stroke="#78350F" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="80" y1="52" x2="90" y2="50" stroke="#78350F" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="80" y1="56" x2="88" y2="58" stroke="#78350F" stroke-width="1.8" stroke-linecap="round"/>
        ${mascotAccessory}
      </svg>
    `;

    this.dom.mascotSvgContainer.innerHTML = svg;
  }
}

// Start application when DOM is ready
window.addEventListener('DOMContentLoaded', () => {
  window.eduApp = new EduGameApp();
});
