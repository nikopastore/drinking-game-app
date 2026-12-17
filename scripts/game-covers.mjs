import sharp from "sharp";
import { readFile, mkdir } from "node:fs/promises";
const source = await readFile("src/config/gameData.ts", "utf8");
await mkdir("public/tabletop", { recursive: true });
const palettes = [
  "#193f37 #ee7051",
  "#92362b #fac858",
  "#24465a #f59472",
  "#493548 #e79a76",
  "#445439 #ffc16c",
  "#763c41 #dfb685",
];
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const ink = "#171e1e",
  paper = "#f8e6c6";
const circle = (x, y, r, c) =>
  '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
const group = (x, y, a, body) =>
  '<g transform="translate(' +
  x +
  " " +
  y +
  ") rotate(" +
  a +
  ')">' +
  body +
  "</g>";
const rect = (w, h, c, r = 12) =>
  '<rect x="' +
  -w / 2 +
  '" y="' +
  -h / 2 +
  '" width="' +
  w +
  '" height="' +
  h +
  '" rx="' +
  r +
  '" fill="' +
  c +
  '"/>';
for (const [i, m] of [
  ...source.matchAll(/slug: "([^"]+)"[\s\S]*?materials: \[([^\]]+)\]/g),
].entries()) {
  const [, slug, props] = m;
  const [bg, hot] = palettes[i % 6].split(" ");
  const red = "#ba372e";
  const pips = [
    [],
    [4],
    [0, 8],
    [0, 4, 8],
    [0, 2, 6, 8],
    [0, 2, 4, 6, 8],
    [0, 2, 3, 5, 6, 8],
  ];
  const die = (n, c) =>
    rect(137, 137, c, 21) +
    pips[n]
      .map((k) =>
        circle(((k % 3) - 1) * 41, (Math.floor(k / 3) - 1) * 41, 12, ink),
      )
      .join("");
  const card = (rank, c) =>
    rect(158, 224, paper) +
    '<text x="-64" y="-67" fill="' +
    c +
    '" font-family="Georgia" font-size="38">' +
    rank +
    "</text>" +
    (c === ink
      ? '<path d="M0 -65L46 0L0 65L-46 0Z" fill="' + ink + '"/>'
      : '<path fill="' +
        red +
        '" d="M0 54L-46 2C-86 -48 -20 -78 0 -35C20 -78 86 -48 46 2Z"/>');
  const cup = () =>
    '<path d="M-74 -88H74L49 91Q0 111 -49 91Z" fill="' +
    red +
    '"/><path d="M-55 -86L-33 89L-12 93L-30 -86" fill="#ef6348"/><ellipse cy="-87" rx="74" ry="20" stroke="' +
    paper +
    '" stroke-width="8" fill="#641d21"/>';
  const ball = circle(0, 0, 38, paper) + circle(-10, -12, 15, "#fff8e7");
  const tilt = (i % 5) * 6 - 12;
  let art;
  if (props.includes("cards"))
    art =
      group(-94, -10, -23, card(slug === "kings-cup" ? "K" : "A", ink)) +
      group(56, 15, 14, card("23456789JQKA"[i % 12], red));
  else if (props.includes("dice"))
    art =
      group(-94, 37, -16, die((i % 6) + 1, paper)) +
      group(78, -40, 20, die(((i + 2) % 6) + 1, hot));
  else if (/speaker|tv/.test(props))
    art =
      circle(0, 0, 150, ink) +
      repeat(
        9,
        (k) =>
          '<circle r="' + (72 + k * 8) + '" stroke="#ffffff33" fill="none"/>',
      ) +
      circle(0, 0, 64, hot) +
      circle(0, 0, 9, ink) +
      group(
        140,
        -32,
        24,
        rect(14, 229, paper) + group(-10, 102, 0, rect(33, 48, paper)),
      );
  else if (/coin|quarter/.test(props))
    art = repeat(3, (k) =>
      group(
        k * 98 - 87,
        55 - k * 49,
        0,
        circle(0, 0, 80, ink) +
          circle(0, 0, 74, "#e7ac51") +
          circle(0, 0, 65, ink) +
          circle(0, 0, 61, "#f2c66f") +
          '<text x="-41" y="23" font-size="70" fill="' +
          ink +
          '" font-family="Georgia">25</text>',
      ),
    );
  else if (props.includes("blocks"))
    art = repeat(8, (k) =>
      group(
        k === 4 ? 75 : 0,
        122 - 35 * k,
        k === 7 ? -13 : 0,
        rect(172, 32, k % 2 ? paper : hot, 4),
      ),
    );
  else if (/cups|glass|ball/.test(props))
    art =
      group(-75, 23, -11, cup()) +
      group(80, 54, 9, cup()) +
      group(54 + tilt * 3, -109, 0, ball);
  else if (props.includes("tape"))
    art =
      circle(0, 0, 143, paper) +
      circle(0, 0, 83, ink) +
      circle(0, 0, 69, bg) +
      group(114, 122, -14, rect(210, 50, hot, 0));
  else if (props.includes("bag"))
    art =
      rect(204, 251, "#d89553", 0) +
      group(0, -110, 0, rect(218, 42, paper, 0)) +
      group(0, 92, 0, rect(204, 47, "#ae6637", 0));
  else
    art = repeat(2, (k) =>
      group(
        k * 132 - 73,
        k * 98 - 50,
        k ? 8 : -5,
        rect(224, 153, k ? paper : hot, 68) +
          '<path d="M-74 43L-90 107L-10 63" fill="' +
          (k ? paper : hot) +
          '"/>' +
          repeat(3, (j) => circle(j * 47 - 47, 0, 12, ink)),
      ),
    );
  const label = (word, size = 106, color = paper) =>
    '<text text-anchor="middle" y="' +
    size * 0.33 +
    '" font-size="' +
    size +
    '" fill="' +
    color +
    '" font-weight="bold" font-family="Georgia">' +
    word +
    "</text>";
  const tile = (word) =>
    rect(117, 143, ink) +
    group(-4, -6, 0, rect(117, 143, paper) + label(word, 85, red));
  const ring = (r) =>
    '<circle r="' +
    r +
    '" fill="none" stroke="' +
    paper +
    '" stroke-width="6"/>';
  const scatter = (n, shape) =>
    repeat(n, (k) => group(0, 0, (360 * k) / n, group(0, -125, 0, shape)));
  const small = (art, scale) =>
    '<g transform="scale(' + scale + ')">' + art + "</g>";
  const rack = repeat(4, (k) =>
    repeat(k + 1, (j) =>
      group(
        (j - k / 2) * 85,
        k * 79 - 111,
        0,
        circle(0, 0, 44, paper) +
          circle(0, 0, 39, red) +
          circle(0, 0, 31, "#762921"),
      ),
    ),
  );
  switch (slug) {
    case "kings-cup":
      art = scatter(15, small(card("K", ink), 0.39)) + small(cup(), 0.78);
      break;
    case "beer-pong":
      art = rack + group(104, -89, 0, ball);
      break;
    case "flip-cup":
      art = group(-85, 51, 0, cup()) + group(88, -35, 148, cup());
      break;
    case "ride-the-bus":
    case "beeramid":
      art = repeat(3, (k) =>
        repeat(k + 1, (j) =>
          group(
            (j - k / 2) * 110,
            k * 115 - 115,
            0,
            small(card("AKQ"[k], j % 2 ? red : ink), 0.48),
          ),
        ),
      );
      break;
    case "never-have-i-ever":
      art = repeat(5, (k) =>
        group(
          (k - 2) * 59,
          0,
          k === 4 ? 66 : 0,
          rect(18, 201, k === 4 ? hot : paper, 6),
        ),
      );
      break;
    case "buffalo":
      art =
        '<path fill="' +
        paper +
        '" d="M-188 -123Q-163 -43 -80 -62Q0 -126 80 -62Q163 -43 188 -123Q205 7 87 4L50 103Q0 145 -50 103L-87 4Q-205 7 -188 -123Z"/>' +
        circle(-43, 0, 9, ink) +
        circle(43, 0, 9, ink) +
        group(0, 80, 0, rect(87, 39, ink, 18));
      break;
    case "truth-or-drink":
      art = group(-83, -27, -18, tile("?")) + group(87, 27, 13, cup());
      break;
    case "most-likely-to":
      art =
        scatter(
          7,
          small(
            '<path d="M0 56L-48 -10H-17V-64H17V-10H48Z" fill="' + paper + '"/>',
            0.78,
          ),
        ) + circle(0, 0, 47, hot);
      break;
    case "cheers-to-the-governor":
      art = ring(145) + ring(160) + label("21", 164);
      break;
    case "paranoia":
      art =
        '<path d="M-205 0Q0 -208 205 0Q0 208 -205 0" fill="' +
        paper +
        '"/>' +
        circle(0, 0, 94, hot) +
        circle(0, 0, 59, ink) +
        circle(-26, -33, 18, paper);
      break;
    case "the-name-game":
    case "fuzzy-duck":
    case "drink-while-you-think":
      art = repeat(3, (k) =>
        group(
          (k - 1) * 130,
          k % 2 ? 26 : -21,
          k * 7 - 8,
          tile(
            (slug === "the-name-game"
              ? "ABC"
              : slug === "fuzzy-duck"
                ? "FDF"
                : "...")[k],
          ),
        ),
      );
      break;
    case "going-on-a-picnic":
      art =
        repeat(9, (k) => group(0, (k - 4) * 32, 0, rect(320, 16, paper, 0))) +
        repeat(10, (k) => group((k - 4.5) * 32, 0, 0, rect(16, 288, hot, 0))) +
        circle(0, 0, 100, paper) +
        circle(0, 0, 72, red);
      break;
    case "if-you-know-you-know":
      art = label("IYKYK", 109);
      break;
    default:
      if (props.includes("cards") && i % 2 === 0)
        art = repeat(4, (k) =>
          group(
            k * 65 - 100,
            Math.abs(k - 1.5) * 40 - 12,
            k * 15 - 23,
            card("AJQK"[k], k % 2 ? red : ink),
          ),
        );
      else if (
        props.includes("cups") &&
        !props.includes("balls") &&
        !props.includes("dice") &&
        !/coin/.test(props)
      )
        art = repeat(3, (k) =>
          group(
            (k - 1) * 117,
            k % 2 ? -34 : 42,
            k * 12 - 14,
            small(cup(), 0.8),
          ),
        );
  }
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="720" viewBox="0 0 640 480">' +
    group(
      320,
      240,
      0,
      rect(660, 500, bg, 0) +
        group(
          tilt * 6,
          0,
          0,
          '<g opacity=".24">' + circle(0, 0, 211, hot) + "</g>",
        ) +
        group(0, 0, tilt, art),
    ) +
    "</svg>";
  const data = await sharp(Buffer.from(svg)).removeAlpha().raw().toBuffer();
  let seed = i + 1;
  for (let j = 0; j < data.length; j += 3) {
    seed = (seed * 16807) % 2147483647;
    const noise = (seed % 25) - 12;
    for (let k = j; k < j + 3; k++)
      data[k] = Math.max(0, Math.min(255, data[k] + noise));
  }
  await sharp(data, { raw: { width: 960, height: 720, channels: 3 } })
    .webp({ quality: 84 })
    .toFile("public/tabletop/" + slug + ".webp");
}
