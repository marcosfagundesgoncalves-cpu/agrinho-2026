////////////////////////////////////////////////////////
// AGRO FORTE - FUTURO SUSTENTÁVEL
////////////////////////////////////////////////////////

const GRID_COLS = 10;
const GRID_ROWS = 6;

const TILE = 95;

let farm = [];

let money = 0;
let nature = 100;
let energy = 100;
let level = 1;

let particles = [];
let ecoItems = [];
let clouds = [];

let gameOver = false;

////////////////////////////////////////////////////////
// TILE
////////////////////////////////////////////////////////

class FarmTile{

  constructor(x,y){

    this.x = x;
    this.y = y;

    this.state = "empty";

    this.growth = 0;

    this.water = 100;

    this.pollution = 0;

    this.anim = random(999);
  }

  update(){

    this.anim += 0.02;

    if(this.state === "growing"){

      this.growth += 0.08 + level * 0.01;

      this.water -= 0.04;

      energy -= 0.02;

      if(this.growth >= 100){

        this.state = "ready";
      }

      if(this.water <= 20){

        this.growth -= 0.03;
      }
    }

    this.pollution *= 0.996;
  }

  draw(){

    let px = this.x * TILE + 420;
    let py = this.y * TILE + 90;

    ////////////////////////////////////////////////////
    // SOLO
    ////////////////////////////////////////////////////

    noStroke();

    fill(99, 58, 29);

    rect(px, py, TILE - 8, TILE - 8, 18);

    fill(77, 124, 15);

    rect(px, py, TILE - 8, 18, 18,18,0,0);

    ////////////////////////////////////////////////////
    // GRAMA ANIMADA
    ////////////////////////////////////////////////////

    for(let i=0;i<5;i++){

      fill(90,180,90);

      let sway = sin(frameCount * 0.05 + i + this.anim) * 3;

      rect(
        px + 15 + i*12 + sway,
        py + 5,
        3,
        10,
        2
      );
    }

    ////////////////////////////////////////////////////
    // CULTURA
    ////////////////////////////////////////////////////

    if(this.state === "growing"){

      let h = map(this.growth,0,100,10,65);

      fill(34,139,34);

      rect(px + 40, py + 70 - h, 10, h, 8);

      fill(120,255,120);

      ellipse(
        px + 45,
        py + 65 - h,
        22 + sin(frameCount*0.1)*2
      );
    }

    ////////////////////////////////////////////////////
    // PRONTO
    ////////////////////////////////////////////////////

    if(this.state === "ready"){

      for(let i=0;i<7;i++){

        fill(255,220,0);

        ellipse(
          px + 18 + i*8,
          py + 40 + sin(frameCount*0.08+i)*2,
          10
        );
      }

      fill(60,170,60);

      rect(px+42, py+45, 7, 30);
    }

    ////////////////////////////////////////////////////
    // POLUIÇÃO
    ////////////////////////////////////////////////////

    if(this.pollution > 5){

      fill(60,60,60,120);

      ellipse(
        px+45,
        py+15,
        this.pollution
      );
    }

    ////////////////////////////////////////////////////
    // ÁGUA
    ////////////////////////////////////////////////////

    fill(0,150,255,120);

    rect(
      px,
      py + TILE - 14,
      map(this.water,0,100,0,TILE-8),
      8,
      0,0,10,10
    );
  }

  clicked(mx,my){

    let px = this.x * TILE + 420;
    let py = this.y * TILE + 90;

    return (
      mx > px &&
      mx < px + TILE - 8 &&
      my > py &&
      my < py + TILE - 8
    );
  }
}

////////////////////////////////////////////////////////
// PARTÍCULAS
////////////////////////////////////////////////////////

class Particle{

  constructor(x,y,c){

    this.x = x;
    this.y = y;

    this.vx = random(-1,1);
    this.vy = random(-3,-1);

    this.alpha = 255;

    this.size = random(4,12);

    this.c = c;
  }

  update(){

    this.x += this.vx;
    this.y += this.vy;

    this.alpha -= 4;
  }

  draw(){

    noStroke();

    fill(
      red(this.c),
      green(this.c),
      blue(this.c),
      this.alpha
    );

    ellipse(this.x,this.y,this.size);
  }
}

////////////////////////////////////////////////////////
// ENERGIA SUSTENTÁVEL
////////////////////////////////////////////////////////

