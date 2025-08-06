function updateBallPositions() {
  if (!isMoving) return;
  
  console.log("Updating ball positions...");
  for (let ball of balls) {
    switch (ball.movementType) {
      case 'Direct':
        ball.x += ball.speedX;
        ball.y += ball.speedY;
        ball.speedX *= ball.friction;
        ball.speedY *= ball.friction;
        handleWallCollisions(ball);
        break;
        
      case 'Circle':
        ball.angle += ball.angularSpeed;
        let theta = ball.ellipseAngle * PI / 180;
        ball.x = ball.centerX + ball.ellipseWidth * cos(ball.angle) * cos(theta) - ball.ellipseHeight * sin(ball.angle) * sin(theta);
        ball.y = ball.centerY + ball.ellipseWidth * cos(ball.angle) * sin(theta) + ball.ellipseHeight * sin(ball.angle) * cos(theta);
        console.log(`Ball at (${ball.x.toFixed(2)}, ${ball.y.toFixed(2)}) moving in circle`);
        break;
        
      case 'Spiral':
        ball.angle += ball.angularSpeed;
        ball.radiusOrbit += ball.spiralRate;
        if (ball.radiusOrbit < 20 || ball.radiusOrbit > 150) {
          ball.spiralRate *= -1;
        }
        ball.x = ball.centerX + ball.radiusOrbit * cos(ball.angle);
        ball.y = ball.centerY + ball.radiusOrbit * sin(ball.angle);
        console.log(`Ball at (${ball.x.toFixed(2)}, ${ball.y.toFixed(2)}) moving in spiral`);
        break;
    }
    // Проверка на валидность координат
    if (!isFinite(ball.x) || !isFinite(ball.y)) {
      console.warn(`Invalid position for ball, resetting to center.`);
      ball.x = frameWidth / 2;
      ball.y = frameHeight / 2;
      ball.speedX = random(-5, 5);
      ball.speedY = random(-5, 5);
      updateSpeedFromPolar(ball);
    }
  }
}

function handleWallCollisions(ball) {
  if (ball.movementType !== 'Direct') return;
  
  // Обработка столкновений со стенами
  if (ball.x + ball.radius > frameWidth) {
    ball.x = frameWidth - ball.radius;
    ball.speedX = -abs(ball.speedX);
    console.log(`Ball hit right wall: x=${ball.x.toFixed(2)}, speedX=${ball.speedX.toFixed(2)}`);
  } else if (ball.x - ball.radius < 0) {
    ball.x = ball.radius;
    ball.speedX = abs(ball.speedX);
    console.log(`Ball hit left wall: x=${ball.x.toFixed(2)}, speedX=${ball.speedX.toFixed(2)}`);
  }
  
  if (ball.y + ball.radius > frameHeight) {
    ball.y = frameHeight - ball.radius;
    ball.speedY = -abs(ball.speedY);
    console.log(`Ball hit bottom wall: y=${ball.y.toFixed(2)}, speedY=${ball.speedY.toFixed(2)}`);
  } else if (ball.y - ball.radius < 0) {
    ball.y = ball.radius;
    ball.speedY = abs(ball.speedY);
    console.log(`Ball hit top wall: y=${ball.y.toFixed(2)}, speedY=${ball.speedY.toFixed(2)}`);
  }
  
  // Предотвращаем застревание
  if (abs(ball.speedX) < 0.5 && abs(ball.speedY) < 0.5) {
    ball.speedX = random(-5, 5);
    ball.speedY = random(-5, 5);
    updateSpeedFromPolar(ball);
    console.log(`Ball at (${ball.x.toFixed(2)}, ${ball.y.toFixed(2)}) was stuck, applied speed: (${ball.speedX.toFixed(2)}, ${ball.speedY.toFixed(2)})`);
  }
}

function handleCollisions() {
  for (let i = 0; i < balls.length; i++) {
    if (balls[i].movementType === 'Direct') {
      for (let j = i + 1; j < balls.length; j++) {
        if (balls[j].movementType === 'Direct') {
          handleBallCollision(balls[i], balls[j]);
        }
      }
    }
  }
}

function handleBallCollision(ball1, ball2) {
  let dx = ball2.x - ball1.x;
  let dy = ball2.y - ball1.y;
  let distance = sqrt(dx * dx + dy * dy);
  let minDistance = ball1.radius + ball2.radius;
  
  if (distance < minDistance && distance > 0) {
    let overlap = minDistance - distance;
    let angle = atan2(dy, dx);
    let pushX = cos(angle) * overlap / 2;
    let pushY = sin(angle) * overlap / 2;
    
    ball1.x -= pushX;
    ball1.y -= pushY;
    ball2.x += pushX;
    ball2.y += pushY;
    
    let normalX = dx / distance;
    let normalY = dy / distance;
    let tangentX = -normalY;
    let tangentY = normalX;
    
    let v1n = ball1.speedX * normalX + ball1.speedY * normalY;
    let v1t = ball1.speedX * tangentX + ball1.speedY * tangentY;
    let v2n = ball2.speedX * normalX + ball2.speedY * normalY;
    let v2t = ball2.speedX * tangentX + ball2.speedY * tangentY;
    
    ball1.speedX = v2n * normalX + v1t * tangentX;
    ball1.speedY = v2n * normalY + v1t * tangentY;
    ball2.speedX = v1n * normalX + v2t * tangentX;
    ball2.speedY = v1n * normalY + v2t * tangentY;
    console.log(`Collision between ball1 at (${ball1.x.toFixed(2)}, ${ball1.y.toFixed(2)}) and ball2 at (${ball2.x.toFixed(2)}, ${ball2.y.toFixed(2)})`);
  }
}

function updateSpeedFromPolar(ball) {
  if (ball.movementType !== 'Direct') return;
  
  let angleRad = ball.speedAngle * PI / 180;
  ball.speedX = ball.speedMagnitude * cos(angleRad);
  ball.speedY = ball.speedMagnitude * sin(angleRad);
  
  if (!isFinite(ball.speedX) || !isFinite(ball.speedY)) {
    console.warn(`Invalid speed for ball: speedX=${ball.speedX}, speedY=${ball.speedY}, resetting.`);
    ball.speedX = random(-5, 5);
    ball.speedY = random(-5, 5);
    ball.speedMagnitude = 5;
    ball.baseSpeedMagnitude = 5;
    ball.speedAngle = atan2(ball.speedY, ball.speedX) * 180 / PI;
  }
}

function syncSpeedWithMovementType(ball) {
  switch (ball.movementType) {
    case 'Direct':
      updateSpeedFromPolar(ball);
      break;
    case 'Circle':
    case 'Spiral':
      ball.angularSpeed = map(ball.speedMagnitude, 0, 10, 0.01, 0.1);
      break;
  }
}

function applyFFTToBalls() {
  // Удаляем влияние FFT на скорость, оставляем только синхронизацию UI
  for (let i = 0; i < balls.length; i++) {
    let ball = balls[i];
    ball.speedMagnitude = ball.baseSpeedMagnitude || 5;
    syncSpeedWithMovementType(ball);
    if (selectedBallIndex === i && controlElements[i]) {
      controlElements[i].magSlider?.value(ball.speedMagnitude);
      controlElements[i].magInput?.value(ball.speedMagnitude.toFixed(2));
      controlElements[i].magValue?.html(ball.speedMagnitude.toFixed(2));
    }
    console.log(`Ball ${i}: speedMagnitude=${ball.speedMagnitude.toFixed(2)}`);
  }
}