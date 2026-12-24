/** Sample picture: two people watching the moon from a rooftop. */
export function sampleScene() {
  const c = document.createElement("canvas");
  c.width = 960;
  c.height = 1200;
  const x = c.getContext("2d")!;
  const G = (a: number, b: number, ...s: string[]) => {
    const g = x.createLinearGradient(0, a, 0, b);
    s.forEach((v, i) => g.addColorStop(i / (s.length - 1), v));
    return g;
  };
  x.fillStyle = G(0, 900, "#2b1a5e", "#8b2f74", "#e8605e", "#ffb35c");
  x.fillRect(0, 0, 960, 1200);
  const g = x.createRadialGradient(480, 470, 250, 480, 470, 520);
  g.addColorStop(0, "rgba(255,225,150,.75)");
  g.addColorStop(1, "rgba(255,190,110,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 960, 1200);
  x.fillStyle = G(170, 780, "#fff8dc", "#ffe08a");
  x.beginPath();
  x.arc(480, 470, 305, 0, 7);
  x.fill();
  x.fillStyle = "rgba(222,160,80,.38)";
  for (const [a, b, r] of [
    [330, 330, 58],
    [600, 270, 42],
    [660, 400, 30],
    [410, 240, 24],
    [260, 470, 34],
  ]) {
    x.beginPath();
    x.arc(a, b, r, 0, 7);
    x.fill();
  }
  x.fillStyle = "#5b1d4f";
  [
    [0, 760, 130],
    [115, 690, 95],
    [200, 790, 130],
    [640, 780, 110],
    [735, 700, 90],
    [815, 745, 160],
  ].forEach(([a, b, w]) => x.fillRect(a, b, w, 460));
  x.fillStyle = "#ffd267";
  for (let i = 0; i < 34; i++) {
    const a = (i * 137) % 250,
      b = 770 + ((i * 61) % 200);
    x.fillRect(i % 2 ? a + 20 : 690 + a, b, 13, 18);
  }
  x.strokeStyle = "#3a0f2e";
  x.lineWidth = 4;
  x.beginPath();
  x.moveTo(0, 70);
  x.quadraticCurveTo(480, 270, 960, 50);
  x.stroke();
  for (let i = 1; i < 12; i++) {
    const u = i / 12,
      X = 960 * u,
      Y = (1 - u) ** 2 * 70 + 2 * u * (1 - u) * 270 + u * u * 50;
    x.fillStyle = "#fff1b0";
    x.beginPath();
    x.arc(X, Y + 15, 13, 0, 7);
    x.fill();
  }
  // man, from behind
  x.fillStyle = G(560, 1200, "#1f5fa8", "#123566");
  x.beginPath();
  x.moveTo(470, 1200);
  x.bezierCurveTo(470, 900, 455, 735, 590, 712);
  x.lineTo(660, 712);
  x.bezierCurveTo(790, 735, 800, 900, 815, 1200);
  x.fill();
  x.fillStyle = "#b8693f";
  x.fillRect(588, 640, 66, 86);
  x.beginPath();
  x.ellipse(534, 585, 15, 26, 0, 0, 7);
  x.ellipse(704, 585, 15, 26, 0, 0, 7);
  x.fill();
  x.fillStyle = "#1b0d14";
  x.beginPath();
  x.moveTo(537, 600);
  x.bezierCurveTo(515, 470, 560, 425, 625, 428);
  x.bezierCurveTo(700, 425, 725, 480, 700, 600);
  x.bezierCurveTo(695, 665, 650, 680, 620, 680);
  x.bezierCurveTo(580, 680, 545, 655, 537, 600);
  x.fill();
  const strands = (n: number, f: (u: number, i: number) => void, c1: string[], w: number) => {
    x.save();
    x.clip();
    x.lineWidth = w;
    x.lineCap = "round";
    for (let i = 0; i < n; i++) {
      x.strokeStyle = c1[i % c1.length];
      x.beginPath();
      f(i / (n - 1), i);
      x.stroke();
    }
    x.restore();
  };
  strands(
    26,
    (u) => {
      const a = -2.9 + u * 2.7;
      x.moveTo(628 + Math.cos(a) * 18, 470 + Math.sin(a) * 8);
      x.quadraticCurveTo(
        628 + Math.cos(a) * 80,
        500 + Math.sin(a) * 60,
        540 + u * 165,
        690 - Math.abs(u - 0.5) * 60,
      );
    },
    ["#7a4630", "#3a1c1a", "#a8683f"],
    5,
  );
  x.strokeStyle = "#ffd08a";
  x.lineWidth = 7;
  x.beginPath();
  x.moveTo(536, 560);
  x.bezierCurveTo(530, 470, 570, 431, 625, 431);
  x.bezierCurveTo(690, 431, 716, 480, 704, 560);
  x.stroke();
  // woman, leaning on his shoulder
  x.fillStyle = G(700, 1200, "#e8274f", "#8e0f35");
  x.beginPath();
  x.moveTo(190, 1200);
  x.bezierCurveTo(200, 960, 215, 800, 335, 775);
  x.lineTo(430, 775);
  x.bezierCurveTo(530, 800, 520, 980, 530, 1200);
  x.fill();
  x.fillStyle = "#24101a";
  x.beginPath();
  x.moveTo(315, 690);
  x.bezierCurveTo(300, 560, 370, 505, 435, 520);
  x.bezierCurveTo(520, 530, 535, 620, 500, 710);
  x.bezierCurveTo(480, 800, 490, 900, 455, 1010);
  x.bezierCurveTo(420, 1060, 350, 1050, 325, 1000);
  x.bezierCurveTo(300, 900, 335, 800, 315, 690);
  x.fill();
  strands(
    24,
    (u) => {
      x.moveTo(420 + u * 20, 540);
      x.bezierCurveTo(300 + u * 210, 600, 330 + u * 170, 820, 345 + u * 105, 1050);
    },
    ["#8a3f2c", "#4a1f1e", "#c06a3c"],
    6,
  );
  x.strokeStyle = "#ffd08a";
  x.lineWidth = 7;
  x.beginPath();
  x.moveTo(314, 680);
  x.bezierCurveTo(302, 565, 370, 508, 435, 523);
  x.bezierCurveTo(505, 532, 528, 600, 506, 690);
  x.stroke();
  x.save();
  x.translate(352, 615);
  for (let i = 0; i < 6; i++) {
    x.rotate(Math.PI / 3);
    x.fillStyle = "#fff3f0";
    x.beginPath();
    x.ellipse(0, -24, 14, 23, 0, 0, 7);
    x.fill();
  }
  x.fillStyle = "#ffc23d";
  x.beginPath();
  x.arc(0, 0, 12, 0, 7);
  x.fill();
  x.restore();
  // his arm around her, and the parapet
  x.strokeStyle = "#2a70bd";
  x.lineWidth = 66;
  x.lineCap = "round";
  x.beginPath();
  x.moveTo(560, 860);
  x.quadraticCurveTo(420, 930, 262, 905);
  x.stroke();
  x.fillStyle = "#c97a4c";
  x.beginPath();
  x.ellipse(240, 905, 33, 27, 0, 0, 7);
  x.fill();
  x.fillStyle = G(1090, 1200, "#f08a5b", "#a8443f");
  x.fillRect(0, 1090, 960, 110);
  x.fillStyle = "#ffc08a";
  x.fillRect(0, 1090, 960, 12);
  return c;
}
