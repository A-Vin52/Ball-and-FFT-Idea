function handleAudioFile(event) {
  const file = event.target.files[0];
  if (!file) {
    console.log("No file selected");
    audioFilename.html('No file selected');
    return;
  }
  console.log("Handling audio file:", file.name);
  if (audioFile && audioPlaying) {
    audioFile.stop();
    audioPlaying = false;
    audioFilename.html('Stopped');
  }

  audioFilename.html('Loading...');
  audioStatus.style('display', 'flex');
  
  loadSound(file, (loadedSound) => {
    if (!window.fft) {
      console.error("FFT not initialized in handleAudioFile");
      audioFilename.html('Error: FFT not ready');
      playPauseBtn.elt.disabled = true;
      stopAudioBtn.elt.disabled = true;
      return;
    }
    if (!(loadedSound instanceof p5.SoundFile)) {
      console.error("Loaded sound is not a p5.SoundFile:", loadedSound);
      audioFilename.html('Error: Invalid audio format');
      playPauseBtn.elt.disabled = true;
      stopAudioBtn.elt.disabled = true;
      return;
    }
    audioFile = loadedSound;
    audioLoaded = true;
    audioFilename.html(file.name);
    playPauseBtn.elt.disabled = false;
    stopAudioBtn.elt.disabled = false;
    
    window.fft.setInput(audioFile);
    updateFrequencyRanges();
    createFrequencyBars();
    updateAllFrequencyLabels();
    
    console.log('Audio loaded successfully:', file.name);
  }, (error) => {
    console.error('Error loading audio:', error);
    audioFilename.html('Error loading file');
    playPauseBtn.elt.disabled = true;
    stopAudioBtn.elt.disabled = true;
  });
}

function toggleAudioPlayback() {
  if (!audioLoaded || !audioFile || typeof audioFile.play !== 'function') {
    audioStatus.html('No valid audio loaded');
    console.log("No audio loaded or audioFile invalid, cannot play");
    return;
  }
  
  if (audioPlaying) {
    audioFile.pause();
    audioPlaying = false;
    playPauseBtn.html('Play');
    audioFilename.html('Paused');
    for (let i = 0; i < balls.length; i++) {
      let ball = balls[i];
      ball.radius = lerp(ball.radius, 15, 0.1);
      ball.color = lerpColor(ball.color, color(100, 100, 100, 180), 0.1);
      ball.x = constrain(ball.x, ball.radius, frameWidth - ball.radius);
      ball.y = constrain(ball.y, ball.radius, frameHeight - ball.radius);
      console.log(`Ball ${i} paused: radius=${ball.radius.toFixed(2)}, color=hsb(${hue(ball.color).toFixed(0)}, ${saturation(ball.color).toFixed(0)}, ${brightness(ball.color).toFixed(0)})`);
      if (controlElements[i]?.sizeSlider) {
        controlElements[i].sizeSlider.value(ball.radius);
      }
    }
  } else {
    userStartAudio().then(() => {
      console.log("AudioContext resumed!");
      audioContext.resume().then(() => {
        console.log("AudioContext fully resumed");
        audioFile.play();
        audioPlaying = true;
        playPauseBtn.html('Pause');
        audioFilename.html('Playing');
        showBalls = true;
        isMoving = true;
        window.fft.setInput(audioFile);
        setTimeout(() => {
          fftData = window.fft.analyze();
          console.log("Audio playing, fftData initialized:", fftData.length, fftData.slice(0, 10));
          updateFrequencyRanges();
          createFrequencyBars();
        }, 100);
      }).catch(err => {
        console.error("Error resuming AudioContext:", err);
        audioFilename.html('Error resuming audio');
      });
    }).catch(err => {
      console.error("Error starting AudioContext:", err);
      audioFilename.html('Error starting audio');
    });
  }
}

function stopAudio() {
  if (!audioLoaded || !audioFile || typeof audioFile.play !== 'function') return;
  
  audioFile.stop();
  audioPlaying = false;
  playPauseBtn.html('Play');
  audioFilename.html('Stopped');
  for (let i = 0; i < balls.length; i++) {
    let ball = balls[i];
    ball.radius = lerp(ball.radius, 15, 0.1);
    ball.color = lerpColor(ball.color, color(100, 100, 100, 180), 0.1);
    ball.x = constrain(ball.x, ball.radius, frameWidth - ball.radius);
    ball.y = constrain(ball.y, ball.radius, frameHeight - ball.radius);
    console.log(`Ball ${i} stopped: radius=${ball.radius.toFixed(2)}, color=hsb(${hue(ball.color).toFixed(0)}, ${saturation(ball.color).toFixed(0)}, ${brightness(ball.color).toFixed(0)})`);
    if (controlElements[i]?.sizeSlider) {
      controlElements[i].sizeSlider.value(ball.radius);
    }
  }
}

