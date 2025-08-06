function draw() {
  background(255);
  image(trailCanvas, 0, 0);
  
  if (audioLoaded && audioPlaying) {
    updateFrequencyVisualization();
    updateBallVisuals();
  }
  
  if (isMoving) {
    updateBallPositions();
    handleCollisions();
    drawTrails();
  }
  
  if (showBalls) {
    drawBalls();
  }
  drawOrbitMarkers();
  drawSymmetryLines();
}

function drawTrails() {
  for (let ball of balls) {
    ball.trail.push({x: ball.x, y: ball.y});
    if (ball.trail.length > 1000) ball.trail.shift();
    drawBrushTrail(ball);
  }
}

function drawBrushTrail(ball) {
  if (ball.trail.length === 0) return;
  
  let latest = ball.trail[ball.trail.length - 1];
  let positions = new Set();
  positions.add(JSON.stringify({x: latest.x, y: latest.y}));
  
  if (verticalSymmetry) {
    positions.add(JSON.stringify({x: frameWidth - latest.x, y: latest.y}));
  }
  
  if (horizontalSymmetry) {
    positions.add(JSON.stringify({x: latest.x, y: frameHeight - latest.y}));
  }
  
  if (verticalSymmetry && horizontalSymmetry) {
    positions.add(JSON.stringify({x: frameWidth - latest.x, y: frameHeight - latest.y}));
  }
  
  if (diagonalTLBRSymmetry) {
    positions.add(JSON.stringify({x: latest.y, y: latest.x}));
  }
  
  if (diagonalTRBLSymmetry) {
    positions.add(JSON.stringify({x: frameWidth - latest.y, y: frameWidth - latest.x}));
  }
  
  if (verticalSymmetry && diagonalTLBRSymmetry) {
    let pos = {x: latest.y, y: latest.x};
    positions.add(JSON.stringify({x: frameWidth - pos.x, y: pos.y}));
  }
  if (horizontalSymmetry && diagonalTLBRSymmetry) {
    let pos = {x: latest.y, y: latest.x};
    positions.add(JSON.stringify({x: pos.x, y: frameHeight - pos.y}));
  }
  if (verticalSymmetry && diagonalTRBLSymmetry) {
    let pos = {x: frameWidth - latest.y, y: frameWidth - latest.x};
    positions.add(JSON.stringify({x: frameWidth - pos.x, y: pos.y}));
  }
  if (horizontalSymmetry && diagonalTRBLSymmetry) {
    let pos = {x: frameWidth - latest.y, y: frameWidth - latest.x};
    positions.add(JSON.stringify({x: pos.x, y: frameHeight - pos.y}));
  }
  if (diagonalTLBRSymmetry && diagonalTRBLSymmetry) {
    let pos1 = {x: latest.y, y: latest.x};
    positions.add(JSON.stringify({x: frameWidth - pos1.y, y: frameWidth - pos1.x}));
  }

  trailCanvas.stroke(ball.color);
  trailCanvas.fill(ball.color);
  
  const baseRadius = 30;
  const scaleFactor = ball.radius / baseRadius;
  
  positions.forEach(posStr => {
    let pos = JSON.parse(posStr);
    switch (ball.brushStyle) {
      case 'Round Brush':
        trailCanvas.noStroke();
        trailCanvas.circle(pos.x, pos.y, 4 * scaleFactor);
        break;
        
      case 'Dot Pattern':
        trailCanvas.strokeWeight(2 * scaleFactor);
        for (let i = 0; i < 3; i++) {
          let offsetX = random(-3 * scaleFactor, 3 * scaleFactor);
          let offsetY = random(-3 * scaleFactor, 3 * scaleFactor);
          trailCanvas.point(pos.x + offsetX, pos.y + offsetY);
        }
        break;
        
      case 'Ink Spray':
        trailCanvas.noFill();
        trailCanvas.stroke(red(ball.color), green(ball.color), blue(ball.color), 100);
        for (let i = 0; i < 5; i++) {
          let offsetX = random(-5 * scaleFactor, 5 * scaleFactor);
          let offsetY = random(-5 * scaleFactor, 5 * scaleFactor);
          trailCanvas.ellipse(pos.x + offsetX, pos.y + offsetY, 2 * scaleFactor, 2 * scaleFactor);
        }
        break;
        
      case 'Custom Pattern':
        trailCanvas.noFill();
        trailCanvas.strokeWeight(1 * scaleFactor);
        for (let i = 0; i < 5; i++) {
          let angle = (i * 72) * PI / 180;
          let offsetX = 5 * scaleFactor * cos(angle);
          let offsetY = 5 * scaleFactor * sin(angle);
          trailCanvas.point(pos.x + offsetX, pos.y + offsetY);
        }
        break;
    }
  });
}

