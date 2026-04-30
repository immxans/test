const W = 24;
const H = 12;

function generateMap() {
  const map = Array.from({ length: H }, () => Array.from({ length: W }, () => "."));
  for (let x = 0; x < W; x++) {
    map[0][x] = "T";
    map[H - 1][x] = "T";
  }
  for (let y = 0; y < H; y++) {
    map[y][0] = "T";
    map[y][W - 1] = "T";
  }
  for (let y = 2; y < H - 2; y++) {
    const riverX = y < H / 2 ? 5 : 6;
    map[y][riverX] = "~";
    map[y][riverX + 1] = "~";
  }
  for (let y = 3; y < 7; y++) {
    for (let x = 12; x < 17; x++) map[y][x] = "s";
  }
  map[4][14] = "R";
  for (let y = 8; y < 10; y++) {
    for (let x = 14; x < 19; x++) map[y][x] = "f";
  }
  map[2][19] = "C";
  map[8][20] = "H";
  return map;
}

const state = {
  map: generateMap(),
  player: { x: 3, y: 9 },
  facing: "N",
  pov: "first"
};

const facingNames = { N: "North", E: "East", S: "South", W: "West" };
const offsets = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };

function render() {
  document.getElementById("mode").textContent = `POV: ${state.pov === "first" ? "First-person" : "Second-person"}`;
  document.getElementById("facing").textContent = `Facing: ${facingNames[state.facing]}`;

  const first = document.getElementById("firstPerson");
  const second = document.getElementById("secondPerson");

  const [dx, dy] = offsets[state.facing];
  const tx = state.player.x + dx;
  const ty = state.player.y + dy;
  const ahead = state.map[ty]?.[tx] ?? "T";

  first.innerHTML = `<h2>First-person view</h2><p>You are facing <b>${facingNames[state.facing]}</b>.</p><p>Ahead tile: <b>${ahead}</b></p>`;

  const rows = state.map.map((row, y) => row.map((t, x) => (x === state.player.x && y === state.player.y ? "P" : t)).join(" "));
  second.innerHTML = `<h2>Second-person video model</h2><pre>${rows.join("\n")}</pre>`;

  first.classList.toggle("hidden", state.pov !== "first");
  second.classList.toggle("hidden", state.pov !== "second");
}

function rotate(dir) {
  const order = ["N", "E", "S", "W"];
  const i = order.indexOf(state.facing);
  state.facing = dir === "right" ? order[(i + 1) % 4] : order[(i + 3) % 4];
}

function move(dx, dy) {
  const nx = state.player.x + dx;
  const ny = state.player.y + dy;
  if (state.map[ny]?.[nx] && state.map[ny][nx] !== "T") {
    state.player.x = nx;
    state.player.y = ny;
    document.getElementById("status").textContent = "Status: moved";
  } else {
    document.getElementById("status").textContent = "Status: blocked by trees";
  }
}

window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) e.preventDefault();

  if (key === "v") state.pov = state.pov === "first" ? "second" : "first";
  else if (key === "q") document.getElementById("status").textContent = "Status: quit key pressed (browser stays open)";
  else if (key === "a" || key === "arrowleft") move(-1, 0);
  else if (key === "d" || key === "arrowright") move(1, 0);
  else if (key === "w" || key === "arrowup") move(0, -1);
  else if (key === "s" || key === "arrowdown") move(0, 1);
  else if (key === "e") rotate("right");
  else if (key === "r") rotate("left");

  render();
});

render();
