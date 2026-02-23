// Minecraft Painting Kiosk - Art Institute of Chicago

let grid = [];
let gridSize = 32;
let cellSize;
let selectedColor;
let isDrawing = false;
let showGrid = true;

// iPad scaling
let cnv;
const BASE_W = 1200;
const BASE_H = 800;


let lastCellX = null;
let lastCellY = null;
let drawingOnGrid = false;

let colorPalette = [
  '#000000', '#222222', '#555555', '#888888', '#CCCCCC', '#FFFFFF',
  '#F5E6D3', '#DEB887', '#C68642', '#8B4513', '#5C4033', '#FF0000', 
  '#FF4D4D', '#800000', '#CC5500', '#FF6600', '#FF8800', '#FFA500',
  '#FFD27F', '#FFFF99', '#FFFF00', '#FFD700', '#E6C200', '#7CFC00',
  '#00FF00', '#32CD32', '#008000', '#006400', '#008080', '#5F9EA0',
  '#20B2AA', '#87CEEB', '#40E0D0', '#00FFFF', '#1E90FF', '#0000FF',
  '#000080', '#4169E1', '#8000FF', '#8A2BE2', '#4B0082', '#9400D3',
  '#DA70D6', '#FF00FF', '#FF69B4', '#FF1493', '#C71585', '#FFC0CB'
];

function setup() {
  cnv = createCanvas(BASE_W, BASE_H);

  fitCanvasToScreen();

  cnv.elt.style.touchAction = 'none';
  ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(evt => {
    cnv.elt.addEventListener(evt, (e) => e.preventDefault(), { passive: false });
  });

  let availableWidth = width - 300;
  let availableHeight = height - 100;
  cellSize = min(availableWidth, availableHeight) / gridSize;

  for (let x = 0; x < gridSize; x++) {
    grid[x] = [];
    for (let y = 0; y < gridSize; y++) {
      grid[x][y] = '#FFFFFF';
    }
  }

  selectedColor = colorPalette[0];

  textAlign(CENTER, CENTER);
  textSize(16);

  setupPointerHandlers();
}

function draw() {
  background('#DBDBDB');

  drawTitle();
  drawGrid();
  drawColorPalette();
  drawInstructions();
  drawControls();

  // Desktop continuous draw
  if (isDrawing && mouseIsPressed) {
    paintAtPoint(mouseX, mouseY);
  }
}

function windowResized() {
  fitCanvasToScreen();
}

//Fit canvas element to screen
function fitCanvasToScreen() {
  const margin = 10;
  const availW = windowWidth - margin * 2;
  const availH = windowHeight - margin * 2;

  const scale = Math.min(availW / BASE_W, availH / BASE_H);
  const displayW = Math.floor(BASE_W * scale);
  const displayH = Math.floor(BASE_H * scale);

  cnv.elt.style.width = displayW + 'px';
  cnv.elt.style.height = displayH + 'px';

  cnv.position((windowWidth - displayW) / 2, (windowHeight - displayH) / 2);
}

//UI
function drawTitle() {
  fill(0);
  textAlign(LEFT);
  textSize(24);
  textStyle(BOLD);
  text("MINECRAFT PAINTING CREATOR", width / 25, 30);

  textStyle(NORMAL);
  textSize(16);
  text("Create your 32x32 pixel masterpiece!", width / 25, 55);
  
  }

function drawGrid() {
  let startX = 50;
  let startY = 80;

  noStroke();
  for (let x = 0; x < gridSize; x++) {
    for (let y = 0; y < gridSize; y++) {
      fill(grid[x][y]);
      rect(startX + x * cellSize, startY + y * cellSize, cellSize, cellSize);
    }
  }

  if (showGrid) {
    stroke(100);
    strokeWeight(1);

    for (let x = 0; x <= gridSize; x++) {
      line(startX + x * cellSize, startY,
           startX + x * cellSize, startY + gridSize * cellSize);
    }

    for (let y = 0; y <= gridSize; y++) {
      line(startX, startY + y * cellSize,
           startX + gridSize * cellSize, startY + y * cellSize);
    }
  }

  stroke(0);
  strokeWeight(3);
  noFill();
  rect(startX, startY, gridSize * cellSize, gridSize * cellSize);

  noStroke();
}

