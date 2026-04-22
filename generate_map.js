const fs = require('fs');
const path = require('path');
const Jimp = require('jimp');

const mapDir = path.join(__dirname, 'maps');
// 用法: node generate_map.js maps/campus_input.png
const sourceArg = process.argv[2];
const sourceImagePath = sourceArg
    ? path.resolve(__dirname, sourceArg)
    : path.join(mapDir, 'campus_input.png');

// 目标地图缩小到 400x400（更易于行走）
const worldWidth = 400;
const worldHeight = 400;
const chunkWidth = 20;
const chunkHeight = 20;
const nbChunksHoriz = worldWidth / chunkWidth;
const nbChunksVert = worldHeight / chunkHeight;

if (worldWidth % chunkWidth !== 0 || worldHeight % chunkHeight !== 0) {
    throw new Error('world 尺寸必须可被 chunk 尺寸整除');
}

function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
}

function rgbToHsv(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    const s = max === 0 ? 0 : d / max;
    const v = max;
    return { s, v };
}

function isCampusPixel(r, g, b, a) {
    if (a < 16) return false;
    // 白底背景过滤（非规则边界会自动保留下来）
    return !(r > 240 && g > 240 && b > 240);
}

function classifyPixel(r, g, b) {
    const { s, v } = rgbToHsv(r, g, b);
    const blueScore = b - Math.max(r, g);
    const isBlue = (blueScore > 12 && b > 70) || (g > 110 && b > 110 && r < 150 && (b - r > 20 || g - r > 20));
    const isGreen = g > r + 15 && g > b - 8;

    // 水域：蓝色显著
    if (isBlue && s > 0.10 && v > 0.15) return 'water';
    // 建筑：偏白/灰，低饱和高亮
    if (s < 0.18 && v > 0.62) return 'building';
    // 道路：灰色系，低饱和中亮度
    if (s < 0.14 && v > 0.22 && v < 0.72) return 'road';
    // 绿地/植被
    if (isGreen) return 'green';
    return 'green';
}

function tileKey(x, y) {
    return y * worldWidth + x;
}

function orthogonalWaterNeighbors(isWater, x, y) {
    let n = 0;
    if (x > 0 && isWater[tileKey(x - 1, y)]) n++;
    if (x < worldWidth - 1 && isWater[tileKey(x + 1, y)]) n++;
    if (y > 0 && isWater[tileKey(x, y - 1)]) n++;
    if (y < worldHeight - 1 && isWater[tileKey(x, y + 1)]) n++;
    return n;
}

function isThinLineWaterCell(isWater, x, y) {
    const left = x > 0 && !!isWater[tileKey(x - 1, y)];
    const right = x < worldWidth - 1 && !!isWater[tileKey(x + 1, y)];
    const up = y > 0 && !!isWater[tileKey(x, y - 1)];
    const down = y < worldHeight - 1 && !!isWater[tileKey(x, y + 1)];
    // 仅一格宽的直线水路：左右通、上下断 或 上下通、左右断
    return (left && right && !up && !down) || (up && down && !left && !right);
}

function hash2D(x, y, seed) {
    // Deterministic pseudo-random in [0,1)
    var n = (x * 374761393 + y * 668265263 + (seed || 0) * 2147483647) >>> 0;
    n = (n ^ (n >>> 13)) >>> 0;
    n = Math.imul(n, 1274126177) >>> 0;
    n = (n ^ (n >>> 16)) >>> 0;
    return n / 4294967296;
}

function pickWaterTile(isWater, x, y) {
    const inBounds = (tx, ty) => tx >= 0 && ty >= 0 && tx < worldWidth && ty < worldHeight;
    const isW = (tx, ty) => inBounds(tx, ty) && !!isWater[tileKey(tx, ty)];
    // neighbors use "is land" booleans as requested by rules
    const neighbors = {
        T: !isW(x, y - 1),
        L: !isW(x - 1, y),
        R: !isW(x + 1, y),
        B: !isW(x, y + 1),
        NW: !isW(x - 1, y - 1),
        NE: !isW(x + 1, y - 1),
        SW: !isW(x - 1, y + 1),
        SE: !isW(x + 1, y + 1)
    };
    return getTileType(neighbors);
}

