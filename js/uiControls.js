function updateQuantity() {
  console.log("Updating quantity...");
  let newQuantity = parseInt(quantityInput.value());
  newQuantity = constrain(newQuantity, 1, 10);
  quantityInput.value(newQuantity);
  
  let currentQuantity = balls.length;
  console.log(`New quantity: ${newQuantity}, Current quantity: ${currentQuantity}`);
  
  if (newQuantity > currentQuantity) {
    for (let i = currentQuantity; i < newQuantity; i++) {
      createNewBall(i);
    }
  } else if (newQuantity < currentQuantity) {
    balls.splice(newQuantity);
    controlElements.splice(newQuantity);
    rebuildControls();
  }
  
  updateFrequencyRanges();
  updateAllFrequencyLabels();
  
  if (selectedBallIndex >= balls.length) {
    selectedBallIndex = balls.length - 1;
    if (selectedBallIndex >= 0) {
      selectBall(selectedBallIndex);
    }
  }
}

function createNewBall(index) {
  console.log(`Creating ball ${index}`);
  let randomRadius = random(15, 40);
  let randomSpeedX = random(-4, 4);
  let randomSpeedY = random(-4, 4);
  let speedMag = sqrt(randomSpeedX * randomSpeedX + randomSpeedY * randomSpeedY);
  
  let ball = {
    x: random(randomRadius, frameWidth - randomRadius),
    y: random(randomRadius, frameHeight - randomRadius),
    radius: randomRadius,
    speedX: randomSpeedX,
    speedY: randomSpeedY,
    color: color(random(100, 255), random(100, 255), random(100, 255), 180),
    trail: [],
    friction: 0.995,
    brushStyle: 'Round Brush',
    movementType: 'Direct',
    combinedVelocity: false,
    speedMagnitude: speedMag,
    baseSpeedMagnitude: speedMag,
    speedAngle: atan2(randomSpeedY, randomSpeedX) * 180 / PI,
    centerX: frameWidth / 2,
    centerY: frameHeight / 2,
    radiusOrbit: 80,
    initialRadius: 80,
    ellipseAngle: 0,
    ellipseWidth: 80,
    ellipseHeight: 80,
    angle: random(TWO_PI),
    angularSpeed: random(0.02, 0.08),
    spiralRate: random(-0.8, 0.8),
    isCircle: true
  };
  
  if (!isFinite(ball.speedX) || !isFinite(ball.speedY)) {
    console.warn(`Invalid speed for ball ${index}, resetting.`);
    ball.speedX = random(-0.1, 0.1);
    ball.speedY = random(-0.1, 0.1);
    ball.speedMagnitude = 0.1;
    ball.baseSpeedMagnitude = 0.1;
    ball.speedAngle = atan2(ball.speedY, ball.speedX) * 180 / PI;
  }
  
  balls.push(ball);
  console.log(`Ball ${index} created:`, ball);
  createBallControls(index);
  updateFrequencyRanges();
}

function rebuildControls() {
  console.log("Rebuilding controls...");
  ballControlsDiv.html('');
  controlElements = [];
  for (let i = 0; i < balls.length; i++) {
    createBallControls(i);
  }
  if (selectedBallIndex >= 0 && selectedBallIndex < balls.length) {
    selectBall(selectedBallIndex);
  }
}