class EcoItem{

  constructor(){

    this.x = random(450,width-100);

    this.y = random(100,height-100);

    this.angle = random(TWO_PI);

    this.type = random([
      "solar",
      "water",
      "wind"
    ]);
  }

  update(){

    this.angle += 0.05;
  }

  draw(){

    let fy = sin(this.angle) * 10;

    push();

    translate(this.x,this.y+fy);

    noStroke();

    if(this.type === "solar"){

      fill(255,220,0);

      ellipse(0,0,35);

      fill(255);

      ellipse(0,0,10);
    }

    if(this.type === "water"){

      fill(0,180,255);

      ellipse(0,0,32);

      fill(255);

      ellipse(0,-5,8);
    }

    if(this.type === "wind"){

      fill(220);

      ellipse(0,0,30);

      fill(255);

      rect(-2,-18,4,36);
    }

    pop();
  }

  clicked(mx,my){

    return dist(mx,my,this.x,this.y) < 25;
  }
}

////////////////////////////////////////////////////////
// CLOUDS
////////////////////////////////////////////////////////

class Cloud{

  constructor(){

    this.x = random(width);

    this.y = random(40,200);

    this.speed = random(0.2,0.6);

    this.size = random(80,180);
  }

  update(){

    this.x += this.speed;

    if(this.x > width + 100){

      this.x = -200;
    }
  }

  draw(){

    fill(255,180);

    ellipse(this.x,this.y,this.size);

    ellipse(this.x+40,this.y+10,this.size*0.8);

    ellipse(this.x-40,this.y+10,this.size*0.7);
  }
}

////////////////////////////////////////////////////////
// SETUP
////////////////////////////////////////////////////////

function setup(){

  createCanvas(windowWidth, windowHeight);

  initializeFarm();

  //////////////////////////////////////////////////////
  // NUVENS
  //////////////////////////////////////////////////////

  for(let i=0;i<8;i++){

    clouds.push(new Cloud());
  }

  //////////////////////////////////////////////////////
  // ITENS
  //////////////////////////////////////////////////////

  setInterval(()=>{

    if(!gameOver){

      ecoItems.push(new EcoItem());
    }

  }, 4000);
}

////////////////////////////////////////////////////////
// MAPA
////////////////////////////////////////////////////////

function initializeFarm(){

  farm = [];

  for(let y=0;y<GRID_ROWS;y++){

    let row = [];

    for(let x=0;x<GRID_COLS;x++){

      row.push(new FarmTile(x,y));
    }

    farm.push(row);
  }
}

////////////////////////////////////////////////////////
// DRAW
////////////////////////////////////////////////////////

function draw(){

  background(120,210,255);

  drawWorld();

  if(gameOver) return;

  //////////////////////////////////////////////////////
  // TILES
  //////////////////////////////////////////////////////

  for(let row of farm){

    for(let tile of row){

      tile.update();

      tile.draw();
    }
  }

  //////////////////////////////////////////////////////
  // PARTÍCULAS
  //////////////////////////////////////////////////////

  for(let i=particles.length-1;i>=0;i--){

    particles[i].update();

    particles[i].draw();

    if(particles[i].alpha <= 0){

      particles.splice(i,1);
    }
  }

  //////////////////////////////////////////////////////
  // ITENS ECOLÓGICOS
  //////////////////////////////////////////////////////

  for(let i=ecoItems.length-1;i>=0;i--){

    ecoItems[i].update();

    ecoItems[i].draw();
  }

  //////////////////////////////////////////////////////
  // ECONOMIA
  //////////////////////////////////////////////////////

  money += 0.02 * level;

  //////////////////////////////////////////////////////
  // DEGRADAÇÃO NATURAL
  //////////////////////////////////////////////////////

  nature -= 0.003;

  if(energy <= 0){

    nature -= 0.03;
  }

  //////////////////////////////////////////////////////
  // LIMITE
  //////////////////////////////////////////////////////

  energy = constrain(energy,0,100);

  nature = constrain(nature,0,100);

  //////////////////////////////////////////////////////
  // LEVEL
  //////////////////////////////////////////////////////

  level = floor(money / 120) + 1;

  updateUI();

  checkGameOver();
}

////////////////////////////////////////////////////////
// MUNDO
////////////////////////////////////////////////////////