function updateFrequencyRanges() {
  console.log("Updating frequency ranges...");
  ballFrequencyRanges = [];
  if (balls.length === 0) return;
  
  const bandsPerBall = Math.floor(frequencyBands / balls.length);
  for (let i = 0; i < balls.length; i++) {
    const startBand = i * bandsPerBall;
    const endBand = Math.min((i + 1) * bandsPerBall, frequencyBands);
    const startFreq = Math.round((startBand / frequencyBands) * 20000);
    const endFreq = Math.round((endBand / frequencyBands) * 20000);
    ballFrequencyRanges.push({
      start: startBand,
      end: endBand,
      range: `${startFreq} Hz - ${endFreq} Hz`
    });
    console.log(`Ball ${i} assigned frequency range: ${startFreq} Hz - ${endFreq} Hz`);
  }
  updateAllFrequencyLabels();
}

function createFrequencyBars() {
  frequencyBarsDiv.html('');
  for (let i = 0; i < frequencyBands; i++) {
    let bar = createDiv('');
    bar.class('freq-bar');
    bar.style('height', '2px');
    bar.style('background', '#2196F3');
    bar.style('display', 'inline-block');
    bar.style('width', '2px');
    bar.style('margin-right', '1px');
    bar.parent(frequencyBarsDiv);
  }
  console.log(`Created ${frequencyBands} frequency bars`);
}

function updateFrequencyVisualization() {
  if (!window.fft || !audioPlaying || !frequencyBarsDiv.elt.children.length) {
    console.log("No FFT, audio not playing, or no frequency bars, skipping visualization");
    return;
  }
  
  fftData = window.fft.analyze();
  console.log(`FFT data: length=${fftData.length}, values=`, fftData.slice(0, 10));
  const bars = frequencyBarsDiv.elt.children;
  
  for (let i = 0; i < Math.min(bars.length, fftData.length); i++) {
    const amplitude = isFinite(fftData[i]) ? map(fftData[i], 0, 255, 0, 50) : 0;
    bars[i].style.height = `${amplitude}px`;
    bars[i].style.background = '#2196F3';
  }
}

function updateBallVisuals() {
  if (!window.fft || !audioPlaying || !fftData || fftData.length === 0) {
    console.log("No FFT, audio not playing, or empty fftData, skipping ball update");
    return; // Не сбрасываем шары к серым и маленьким
  }
  
  console.log("Updating ball visuals, fftData length:", fftData.length);
  for (let i = 0; i < balls.length && i < ballFrequencyRanges.length; i++) {
    const ball = balls[i];
    const range = ballFrequencyRanges[i];
    
    if (!range || range.start >= fftData.length || range.end > fftData.length) {
      console.log(`Ball ${i} invalid range: start=${range?.start}, end=${range?.end}, fftData.length=${fftData.length}, skipping`);
      continue;
    }
    
    let totalAmplitude = 0;
    let count = 0;
    for (let j = range.start; j < range.end && j < fftData.length; j++) {
      if (isFinite(fftData[j]) && fftData[j] >= 0) {
        totalAmplitude += fftData[j];
        count++;
      }
    }
    
    if (count > 0) {
      const avgAmplitude = totalAmplitude / count;
      const normalizedAmplitude = map(avgAmplitude, 0, 255, 0, 1);
      
      // Изменяем размер (10–60 пикселей)
      const targetRadius = map(normalizedAmplitude * speedMultiplier, 0, 5, 10, 60);
      ball.radius = lerp(ball.radius, constrain(targetRadius, 10, 60), 0.1);
      
      // Изменяем цвет (HSB: hue от частоты, brightness от амплитуды)
      const hueValue = map(range.start, 0, frequencyBands, 0, 360);
      const brightness = map(normalizedAmplitude, 0, 1, 50, 100);
      ball.color = lerpColor(ball.color, color(hueValue, 80, brightness, 180), 0.1);
      
      console.log(`Ball ${i}: range=${range.range}, avgAmplitude=${avgAmplitude.toFixed(2)}, radius=${ball.radius.toFixed(2)}, color=hsb(${hueValue.toFixed(0)}, 80, ${brightness.toFixed(0)})`);
      
      // Синхронизируем ползунок размера
      if (controlElements[i]?.sizeSlider) {
        controlElements[i].sizeSlider.value(ball.radius);
      }
    } else {
      console.log(`Ball ${i} no valid FFT data: count=${count}, skipping`);
    }
  }
}