function createBallControls(index) {
  console.log(`Creating controls for ball ${index}`);
  let ball = balls[index];
  
  let container = createDiv('');
  container.class('ball-control');
  container.attribute('data-ball-index', index);
  container.attribute('data-movement-type', ball.movementType);
  container.parent(ballControlsDiv);
  
  container.mouseOver(() => {
    if (selectedBallIndex !== index) {
      container.addClass('hover');
    }
  });
  container.mouseOut(() => {
    if (selectedBallIndex !== index) {
      container.removeClass('hover');
    }
  });
  container.mousePressed(() => selectBall(index));
  
  let header = createElement('h3', `Ball ${index + 1}`);
  header.parent(container);
  
  let freqInfo = createDiv('');
  freqInfo.class('ball-frequency-info');
  freqInfo.parent(container);
  
  let freqLabel = createElement('label', 
    ballFrequencyRanges[index] 
      ? `Frequency Range: ${ballFrequencyRanges[index].range}`
      : 'Frequency Range: Not assigned'
  );
  freqLabel.parent(freqInfo);
  
  let grid = createDiv('');
  grid.class('control-grid');
  grid.parent(container);
  
  createElement('label', 'Color:').parent(grid);
  let colorPicker = createInput(colorToHex(ball.color), 'color');
  colorPicker.parent(grid);
  colorPicker.input(() => ball.color = color(colorPicker.value()));
  
  createElement('label', 'Size:').parent(grid);
  let sizeSlider = createSlider(10, 60, ball.radius, 1);
  sizeSlider.parent(grid);
  sizeSlider.input(() => ball.radius = sizeSlider.value());
  
  createElement('label', 'Friction:').parent(grid);
  let frictionSlider = createSlider(0.9, 1, ball.friction, 0.005);
  frictionSlider.parent(grid);
  frictionSlider.input(() => ball.friction = frictionSlider.value());
  
  createElement('label', 'Brush Style:').parent(grid);
  let brushSelect = createSelect();
  ['Round Brush', 'Dot Pattern', 'Ink Spray', 'Custom Pattern'].forEach(style => {
    brushSelect.option(style);
  });
  brushSelect.selected(ball.brushStyle);
  brushSelect.parent(grid);
  brushSelect.changed(() => ball.brushStyle = brushSelect.value());
  
  createElement('label', 'Movement:').parent(grid);
  let movementSelect = createSelect();
  ['Direct', 'Circle', 'Spiral'].forEach(mode => {
    movementSelect.option(mode);
  });
  movementSelect.selected(ball.movementType);
  movementSelect.parent(grid);
  movementSelect.changed(() => {
    ball.movementType = movementSelect.value();
    container.attribute('data-movement-type', ball.movementType);
    let orbitDiv = controlElements[index]?.orbitDiv;
    if (orbitDiv) orbitDiv.attribute('data-movement-type', ball.movementType);
    updateMovementControls(index);
  });
  
  createVelocityControls(container, ball, index);
  createOrbitControls(container, ball, index);
  
  controlElements[index] = {
    container,
    colorPicker,
    sizeSlider,
    frictionSlider,
    brushSelect,
    movementSelect,
    freqInfo,
    freqLabel
  };
  
  updateMovementControls(index);
}

function selectBall(index) {
  console.log(`Selecting ball ${index}`);
  if (selectedBallIndex >= 0 && selectedBallIndex < controlElements.length) {
    controlElements[selectedBallIndex].container.removeClass('selected');
  }
  selectedBallIndex = index;
  if (selectedBallIndex >= 0 && selectedBallIndex < controlElements.length) {
    controlElements[selectedBallIndex].container.addClass('selected');
  }
}

function createVelocityControls(container, ball, index) {
  console.log(`Creating velocity controls for ball ${index}`);
  let velocityDiv = createDiv('');
  velocityDiv.class('velocity-controls');
  velocityDiv.parent(container);
  
  createElement('label', 'Combined Velocity:').parent(velocityDiv);
  let combinedCheck = createDiv('');
  combinedCheck.class('combined-velocity');
  combinedCheck.parent(velocityDiv);
  
  let checkbox = createInput('', 'checkbox');
  checkbox.elt.checked = ball.combinedVelocity;
  checkbox.parent(combinedCheck);
  checkbox.changed(() => {
    ball.combinedVelocity = checkbox.elt.checked;
    updateVelocityControls(index);
  });
  
  createElement('label', 'Speed X:').parent(velocityDiv);
  let speedXSlider = createSlider(-8, 8, ball.speedX, 0.2);
  speedXSlider.parent(velocityDiv);
  speedXSlider.input(() => {
    if (!ball.combinedVelocity) {
      ball.speedX = speedXSlider.value();
      ball.baseSpeedMagnitude = sqrt(ball.speedX * ball.speedX + ball.speedY * ball.speedY);
    }
  });
  
  createElement('label', 'Speed Y:').parent(velocityDiv);
  let speedYSlider = createSlider(-8, 8, ball.speedY, 0.2);
  speedYSlider.parent(velocityDiv);
  speedYSlider.input(() => {
    if (!ball.combinedVelocity) {
      ball.speedY = speedYSlider.value();
      ball.baseSpeedMagnitude = sqrt(ball.speedX * ball.speedX + ball.speedY * ball.speedY);
    }
  });
  
  createElement('label', 'Magnitude:').parent(velocityDiv);
  let magContainer = createDiv('');
  magContainer.class('value-display');
  magContainer.parent(velocityDiv);
  
  let magSlider = createSlider(0, 10, ball.speedMagnitude, 0.1);
  magSlider.parent(magContainer);
  let magInput = createInput(ball.speedMagnitude.toFixed(2), 'number');
  magInput.attribute('min', '0');
  magInput.attribute('max', '10');
  magInput.attribute('step', '0.1');
  magInput.parent(magContainer);
  let magValue = createElement('span', ball.speedMagnitude.toFixed(2));
  magValue.parent(magContainer);
  
  magSlider.input(() => {
    if (ball.combinedVelocity) {
      ball.speedMagnitude = magSlider.value();
      ball.baseSpeedMagnitude = ball.speedMagnitude;
      updateSpeedFromPolar(ball);
      magInput.value(ball.speedMagnitude.toFixed(2));
      magValue.html(ball.speedMagnitude.toFixed(2));
    }
  });
  
  magInput.input(() => {
    if (ball.combinedVelocity) {
      let val = constrain(parseFloat(magInput.value()), 0, 10);
      ball.speedMagnitude = val;
      ball.baseSpeedMagnitude = val;
      updateSpeedFromPolar(ball);
      magSlider.value(val);
      magValue.html(val.toFixed(2));
    }
  });
  
  createElement('label', 'Angle (°):').parent(velocityDiv);
  let angleContainer = createDiv('');
  angleContainer.class('value-display');
  angleContainer.parent(velocityDiv);
  
  let angleSlider = createSlider(0, 360, ball.speedAngle, 1);
  angleSlider.parent(angleContainer);
  let angleInput = createInput(ball.speedAngle.toFixed(0), 'number');
  angleInput.attribute('min', '0');
  angleInput.attribute('max', '360');
  angleInput.attribute('step', '1');
  angleInput.parent(angleContainer);
  let angleValue = createElement('span', ball.speedAngle.toFixed(0));
  angleValue.parent(angleContainer);
  
  angleSlider.input(() => {
    if (ball.combinedVelocity) {
      ball.speedAngle = angleSlider.value();
      updateSpeedFromPolar(ball);
      angleInput.value(ball.speedAngle.toFixed(0));
      angleValue.html(ball.speedAngle.toFixed(0));
    }
  });
  
  angleInput.input(() => {
    if (ball.combinedVelocity) {
      let val = constrain(parseInt(angleInput.value()), 0, 360);
      ball.speedAngle = val;
      updateSpeedFromPolar(ball);
      angleSlider.value(val);
      angleValue.html(val.toFixed(0));
    }
  });
  
  controlElements[index] = controlElements[index] || {};
  controlElements[index].speedXSlider = speedXSlider;
  controlElements[index].speedYSlider = speedYSlider;
  controlElements[index].magSlider = magSlider;
  controlElements[index].magInput = magInput;
  controlElements[index].magValue = magValue;
  controlElements[index].angleSlider = angleSlider;
  controlElements[index].angleInput = angleInput;
  controlElements[index].angleValue = angleValue;
  controlElements[index].combinedCheck = checkbox;
}