function drawWorld(){

  //////////////////////////////////////////////////////
  // CÉU
  //////////////////////////////////////////////////////

  for(let i=0;i<height;i++){

    let inter = map(i,0,height,0,1);

    let c = lerpColor(
      color(120,210,255),
      color(200,255,220),
      inter
    );

    stroke(c);

    line(0,i,width,i);
  }

  //////////////////////////////////////////////////////
  // SOL
  //////////////////////////////////////////////////////

  noStroke();

  fill(255,220,0,180);

  ellipse(width-150,120,130);

  //////////////////////////////////////////////////////
  // NUVENS
  //////////////////////////////////////////////////////

  for(let c of clouds){

    c.update();

    c.draw();
  }

  //////////////////////////////////////////////////////
  // MONTANHAS
  //////////////////////////////////////////////////////

  fill(70,120,90);

  triangle(0,height,300,220,600,height);

  triangle(400,height,900,180,1400,height);

  //////////////////////////////////////////////////////
  // CHÃO
  //////////////////////////////////////////////////////

  fill(76,153,0);

  rect(0,height-140,width,140);
}

////////////////////////////////////////////////////////
// MOUSE
////////////////////////////////////////////////////////

function mousePressed(){

  if(gameOver) return;

  //////////////////////////////////////////////////////
  // ECO ITEMS
  //////////////////////////////////////////////////////

  for(let i=ecoItems.length-1;i>=0;i--){

    if(ecoItems[i].clicked(mouseX,mouseY)){

      energy += 15;

      nature += 4;

      money += 8;

      for(let p=0;p<12;p++){

        particles.push(
          new Particle(
            ecoItems[i].x,
            ecoItems[i].y,
            color(0,255,120)
          )
        );
      }

      ecoItems.splice(i,1);

      return;
    }
  }

  //////////////////////////////////////////////////////
  // TILES
  //////////////////////////////////////////////////////

  for(let row of farm){

    for(let tile of row){

      if(tile.clicked(mouseX,mouseY)){

        //////////////////////////////////////////////////
        // PLANTAR
        //////////////////////////////////////////////////

        if(tile.state === "empty"){

          tile.state = "growing";

          tile.growth = 0;

          tile.water = 100;

          tile.pollution += 15;

          energy -= 4;

          nature -= 0.8;

          for(let p=0;p<8;p++){

            particles.push(
              new Particle(
                mouseX,
                mouseY,
                color(120,255,120)
              )
            );
          }
        }

        //////////////////////////////////////////////////
        // COLHER
        //////////////////////////////////////////////////

        else if(tile.state === "ready"){

          let reward = floor(random(18,32));

          money += reward;

          nature += 0.5;

          tile.state = "empty";

          tile.growth = 0;

          for(let p=0;p<15;p++){

            particles.push(
              new Particle(
                mouseX,
                mouseY,
                color(255,220,0)
              )
            );
          }
        }
      }
    }
  }
}

////////////////////////////////////////////////////////
// UI
////////////////////////////////////////////////////////

function updateUI(){

  document.getElementById("money").innerText =
  floor(money);

  document.getElementById("nature").innerText =
  floor(nature) + "%";

  document.getElementById("energy").innerText =
  floor(energy) + "%";

  document.getElementById("level").innerText =
  level;
}

////////////////////////////////////////////////////////
// GAME OVER
////////////////////////////////////////////////////////

function checkGameOver(){

  if(nature <= 0){

    gameOver = true;

    document.getElementById("gameOver").style.display =
    "flex";

    document.getElementById("finalScore").innerHTML = `
      Você destruiu o equilíbrio ambiental.<br><br>
      Produção total: <b>${floor(money)}</b><br>
      Nível alcançado: <b>${level}</b>
    `;
  }
}

////////////////////////////////////////////////////////
// RESTART
////////////////////////////////////////////////////////

function restartGame(){

  money = 0;

  nature = 100;

  energy = 100;

  level = 1;

  particles = [];

  ecoItems = [];

  gameOver = false;

  initializeFarm();

  document.getElementById("gameOver").style.display =
  "none";
}

////////////////////////////////////////////////////////
// RESIZE
////////////////////////////////////////////////////////

function windowResized(){

  resizeCanvas(windowWidth, windowHeight);
}