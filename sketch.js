let table;
let countries = [];
let hovered = null;

function preload() {
  table = loadTable("press_freedom_10.csv", "csv", "header");
}

function setup() {
  createCanvas(1000, 700);
  textFont("Helvetica Neue");
  textStyle(BOLD);
  textAlign(CENTER, CENTER);
  noStroke();

  for (let r = 0; r < table.getRowCount(); r++) {
    let c = {
      name: table.getString(r, "Country"),
      rank: table.getNum(r, "Rank"),
      score2025: table.getNum(r, "Score2025"),
      score2024: table.getNum(r, "Score2024"),
      political: table.getNum(r, "Political"),
      economic: table.getNum(r, "Economic"),
      legislative: table.getNum(r, "Legislative"),
      social: table.getNum(r, "Social"),
      security: table.getNum(r, "Security"),
      x: 0,
      y: 0,
    };
    countries.push(c);
  }

  assignPositions();
}

function assignPositions() {
  textSize(32);
  for (let c of countries) {
    let valid = false;
    let attempts = 0;
    while (!valid && attempts < 500) {
      c.x = random(100, width - 100);
      c.y = random(100, height - 100);
      let w = textWidth(c.name);
      let h = 32;
      valid = true;

      for (let other of countries) {
        if (other !== c) {
          let ow = textWidth(other.name);
          let oh = 32;
          if (
            abs(c.x - other.x) < (w + ow) / 2 + 10 &&
            abs(c.y - other.y) < (h + oh) / 2 + 10
          ) {
            valid = false;
            break;
          }
        }
      }
      attempts++;
    }
  }
}

function draw() {
  background(255);
  hovered = null;

  let minScore = min(countries.map((c) => c.score2025));
  let maxScore = max(countries.map((c) => c.score2025));

  textSize(32);
  for (let c of countries) {
    let alpha = map(c.score2025, minScore, maxScore, 25, 255);
    fill(255, 0, 0, alpha);
    text(c.name, c.x, c.y);

    let w = textWidth(c.name);
    let h = 32;
    if (
      mouseX > c.x - w / 2 &&
      mouseX < c.x + w / 2 &&
      mouseY > c.y - h / 2 &&
      mouseY < c.y + h / 2
    ) {
      hovered = c;
    }
  }

  drawLegend(minScore, maxScore);

  if (hovered) {
    drawHoverBox(hovered);
  }
}

function drawLegend(minScore, maxScore) {
  push();
  textAlign(LEFT);
  fill(0);
  textSize(14);
  text("Transparency = Press Freedom Score", 20, 30);

  let steps = 5;
  for (let i = 0; i <= steps; i++) {
    let score = lerp(minScore, maxScore, i / steps);
    let a = map(score, minScore, maxScore, 25, 255);
    fill(255, 0, 0, a);
    rect(20 + i * 50, 50, 40, 15);
    fill(0);
    text(nf(score, 1, 1), 20 + i * 50, 75);
  }

  fill(0);
  textSize(12);
  text(`Lowest: ${nf(minScore, 1, 2)} → Highest: ${nf(maxScore, 1, 2)}`, 20, 95);
  pop();
}

function drawHoverBox(c) {
  let boxW = 340;
  let boxH = 250;
  let x = mouseX + 20;
  let y = mouseY + 20;

  // Keep box within canvas bounds
  if (x + boxW > width) x = mouseX - boxW - 20;
  if (y + boxH > height) y = mouseY - boxH - 20;

  // Card background
  noStroke();
  fill(255, 250);
  rect(x, y, boxW, boxH, 10);

  // Light border/shadow
  noFill();
  stroke(230);
  rect(x + 2, y + 2, boxW, boxH, 10);
  noStroke();

  // Text formatting
  fill(0);
  textAlign(LEFT, TOP);

  // Score change calculation
  let scoreChange = c.score2025 - c.score2024;
  let arrowColor = scoreChange > 0 ? color(0, 160, 0) : color(220, 0, 0);
  let arrow = scoreChange > 0 ? "↑" : "↓";

  // Title + arrow
  textSize(16);
  fill(0);
  text(c.name, x + 15, y + 12);
  fill(arrowColor);
  text(arrow, x + 20 + textWidth(c.name) + 8, y + 12);

  // Divider
  stroke(200);
  line(x + 10, y + 35, x + boxW - 10, y + 35);
  noStroke();

  // Section 1: Overall Scores
  textSize(13);
  fill(80);
  text("Overall Scores", x + 15, y + 45);

  fill(0);
  textSize(12);
  text(`Rank: ${c.rank}`, x + 25, y + 63);
  text(`Score 2025: ${c.score2025.toFixed(2)}`, x + 25, y + 80);
  text(`Score 2024: ${c.score2024.toFixed(2)}`, x + 25, y + 97);

  // Section 2: Indicators
  fill(80);
  textSize(13);
  text("Indicators", x + 15, y + 120);

  fill(0);
  textSize(12);
  let lineY = y + 138;
  let gap = 17;
  text(`Political: ${c.political}`, x + 25, lineY);
  text(`Economic: ${c.economic}`, x + 25, lineY + gap);
  text(`Legislative: ${c.legislative}`, x + 25, lineY + gap * 2);
  text(`Social: ${c.social}`, x + 25, lineY + gap * 3);
  text(`Security: ${c.security}`, x + 25, lineY + gap * 4);
}