function createOrbitControls(container, ball, index) {
  console.log(`Creating orbit controls for ball ${index}`);
  let orbitDiv = createDiv('');
  orbitDiv.class('orbit-controls');
  orbitDiv.attribute('data-movement-type', ball.movementType);
  orbitDiv.parent(container);
  
  createElement('label', 'Center X:').parent(orbitDiv);
  let centerXSlider = createSlider(0, frameWidth, ball.centerX, 1);
  centerXSlider.parent(orbitDiv);
  centerXSlider.input(() => {
    if (ball.movementType !== 'Direct') {
      ball.centerX = centerXSlider.value();
    }
  });
  
  createElement('label', 'Center Y:').parent(orbitDiv);
  let centerYSlider = createSlider(0, frameHeight, ball.centerY, 1);
  centerYSlider.parent(orbitDiv);
  centerYSlider.input(() => {
    if (ball.movementType !== 'Direct') {
      ball.centerY = centerYSlider.value();
    }
  });
  
  createElement('label', 'Ellipse Width:').parent(orbitDiv);
  let ellipseWidthSlider = createSlider(20, 200, ball.ellipseWidth, 1);
  ellipseWidthSlider.parent(orbitDiv);
  ellipseWidthSlider.input(() => {
    if (ball.movementType === 'Circle') {
      ball.ellipseWidth = ellipseWidthSlider.value();
    }
  });
  
  createElement('label', 'Ellipse Height:').parent(orbitDiv);
  let ellipseHeightSlider = createSlider(20, 200, ball.ellipseHeight, 1);
  ellipseHeightSlider.parent(orbitDiv);
  ellipseHeightSlider.input(() => {
    if (ball.movementType === 'Circle') {
      ball.ellipseHeight = ellipseHeightSlider.value();
    }
  });
  
  createElement('label', 'Ellipse Angle (°):').parent(orbitDiv);
  let ellipseAngleSlider = createSlider(0, 360, ball.ellipseAngle, 1);
  ellipseAngleSlider.parent(orbitDiv);
  ellipseAngleSlider.input(() => {
    if (ball.movementType === 'Circle') {
      ball.ellipseAngle = ellipseAngleSlider.value();
    }
  });
  
  createElement('label', 'Initial Radius:').parent(orbitDiv);
  let initialRadiusSlider = createSlider(20, 150, ball.initialRadius, 1);
  initialRadiusSlider.parent(orbitDiv);
  initialRadiusSlider.input(() => {
    if (ball.movementType === 'Spiral') {
      ball.initialRadius = initialRadiusSlider.value();
      ball.radiusOrbit = ball.initialRadius;
    }
  });
  
  createElement('label', 'Spiral Rate:').parent(orbitDiv);
  let spiralRateSlider = createSlider(-2, 2, ball.spiralRate, 0.1);
  spiralRateSlider.parent(orbitDiv);
  spiralRateSlider.input(() => {
    if (ball.movementType === 'Spiral') {
      ball.spiralRate = spiralRateSlider.value();
    }
  });
  
  createElement('label', 'Angular Speed:').parent(orbitDiv);
  let angularSpeedSlider = createSlider(0.01, 0.1, ball.angularSpeed, 0.005);
  angularSpeedSlider.parent(orbitDiv);
  angularSpeedSlider.input(() => {
    if (ball.movementType !== 'Direct') {
      ball.angularSpeed = angularSpeedSlider.value();
    }
  });
  
  controlElements[index] = controlElements[index] || {};
  controlElements[index].orbitDiv = orbitDiv;
  controlElements[index].centerXSlider = centerXSlider;
  controlElements[index].centerYSlider = centerYSlider;
  controlElements[index].ellipseWidthSlider = ellipseWidthSlider;
  controlElements[index].ellipseHeightSlider = ellipseHeightSlider;
  controlElements[index].ellipseAngleSlider = ellipseAngleSlider;
  controlElements[index].initialRadiusSlider = initialRadiusSlider;
  controlElements[index].spiralRateSlider = spiralRateSlider;
  controlElements[index].angularSpeedSlider = angularSpeedSlider;
}