function drawBalls() {
  if (showBalls) {
    for (let i = 0; i < balls.length; i++) {
      let ball = balls[i];
      let positions = new Set();
      positions.add(JSON.stringify({x: ball.x, y: ball.y}));
      
      if (verticalSymmetry) {
        positions.add(JSON.stringify({x: frameWidth - ball.x, y: ball.y}));
      }
      
      if (horizontalSymmetry) {
        positions.add(JSON.stringify({x: ball.x, y: frameHeight - ball.y}));
      }
      
      if (verticalSymmetry && horizontalSymmetry) {
        positions.add(JSON.stringify({x: frameWidth - ball.x, y: frameHeight - ball.y}));
      }
      
      if (diagonalTLBRSymmetry) {
        positions.add(JSON.stringify({x: ball.y, y: ball.x}));
      }
      
      if (diagonalTRBLSymmetry) {
        positions.add(JSON.stringify({x: frameWidth - ball.y, y: frameWidth - ball.x}));
      }
      
      if (verticalSymmetry && diagonalTLBRSymmetry) {
        let pos = {x: ball.y, y: ball.x};
        positions.add(JSON.stringify({x: frameWidth - pos.x, y: pos.y}));
      }
      if (horizontalSymmetry && diagonalTLBRSymmetry) {
        let pos = {x: ball.y, y: ball.x};
        positions.add(JSON.stringify({x: pos.x, y: frameHeight - pos.y}));
      }
      if (verticalSymmetry && diagonalTRBLSymmetry) {
        let pos = {x: frameWidth - ball.y, y: frameWidth - ball.x};
        positions.add(JSON.stringify({x: frameWidth - pos.x, y: pos.y}));
      }
      if (horizontalSymmetry && diagonalTRBLSymmetry) {
        let pos = {x: frameWidth - ball.y, y: frameWidth - ball.x};
        positions.add(JSON.stringify({x: pos.x, y: frameHeight - pos.y}));
      }
      if (diagonalTLBRSymmetry && diagonalTRBLSymmetry) {
        let pos1 = {x: ball.y, y: ball.x};
        positions.add(JSON.stringify({x: frameWidth - pos1.y, y: frameWidth - pos1.x}));
      }

      positions.forEach(posStr => {
        let pos = JSON.parse(posStr);
        drawBallAtPosition(ball, pos.x, pos.y, i + 1);
      });
    }
  }
}

function drawBallAtPosition(ball, x, y, number) {
  let frameColor;
  switch (ball.movementType) {
    case 'Direct':
      frameColor = color(0);
      break;
    case 'Circle':
      frameColor = color(255, 0, 0);
      break;
    case 'Spiral':
      frameColor = color(0, 0, 255);
      break;
  }
  stroke(frameColor);
  strokeWeight(2);
  fill(ball.color);
  circle(x, y, ball.radius * 2);
  
  textAlign(CENTER, CENTER);
  textSize(ball.radius * 0.6);
  fill(255);
  text(number, x, y);
  noStroke();
}

function drawOrbitMarkers() {
  strokeWeight(2);
  
  for (let ball of balls) {
    if (ball.movementType === 'Circle' || ball.movementType === 'Spiral') {
      let positions = new Set();
      positions.add(JSON.stringify({x: ball.centerX, y: ball.centerY}));
      
      if (verticalSymmetry) {
        positions.add(JSON.stringify({x: frameWidth - ball.centerX, y: ball.centerY}));
      }
      
      if (horizontalSymmetry) {
        positions.add(JSON.stringify({x: ball.centerX, y: frameHeight - ball.centerY}));
      }
      
      if (verticalSymmetry && horizontalSymmetry) {
        positions.add(JSON.stringify({x: frameWidth - ball.centerX, y: frameHeight - ball.centerY}));
      }
      
      if (diagonalTLBRSymmetry) {
        positions.add(JSON.stringify({x: ball.centerY, y: ball.centerX}));
      }
      
      if (diagonalTRBLSymmetry) {
        positions.add(JSON.stringify({x: frameWidth - ball.centerY, y: frameWidth - ball.centerX}));
      }
      
      positions.forEach(posStr => {
        let pos = JSON.parse(posStr);
        if (ball.movementType === 'Circle') {
          let theta = ball.ellipseAngle * PI / 180;
          stroke(255, 0, 0);
          let majorX1 = pos.x - (ball.ellipseWidth / 2) * cos(theta);
          let majorY1 = pos.y - (ball.ellipseWidth / 2) * sin(theta);
          let majorX2 = pos.x + (ball.ellipseWidth / 2) * cos(theta);
          let majorY2 = pos.y + (ball.ellipseWidth / 2) * sin(theta);
          line(majorX1, majorY1, majorX2, majorY2);
          stroke(0, 0, 255);
          let minorX1 = pos.x + (ball.ellipseHeight / 2) * sin(theta);
          let minorY1 = pos.y - (ball.ellipseHeight / 2) * cos(theta);
          let minorX2 = pos.x - (ball.ellipseHeight / 2) * sin(theta);
          let minorY2 = pos.y + (ball.ellipseHeight / 2) * cos(theta);
          line(minorX1, minorY1, minorX2, minorY2);
          stroke(0);
          point(pos.x, pos.y);
        } else if (ball.movementType === 'Spiral') {
          stroke(255, 0, 0);
          line(pos.x - 5, pos.y, pos.x + 5, pos.y);
          line(pos.x, pos.y - 5, pos.x, pos.y + 5);
        }
      });
    }
  }
  noStroke();
}