function drawColorPalette() {
  let paletteX = 50 + gridSize * cellSize + 30;
  let paletteY = 80;
  let colorSize = 35;
  let cols = 6;

  fill(0);
  textAlign(LEFT, CENTER);
  textSize(18);
  textStyle(BOLD);
  text("COLOR PALETTE", paletteX, paletteY - 30);
  textStyle(NORMAL);

  for (let i = 0; i < colorPalette.length; i++) {
    let x = paletteX + (i % cols) * (colorSize + 5);
    let y = paletteY + floor(i / cols) * (colorSize + 5);

    fill(colorPalette[i]);
    rect(x, y, colorSize, colorSize);

    if (colorPalette[i] === selectedColor) {
      noFill();
      stroke('#000000');
      strokeWeight(3);
      rect(x - 2, y - 2, colorSize + 4, colorSize + 4);
      noStroke();
    }
  }
}

function drawInstructions() {
  let instructX = 50 + gridSize * cellSize + 30;
  let instructY = 425;

  fill('#000000');
  textAlign(LEFT, TOP);
  textSize(14);

  text("HOW TO USE:", instructX, instructY);
  text("• Click colors to select", instructX, instructY + 25);
  text("• Click and drag to paint", instructX, instructY + 45);
  text("• Press 'G' to toggle grid", instructX, instructY + 65);
  text("• Press 'C' to clear canvas", instructX, instructY + 85);
  text("• Press 'S' to save image", instructX, instructY + 105);
}

function drawControls() {
  let controlX = 50 + gridSize * cellSize + 30;
  let controlY = 580;

  fill(180, 50, 50);
  rect(controlX, controlY, 100, 40, 5);
  fill(255);
  textAlign(CENTER, CENTER);
  text("CLEAR", controlX + 50, controlY + 20);

  fill(50, 150, 50);
  rect(controlX + 110, controlY, 100, 40, 5);
  fill(255);
  text("SAVE", controlX + 160, controlY + 20);

  fill(showGrid ? 100 : 60);
  rect(controlX, controlY + 50, 100, 40, 5);
  fill(255);
  text("GRID: " + (showGrid ? "ON" : "OFF"), controlX + 50, controlY + 70);
}

//Helpers
function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function isInGrid(px, py) {
  return (
    px >= 50 && px < 50 + gridSize * cellSize &&
    py >= 80 && py < 80 + gridSize * cellSize
  );
}

function getCellFromPointClamped(px, py) {
  const startX = 50;
  const startY = 80;
  const endX = startX + gridSize * cellSize;
  const endY = startY + gridSize * cellSize;
  
  const cxp = clamp(px, startX + 0.0001, endX - 0.0001);
  const cyp = clamp(py, startY + 0.0001, endY - 0.0001);

  const cx = floor((cxp - startX) / cellSize);
  const cy = floor((cyp - startY) / cellSize);

  return { cx, cy };
}

//prevents skipping
function paintLineCells(x0, y0, x1, y1) {
  let dx = Math.abs(x1 - x0);
  let dy = Math.abs(y1 - y0);
  let sx = x0 < x1 ? 1 : -1;
  let sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;

  while (true) {
    grid[x0][y0] = selectedColor;
    if (x0 === x1 && y0 === y1) break;

    let e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x0 += sx; }
    if (e2 <  dx) { err += dx; y0 += sy; }
  }
}

function paintAtPoint(px, py) {
  const { cx, cy } = getCellFromPointClamped(px, py);

  if (lastCellX === cx && lastCellY === cy) return;

  if (lastCellX === null || lastCellY === null) {
    grid[cx][cy] = selectedColor;
    lastCellX = cx;
    lastCellY = cy;
    return;
  }

  paintLineCells(lastCellX, lastCellY, cx, cy);
  lastCellX = cx;
  lastCellY = cy;
}