function updateMovementControls(index) {
  console.log(`Updating movement controls for ball ${index}`);
  let ball = balls[index];
  let controls = controlElements[index];
  if (!controls) return;
  
  let orbitDiv = controls.orbitDiv;
  if (!orbitDiv) return;
  
  let sliders = [
    controls.centerXSlider,
    controls.centerYSlider,
    controls.ellipseWidthSlider,
    controls.ellipseHeightSlider,
    controls.ellipseAngleSlider,
    controls.initialRadiusSlider,
    controls.spiralRateSlider,
    controls.angularSpeedSlider
  ];
  
  if (ball.movementType === 'Direct') {
    sliders.forEach(slider => {
      if (slider) slider.elt.disabled = true;
    });
    controls.speedXSlider.elt.disabled = !ball.combinedVelocity;
    controls.speedYSlider.elt.disabled = !ball.combinedVelocity;
    controls.magSlider.elt.disabled = !ball.combinedVelocity;
    controls.magInput.elt.disabled = !ball.combinedVelocity;
    controls.angleSlider.elt.disabled = !ball.combinedVelocity;
    controls.angleInput.elt.disabled = !ball.combinedVelocity;
  } else {
    sliders.forEach(slider => {
      if (slider) slider.elt.disabled = false;
    });
    controls.speedXSlider.elt.disabled = true;
    controls.speedYSlider.elt.disabled = true;
    controls.magSlider.elt.disabled = true;
    controls.magInput.elt.disabled = true;
    controls.angleSlider.elt.disabled = true;
    controls.angleInput.elt.disabled = true;
    
    if (ball.movementType === 'Circle') {
      controls.initialRadiusSlider.elt.disabled = true;
      controls.spiralRateSlider.elt.disabled = true;
    } else if (ball.movementType === 'Spiral') {
      controls.ellipseWidthSlider.elt.disabled = true;
      controls.ellipseHeightSlider.elt.disabled = true;
      controls.ellipseAngleSlider.elt.disabled = true;
    }
  }
}

function updateVelocityControls(index) {
  console.log(`Updating velocity controls for ball ${index}`);
  let ball = balls[index];
  let controls = controlElements[index];
  if (!controls) return;
  
  controls.speedXSlider.value(ball.speedX);
  controls.speedYSlider.value(ball.speedY);
  controls.magSlider.value(ball.speedMagnitude);
  controls.magInput.value(ball.speedMagnitude.toFixed(2));
  controls.magValue.html(ball.speedMagnitude.toFixed(2));
  controls.angleSlider.value(ball.speedAngle);
  controls.angleInput.value(ball.speedAngle.toFixed(0));
  controls.angleValue.html(ball.speedAngle.toFixed(0));
}

function updateAllFrequencyLabels() {
  console.log("Updating all frequency labels...");
  for (let i = 0; i < controlElements.length; i++) {
    if (controlElements[i]?.freqLabel) {
      controlElements[i].freqLabel.html(
        ballFrequencyRanges[i] 
          ? `Frequency Range: ${ballFrequencyRanges[i].range}`
          : 'Frequency Range: Not assigned'
      );
    }
  }
}

function colorToHex(color) {
  let r = Math.floor(red(color));
  let g = Math.floor(green(color));
  let b = Math.floor(blue(color));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}