function drawSymmetryLines() {
  if (verticalSymmetry) {
    drawingContext.setLineDash([8, 4]);
    stroke(33, 150, 243, 180);
    strokeWeight(2);
    line(frameWidth / 2, 0, frameWidth / 2, frameHeight);
    drawingContext.setLineDash([]);
    noStroke();
  }
  
  if (horizontalSymmetry) {
    drawingContext.setLineDash([8, 4]);
    stroke(33, 150, 243, 180);
    strokeWeight(2);
    line(0, frameHeight / 2, frameWidth, frameHeight / 2);
    drawingContext.setLineDash([]);
    noStroke();
  }
  
  if (diagonalTLBRSymmetry) {
    drawingContext.setLineDash([8, 4]);
    stroke(33, 150, 243, 180);
    strokeWeight(2);
    line(0, 0, frameWidth, frameHeight);
    drawingContext.setLineDash([]);
    noStroke();
  }
  
  if (diagonalTRBLSymmetry) {
    drawingContext.setLineDash([8, 4]);
    stroke(33, 150, 243, 180);
    strokeWeight(2);
    line(frameWidth, 0, 0, frameHeight);
    drawingContext.setLineDash([]);
    noStroke();
  }
}

function startGame() {
  trailCanvas.clear();
  isMoving = true;
  showBalls = true;
  console.log("Game started: isMoving=true, showBalls=true");
}

function continueMovement() {
  isMoving = true;
  showBalls = true;
  console.log("Movement continued: isMoving=true, showBalls=true");
}

function stopMovement() {
  isMoving = false;
  showBalls = false;
  console.log("Movement stopped: isMoving=false, showBalls=false");
}

function resetGame() {
  console.log("Resetting game...");
  trailCanvas.clear();
  balls = [];
  controlElements = [];
  ballControlsDiv.html('');
  selectedBallIndex = -1;
  isMoving = false; // Шары неподвижны
  showBalls = true; // Шары видны, как при старте игры
  let newQuantity = parseInt(quantityInput.elt.value);
  newQuantity = constrain(newQuantity, 1, 10);
  quantityInput.elt.value = newQuantity;
  for (let i = 0; i < newQuantity; i++) {
    createNewBall(i);
  }
  updateFrequencyRanges();
  updateAllFrequencyLabels();
  redraw();
  console.log(`Game reset: ${newQuantity} balls created, isMoving=false, showBalls=true`);
}

function toggleVerticalSymmetry() {
  verticalSymmetry = !verticalSymmetry;
  let btn = select('#vertical-symmetry-btn');
  btn.style('background', verticalSymmetry ? 
    'linear-gradient(45deg, #4CAF50, #45a049)' : 
    'linear-gradient(45deg, #2196F3, #1976D2)');
  console.log(`Vertical symmetry: ${verticalSymmetry}`);
}

function toggleHorizontalSymmetry() {
  horizontalSymmetry = !horizontalSymmetry;
  let btn = select('#horizontal-symmetry-btn');
  btn.style('background', horizontalSymmetry ? 
    'linear-gradient(45deg, #4CAF50, #45a049)' : 
    'linear-gradient(45deg, #2196F3, #1976D2)');
  console.log(`Horizontal symmetry: ${horizontalSymmetry}`);
}

function toggleDiagonalTLBRSymmetry() {
  diagonalTLBRSymmetry = !diagonalTLBRSymmetry;
  let btn = select('#diagonal-tl-br-symmetry-btn');
  btn.style('background', diagonalTLBRSymmetry ? 
    'linear-gradient(45deg, #4CAF50, #45a049)' : 
    'linear-gradient(45deg, #2196F3, #1976D2)');
  console.log(`Diagonal TL-BR symmetry: ${diagonalTLBRSymmetry}`);
}

function toggleDiagonalTRBLSymmetry() {
  diagonalTRBLSymmetry = !diagonalTRBLSymmetry;
  let btn = select('#diagonal-tr-bl-symmetry-btn');
  btn.style('background', diagonalTRBLSymmetry ? 
    'linear-gradient(45deg, #4CAF50, #45a049)' : 
    'linear-gradient(45deg, #2196F3, #1976D2)');
  console.log(`Diagonal TR-BL symmetry: ${diagonalTRBLSymmetry}`);
}

function downloadImage() {
  saveCanvas('game-snapshot', 'png');
  console.log("Image downloaded");
}