function getTileType(neighbors) {
    const BIT = {
        T: 1,
        L: 2,
        R: 4,
        B: 8,
        NW: 16,
        NE: 32,
        SW: 64,
        SE: 128
    };
    const mask =
        (neighbors.T ? BIT.T : 0) |
        (neighbors.L ? BIT.L : 0) |
        (neighbors.R ? BIT.R : 0) |
        (neighbors.B ? BIT.B : 0) |
        (neighbors.NW ? BIT.NW : 0) |
        (neighbors.NE ? BIT.NE : 0) |
        (neighbors.SW ? BIT.SW : 0) |
        (neighbors.SE ? BIT.SE : 0);
    const has = (bit) => (mask & bit) !== 0;

    // A) 邻域判定：先外弯，再直边
    if (has(BIT.T) && has(BIT.L)) return 'wbtl';
    if (has(BIT.T) && has(BIT.R)) return 'wbtr';
    if (has(BIT.B) && has(BIT.L)) return 'wbbl';
    if (has(BIT.B) && has(BIT.R)) return 'wbbr';

    if (has(BIT.T)) return 'wt';
    if (has(BIT.B)) return 'wb';
    if (has(BIT.L)) return 'wl';
    if (has(BIT.R)) return 'wr';

    // B) 四邻域全水时判定内角
    const cardinalAllWater = !has(BIT.T) && !has(BIT.B) && !has(BIT.L) && !has(BIT.R);
    if (cardinalAllWater) {
        if (has(BIT.NW)) return 'wctl';
        if (has(BIT.NE)) return 'wctr';
        if (has(BIT.SW)) return 'wcbl';
        if (has(BIT.SE)) return 'wcbr';
    }

    // C) 默认纯水
    return 'w';
}

function applyWaterOverrides(wx, wy, tile) {
    // Keep hook for future manual fixes; default is no override.
    // Force-thin river strip back to grass for this segment.
    if (wy === 251 && wx >= 54 && wx <= 59) return '__FORCE_GRASS__';
    return tile;
}

