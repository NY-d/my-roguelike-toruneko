const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const TILE = 30;
const SIZE = 11;

// 1:壁, 0:床, 2:階段
const map = [
  [1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,1,0,0,0,0,2,1],
  [1,0,0,0,1,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,1],
  [1,1,1,0,1,1,1,1,0,1,1],
  [1,0,0,0,0,0,0,1,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,1,0,0,0,0,0,1],
  [1,0,0,0,1,0,0,0,0,0,1],
  [1,0,0,0,1,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1]
];

let floor = 1;
let player = { x: 2, y: 2, hp: 15, maxHp: 15, atk: 4, hunger: 100, turns: 0 };
let enemies = [{ x: 8, y: 7, hp: 8, atk: 2, name: "スライム" }];

function log(msg) {
  const el = document.getElementById("log");
  el.innerHTML = msg + "<br>" + el.innerHTML;
}

function updateUI() {
  document.getElementById("hp").textContent = `HP: ${player.hp}/${player.maxHp}`;
  document.getElementById("hunger").textContent = `満腹度: ${Math.ceil(player.hunger)}%`;
  document.getElementById("floor").textContent = `${floor}F`;
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (map[y][x] === 1) ctx.fillStyle = "#555";
      else if (map[y][x] === 2) ctx.fillStyle = "#3498db";
      else ctx.fillStyle = "#222";
      ctx.fillRect(x * TILE, y * TILE, TILE - 1, TILE - 1);
    }
  }
  // 敵描画
  enemies.forEach(e => {
    ctx.fillStyle = "#e74c3c";
    ctx.fillRect(e.x * TILE + 4, e.y * TILE + 4, TILE - 8, TILE - 8);
  });
  // プレイヤー描画
  ctx.fillStyle = "#2ecc71";
  ctx.fillRect(player.x * TILE + 4, player.y * TILE + 4, TILE - 8, TILE - 8);
  updateUI();
}

function act(dx, dy) {
  if (player.hp <= 0) return;
  const nx = player.x + dx;
  const ny = player.y + dy;

  // 敵への攻撃判定
  const target = enemies.find(e => e.x === nx && e.y === ny);
  if (target) {
    target.hp -= player.atk;
    log(`${target.name}に ${player.atk} のダメージ！`);
    if (target.hp <= 0) {
      log(`${target.name}を倒した！`);
      enemies = enemies.filter(e => e !== target);
    }
  } else if (map[ny][nx] !== 1) {
    player.x = nx;
    player.y = ny;
    if (map[ny][nx] === 2) {
      floor++;
      log(`${floor}階へ降りた！`);
      player.x = 2; player.y = 2;
      enemies = [{ x: 8, y: 7, hp: 8 + floor * 2, atk: 2 + floor, name: "スライム" }];
    }
  } else {
    return; // 壁には進めない（ターン消費なし）
  }

  // ターン経過（満腹度と自然回復）
  player.turns++;
  if (player.turns % 10 === 0) player.hunger = Math.max(0, player.hunger - 1);
  if (player.hunger === 0) {
    player.hp -= 1;
    log("お腹が減って倒れそうだ！HPが1減った。");
  } else if (player.hp < player.maxHp && player.turns % 5 === 0) {
    player.hp++;
  }

  // 敵のターン
  enemies.forEach(e => {
    const dist = Math.abs(player.x - e.x) + Math.abs(player.y - e.y);
    if (dist === 1) {
      player.hp -= e.atk;
      log(`${e.name}の攻撃！ ${e.atk} のダメージを受けた！`);
    } else {
      const mx = e.x + Math.sign(player.x - e.x);
      const my = e.y + Math.sign(player.y - e.y);
      if (map[my][e.x] !== 1 && !(my === player.y && e.x === player.x)) e.y = my;
      else if (map[e.y][mx] !== 1 && !(e.y === player.y && mx === player.x)) e.x = mx;
    }
  });

  if (player.hp <= 0) log("力尽きてしまった…（ページ再読み込みで復活）");
  draw();
}

draw();