function pickColorAt(px, py) {
  let paletteX = 50 + gridSize * cellSize + 30;
  let paletteY = 80;
  let colorSize = 35;
  let cols = 6;

  for (let i = 0; i < colorPalette.length; i++) {
    let x = paletteX + (i % cols) * (colorSize + 5);
    let y = paletteY + floor(i / cols) * (colorSize + 5);

    if (px >= x && px < x + colorSize && py >= y && py < y + colorSize) {
      selectedColor = colorPalette[i];
      return true;
    }
  }
  return false;
}

function handleButtonsAt(px, py) {
  let controlX = 50 + gridSize * cellSize + 30;
  let controlY = 580;

  if (px >= controlX && px < controlX + 100 &&
      py >= controlY && py < controlY + 40) {
    clearCanvas();
  }

  if (px >= controlX + 110 && px < controlX + 210 &&
      py >= controlY && py < controlY + 40) {
    saveArtwork();
  }

  if (px >= controlX && px < controlX + 100 &&
      py >= controlY + 50 && py < controlY + 90) {
    showGrid = !showGrid;
  }
}

function keyPressed() {
  if (key === 'c' || key === 'C') clearCanvas();
  else if (key === 'g' || key === 'G') showGrid = !showGrid;
  else if (key === 's' || key === 'S') saveArtwork();
}

function clearCanvas() {
  for (let x = 0; x < gridSize; x++) {
    for (let y = 0; y < gridSize; y++) {
      grid[x][y] = '#FFFFFF';
    }
  }
}

function saveArtwork() {
  let pg = createGraphics(gridSize, gridSize);
  pg.noStroke();

  for (let x = 0; x < gridSize; x++) {
    for (let y = 0; y < gridSize; y++) {
      pg.fill(grid[x][y]);
      pg.rect(x, y, 1, 1);
    }
  }

  let timestamp = year() + "" + month() + "" + day() + "" + hour() + "" + minute();
  save(pg, 'minecraft_painting_' + timestamp + '.png');
  console.log("Artwork saved!");
  
  // Store image data in localStorage
  let imageData = pg.canvas.toDataURL('image/png');
  console.log('Image data length:', imageData.length);
  localStorage.setItem('savedImage', imageData);
  console.log('Stored in localStorage');
  
  window.location.href = 'saving.html';


}


// Convert coords into canvas correctly even when scaled
function canvasPointFromEvent(e) {
  const rect = cnv.elt.getBoundingClientRect();

  const scaleX = width / rect.width;
  const scaleY = height / rect.height;

  const x = (e.clientX - rect.left) * scaleX;
  const y = (e.clientY - rect.top) * scaleY;

  return { x, y };
}

function setupPointerHandlers() {
  cnv.elt.addEventListener('pointerdown', (e) => {
    const p = canvasPointFromEvent(e);

    // start drawing
    if (isInGrid(p.x, p.y)) {
      e.preventDefault();
      cnv.elt.setPointerCapture(e.pointerId);

      drawingOnGrid = true;
      isDrawing = true;
      lastCellX = null;
      lastCellY = null;

      paintAtPoint(p.x, p.y);
      return;
    }

    drawingOnGrid = false;

    if (pickColorAt(p.x, p.y)) {
      e.preventDefault();
      return;
    }

    handleButtonsAt(p.x, p.y);
  }, { passive: false });

  cnv.elt.addEventListener('pointermove', (e) => {
    const p = canvasPointFromEvent(e);

    if (drawingOnGrid && isDrawing) {
      e.preventDefault();
      paintAtPoint(p.x, p.y);
      return;
    }
  }, { passive: false });

  cnv.elt.addEventListener('pointerrawupdate', (e) => {
    if (!drawingOnGrid || !isDrawing) return;
    const p = canvasPointFromEvent(e);
    e.preventDefault();
    paintAtPoint(p.x, p.y);
  }, { passive: false });

  function endPointer(e) {
    if (drawingOnGrid) e.preventDefault();
    drawingOnGrid = false;
    isDrawing = false;
    lastCellX = null;
    lastCellY = null;
  }

  cnv.elt.addEventListener('pointerup', endPointer, { passive: false });
  cnv.elt.addEventListener('pointercancel', endPointer, { passive: false });
}