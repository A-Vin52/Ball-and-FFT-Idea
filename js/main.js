let balls = [];
let frameWidth = 800, frameHeight = 800;
let trailCanvas;
let isMoving = false;
let showBalls = true;
let verticalSymmetry = false;
let horizontalSymmetry = false;
let diagonalTLBRSymmetry = false;
let diagonalTRBLSymmetry = false;
let controlElements = [];
let selectedBallIndex = -1;

// Audio and FFT variables
let audioFile;
let audioContext;
let fft;
let audioLoaded = false;
let audioPlaying = false;
let fftData = [];
let frequencyBands = 64;
let fftSmoothing = 0.8;
let speedMultiplier = 2.0;
let ballFrequencyRanges = [];

// DOM elements
let quantityInput;
let ballControlsDiv;
let audioFileInput;
let audioStatus;
let playPauseBtn;
let stopAudioBtn;
let audioFilename;
let frequencyBarsDiv;

// Ensure p5.sound is loaded before initializing FFT
document.addEventListener('DOMContentLoaded', () => {
  if (typeof p5 === 'undefined' || !p5.FFT) {
    console.error("p5.js or p5.sound not loaded");
    return;
  }
  fft = new p5.FFT(fftSmoothing, frequencyBands);
  window.fft = fft;
  console.log("FFT initialized globally after p5.sound load");
});

function setup() {
  console.log("Setup function called!");
  
  audioContext = getAudioContext();
  let canvas = createCanvas(frameWidth, frameHeight);
  canvas.parent('canvas-container');
  
  trailCanvas = createGraphics(frameWidth, frameHeight);
  trailCanvas.clear();

  userStartAudio().then(() => {
    console.log("AudioContext initially resumed!");
    if (audioFile && audioPlaying && typeof audioFile.play === 'function') {
      window.fft.setInput(audioFile);
      fftData = window.fft.analyze();
      console.log("Initial fftData:", fftData.length, fftData.slice(0, 10));
    }
  }).catch(err => {
    console.error("Error resuming AudioContext in setup:", err);
  });

  // Get DOM elements
  quantityInput = select('#quantity-input');
  ballControlsDiv = select('#ball-controls');
  audioFileInput = select('#audio-file');
  audioStatus = select('#audio-status');
  playPauseBtn = select('#play-pause-btn');
  stopAudioBtn = select('#stop-audio-btn');
  audioFilename = select('#audio-filename');
  frequencyBarsDiv = select('#frequency-bars');
  
  // Event listeners
  quantityInput.input(updateQuantity);
  select('#start-btn').mousePressed(startGame);
  select('#continue-btn').mousePressed(continueMovement);
  select('#stop-btn').mousePressed(stopMovement);
  select('#vertical-symmetry-btn').mousePressed(toggleVerticalSymmetry);
  select('#horizontal-symmetry-btn').mousePressed(toggleHorizontalSymmetry);
  select('#diagonal-tl-br-symmetry-btn').mousePressed(toggleDiagonalTLBRSymmetry);
  select('#diagonal-tr-bl-symmetry-btn').mousePressed(toggleDiagonalTRBLSymmetry);
  select('#download-btn').mousePressed(downloadImage);
  select('#reset-btn').mousePressed(resetGame);

  // Audio event listeners
  audioFileInput.elt.addEventListener('change', handleAudioFile);
  playPauseBtn.mousePressed(toggleAudioPlayback);
  stopAudioBtn.mousePressed(stopAudio);

  // FFT controls
  let fftBandsSlider = select('#fft-bands');
  let fftSmoothingSlider = select('#fft-smoothing');
  let speedMultiplierSlider = select('#speed-multiplier');

  fftBandsSlider.input(() => {
    frequencyBands = parseInt(fftBandsSlider.value());
    select('#fft-bands-value').html(frequencyBands);
    window.fft = new p5.FFT(fftSmoothing, frequencyBands);
    if (audioFile && audioPlaying && typeof audioFile.play === 'function') {
      window.fft.setInput(audioFile);
      fftData = window.fft.analyze();
      console.log("FFT bands updated, fftData:", fftData.length, fftData.slice(0, 10));
    }
    updateFrequencyRanges();
    createFrequencyBars();
    updateAllFrequencyLabels();
  });

  fftSmoothingSlider.input(() => {
    fftSmoothing = parseFloat(fftSmoothingSlider.value());
    select('#fft-smoothing-value').html(fftSmoothing.toFixed(1));
    window.fft = new p5.FFT(fftSmoothing, frequencyBands);
    if (audioFile && audioPlaying && typeof audioFile.play === 'function') {
      window.fft.setInput(audioFile);
      fftData = window.fft.analyze();
      console.log("FFT smoothing updated, fftData:", fftData.length, fftData.slice(0, 10));
    }
  });

  speedMultiplierSlider.input(() => {
    speedMultiplier = parseFloat(speedMultiplierSlider.value());
    select('#speed-multiplier-value').html(speedMultiplier.toFixed(1));
  });

  // Initialize with one ball
  updateQuantity();
  updateFrequencyRanges();
  createFrequencyBars();
  updateAllFrequencyLabels();
}

// Export globals for other modules
window.balls = balls;
window.frameWidth = frameWidth;
window.frameHeight = frameHeight;
window.trailCanvas = trailCanvas;
window.isMoving = isMoving;
window.showBalls = showBalls;
window.verticalSymmetry = verticalSymmetry;
window.horizontalSymmetry = horizontalSymmetry;
window.diagonalTLBRSymmetry = diagonalTLBRSymmetry;
window.diagonalTRBLSymmetry = diagonalTRBLSymmetry;
window.controlElements = controlElements;
window.selectedBallIndex = selectedBallIndex;
window.audioFile = audioFile;
window.audioContext = audioContext;
window.fft = fft;
window.audioLoaded = audioLoaded;
window.audioPlaying = audioPlaying;
window.fftData = fftData;
window.frequencyBands = frequencyBands;
window.fftSmoothing = fftSmoothing;
window.speedMultiplier = speedMultiplier;
window.ballFrequencyRanges = ballFrequencyRanges;
window.quantityInput = quantityInput;
window.ballControlsDiv = ballControlsDiv;
window.audioFileInput = audioFileInput;
window.audioStatus = audioStatus;
window.playPauseBtn = playPauseBtn;
window.stopAudioBtn = stopAudioBtn;
window.audioFilename = audioFilename;
window.frequencyBarsDiv = frequencyBarsDiv;