async function generate() {
    // 1) 清理旧 chunks
    const files = fs.readdirSync(mapDir);
    for (const file of files) {
        if (file.startsWith('chunk') && file.endsWith('.json')) {
            fs.unlinkSync(path.join(mapDir, file));
        }
    }

    // 2) 写 master.json
    const master = {
        chunkWidth,
        chunkHeight,
        nbChunksHoriz,
        nbChunksVert
    };
    fs.writeFileSync(path.join(mapDir, 'master.json'), JSON.stringify(master));

    if (!fs.existsSync(sourceImagePath)) {
        throw new Error(
            `找不到输入图片: ${sourceImagePath}\n` +
            '请把校园图放到 maps/campus_input.png，或执行 node generate_map.js <相对路径>'
        );
    }

    const image = await Jimp.read(sourceImagePath);
    const imgW = image.bitmap.width;
    const imgH = image.bitmap.height;

    // 3) 自动估计非规则校园边界（白底外区域不参与）
    let minX = imgW, minY = imgH, maxX = 0, maxY = 0;
    for (let y = 0; y < imgH; y++) {
        for (let x = 0; x < imgW; x++) {
            const { r, g, b, a } = Jimp.intToRGBA(image.getPixelColor(x, y));
            if (!isCampusPixel(r, g, b, a)) continue;
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
        }
    }
    if (minX > maxX || minY > maxY) {
        throw new Error('无法在图片中识别校园区域（可能整张图都是白底）');
    }

    const state = new Uint8Array(worldWidth * worldHeight);
    // 0=blocked(outside/building), 1=green, 2=water, 3=road
    const isWater = new Uint8Array(worldWidth * worldHeight);
    const strongBlue = new Uint8Array(worldWidth * worldHeight);
    const isRoad = new Uint8Array(worldWidth * worldHeight);
    const isBlocked = new Uint8Array(worldWidth * worldHeight);
    const addTree = new Uint8Array(worldWidth * worldHeight);

    // 4) 像素分类 -> tile 分类
    for (let ty = 0; ty < worldHeight; ty++) {
        for (let tx = 0; tx < worldWidth; tx++) {
            const sx = Math.floor(minX + (tx / (worldWidth - 1)) * (maxX - minX));
            const sy = Math.floor(minY + (ty / (worldHeight - 1)) * (maxY - minY));
            const { r, g, b, a } = Jimp.intToRGBA(image.getPixelColor(sx, sy));
            const k = tileKey(tx, ty);

            if (!isCampusPixel(r, g, b, a)) {
                state[k] = 0;
                isBlocked[k] = 1;
                continue;
            }

            const cls = classifyPixel(r, g, b);
            if (cls === 'water') {
                state[k] = 2;
                isWater[k] = 1;
                if (b > r + 20 && b > g + 8) {
                    strongBlue[k] = 1;
                }
            } else if (cls === 'building') {
                state[k] = 0;
                isBlocked[k] = 1;
            } else if (cls === 'road') {
                state[k] = 3;
                isRoad[k] = 1;
            } else {
                state[k] = 1;
                // 深绿色区域布置树木
                if (g > 95 && g > r + 10 && g > b + 5) {
                    addTree[k] = 1;
                }
            }
        }
    }

    // 5) 桥：若水格两侧都是道路，判定为桥（可走）
    for (let y = 1; y < worldHeight - 1; y++) {
        for (let x = 1; x < worldWidth - 1; x++) {
            const k = tileKey(x, y);
            if (!isWater[k]) continue;
            const lrRoad = isRoad[tileKey(x - 1, y)] && isRoad[tileKey(x + 1, y)];
            const udRoad = isRoad[tileKey(x, y - 1)] && isRoad[tileKey(x, y + 1)];
            if (lrRoad || udRoad) {
                isWater[k] = 0;
                state[k] = 3;
                isRoad[k] = 1;
            }
        }
    }

    // 5.5) 水体连通增强：填补蓝色水域边缘漏检（仅在接近已有水体时扩展）
    const toWater = [];
    for (let y = 1; y < worldHeight - 1; y++) {
        for (let x = 1; x < worldWidth - 1; x++) {
            const k = tileKey(x, y);
            if (isWater[k] || isBlocked[k]) continue;
            const sx = Math.floor(minX + (x / (worldWidth - 1)) * (maxX - minX));
            const sy = Math.floor(minY + (y / (worldHeight - 1)) * (maxY - minY));
            const { r, g, b } = Jimp.intToRGBA(image.getPixelColor(sx, sy));
            const looselyBlue = (b > r + 5 && b > g - 10 && b > 70) || (g > 120 && b > 120 && r < 155);
            if (!looselyBlue) continue;
            const nearWater =
                isWater[tileKey(x - 1, y)] || isWater[tileKey(x + 1, y)] ||
                isWater[tileKey(x, y - 1)] || isWater[tileKey(x, y + 1)];
            if (nearWater) toWater.push(k);
        }
    }
    for (const k of toWater) {
        isWater[k] = 1;
        isRoad[k] = 0;
        state[k] = 2;
    }

    // 5.6) 细水过滤：去掉孤立点、细线端点和过小连通块（避免半格/单格水贴图）
    // (a) 小连通块过滤
    const visited = new Uint8Array(worldWidth * worldHeight);
    const minWaterComponent = 4;
    const minStrongBlueCells = 2;
    for (let y = 0; y < worldHeight; y++) {
        for (let x = 0; x < worldWidth; x++) {
            const start = tileKey(x, y);
            if (!isWater[start] || visited[start]) continue;
            const queue = [{ x, y }];
            const comp = [];
            visited[start] = 1;
            while (queue.length) {
                const cur = queue.pop();
                const k = tileKey(cur.x, cur.y);
                comp.push(k);
                const cand = [
                    [cur.x - 1, cur.y],
                    [cur.x + 1, cur.y],
                    [cur.x, cur.y - 1],
                    [cur.x, cur.y + 1]
                ];
                for (const [nx, ny] of cand) {
                    if (nx < 0 || ny < 0 || nx >= worldWidth || ny >= worldHeight) continue;
                    const nk = tileKey(nx, ny);
                    if (!isWater[nk] || visited[nk]) continue;
                    visited[nk] = 1;
                    queue.push({ x: nx, y: ny });
                }
            }
            let strongCount = 0;
            for (const k of comp) {
                if (strongBlue[k]) strongCount++;
            }
            if (comp.length < minWaterComponent && strongCount < minStrongBlueCells) {
                for (const k of comp) {
                    isWater[k] = 0;
                    state[k] = 1;
                }
            }
        }
    }

    // (b) 细线端点裁剪（迭代两轮）
    for (let pass = 0; pass < 1; pass++) {
        const toDrop = [];
        for (let y = 1; y < worldHeight - 1; y++) {
            for (let x = 1; x < worldWidth - 1; x++) {
                const k = tileKey(x, y);
                if (!isWater[k]) continue;
                const deg = orthogonalWaterNeighbors(isWater, x, y);
                // 0/1 邻接通常是尖刺末端或孤立细水，直接忽略
                if (deg <= 1 && !strongBlue[k]) toDrop.push(k);
            }
        }
        for (const k of toDrop) {
            isWater[k] = 0;
            state[k] = 1;
        }
    }

    // (c) 删除单格宽/单格长细长水路：整条直线迭代剔除
    for (let pass = 0; pass < 10; pass++) {
        const thinDrop = [];
        for (let y = 1; y < worldHeight - 1; y++) {
            for (let x = 1; x < worldWidth - 1; x++) {
                const k = tileKey(x, y);
                if (!isWater[k]) continue;
                if (isThinLineWaterCell(isWater, x, y)) thinDrop.push(k);
            }
        }
        if (!thinDrop.length) break;
        for (const k of thinDrop) {
            isWater[k] = 0;
            state[k] = 1;
        }
    }

    // (d) 最终孤立水格清扫：忽略强蓝保护，避免残留单点/细端
    const finalDrop = [];
    for (let y = 1; y < worldHeight - 1; y++) {
        for (let x = 1; x < worldWidth - 1; x++) {
            const k = tileKey(x, y);
            if (!isWater[k]) continue;
            const deg = orthogonalWaterNeighbors(isWater, x, y);
            if (deg <= 1) finalDrop.push(k);
        }
    }
    for (const k of finalDrop) {
        isWater[k] = 0;
        state[k] = 1;
    }

    // 6) 河岸加路：水体周围一圈尽量有路
    const shoreToRoad = [];
    for (let y = 1; y < worldHeight - 1; y++) {
        for (let x = 1; x < worldWidth - 1; x++) {
            const k = tileKey(x, y);
            if (state[k] !== 1) continue;
            const nearWater =
                isWater[tileKey(x - 1, y)] || isWater[tileKey(x + 1, y)] ||
                isWater[tileKey(x, y - 1)] || isWater[tileKey(x, y + 1)];
            if (nearWater) shoreToRoad.push(k);
        }
    }
    for (const k of shoreToRoad) {
        state[k] = 3;
        isRoad[k] = 1;
    }

    // 6.5) 出生安全区保障：确保常用出生点附近一定可通行（草地/路）
    // 与 assets/data/regions.json 中当前常见 starting 区域近似对应
    const spawnSeeds = [
        { x: 250, y: 250 },
        { x: 200, y: 200 }
    ];
    const safeRadius = 12;
    spawnSeeds.forEach((seed) => {
        const sx = clamp(Math.floor(seed.x), 1, worldWidth - 2);
        const sy = clamp(Math.floor(seed.y), 1, worldHeight - 2);
        for (let y = sy - safeRadius; y <= sy + safeRadius; y++) {
            for (let x = sx - safeRadius; x <= sx + safeRadius; x++) {
                if (x <= 0 || y <= 0 || x >= worldWidth - 1 || y >= worldHeight - 1) continue;
                const dx = x - sx;
                const dy = y - sy;
                if (dx * dx + dy * dy > safeRadius * safeRadius) continue;
                const k = tileKey(x, y);
                // 不要留在水/阻挡上，强制改成可走路面
                isWater[k] = 0;
                isBlocked[k] = 0;
                state[k] = ((x + y) % 2 === 0 ? 3 : 1); // 路+草混合，便于辨识
                if (state[k] === 3) isRoad[k] = 1;
            }
        }
    });

    // 7) 输出 chunk 文件
    for (let cy = 0; cy < nbChunksVert; cy++) {
        for (let cx = 0; cx < nbChunksHoriz; cx++) {
            const id = cy * nbChunksHoriz + cx;
            const chunk = {
                id,
                x: cx * chunkWidth,
                y: cy * chunkHeight,
                default: 'grass',
                layers: [[]],
                decor: [],
                wood: []
            };

            for (let ly = 0; ly < chunkHeight; ly++) {
                for (let lx = 0; lx < chunkWidth; lx++) {
                    const wx = cx * chunkWidth + lx;
                    const wy = cy * chunkHeight + ly;
                    const k = tileKey(wx, wy);

                    // 世界边界一圈封闭
                    const isEdge = wx === 0 || wy === 0 || wx === worldWidth - 1 || wy === worldHeight - 1;
                    if (isEdge || isBlocked[k]) {
                        chunk.layers[0].push([lx, ly, 'c']);
                        continue;
                    }
                    if (isWater[k]) {
                        let waterTile = pickWaterTile(isWater, wx, wy);
                        waterTile = applyWaterOverrides(wx, wy, waterTile);
                        if (waterTile === '__FORCE_GRASS__') {
                            continue; // leave as default grass
                        }
                        chunk.layers[0].push([lx, ly, waterTile]);
                        continue;
                    }
                    if (isRoad[k]) {
                        // Keep as plain grass for now (user will replace road visuals later).
                        continue;
                    }

                    // Deep-green vegetation pass: sparse, pseudo-random, less regular trees.
                    if (addTree[k] && hash2D(wx, wy, 11) < 0.028) {
                        const treeCode = ['nt1', 'nt2', 'nt3', 'nt4'][Math.floor(hash2D(wx, wy, 29) * 4) % 4];
                        chunk.decor.push([lx, ly, treeCode]);
                    }
                }
            }

            fs.writeFileSync(path.join(mapDir, `chunk${id}.json`), JSON.stringify(chunk));
        }
    }

    // Keep world map texture in sync with latest campus input so both
    // big map and minimap (key: 'worldmap') reflect the same source.
    const worldMapTexturePath = path.join(mapDir, 'worldmap.png');
    fs.copyFileSync(sourceImagePath, worldMapTexturePath);

    console.log(`Map generated successfully from: ${sourceImagePath}`);
    console.log(`World size: ${worldWidth}x${worldHeight}, chunks: ${nbChunksHoriz}x${nbChunksVert}`);
    console.log('Road tiles remain plain grass; deep-green areas render non-colliding trees.');
    console.log(`World map texture updated: ${worldMapTexturePath}`);
}

generate().catch((err) => {
    console.error('[generate_map] failed:', err.message);
    process.exit(1);
});
