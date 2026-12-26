import { AStar } from "../src/utils/AStar.ts";

for (const gridSize of [30, 60]) {
  const search = new AStar({ gridSize, allowDiagonal: false, followerSpeed: 200, theme: "modern", showGrid: true });
  const end = gridSize - 1;
  const walls = new Set<string>();
  for (let x = 4; x < end; x += 4) {
    for (let y = 0; y <= end; y++) {
      if (y !== (x % 8 ? end : 0)) walls.add([x, y].join(","));
    }
  }
  const run = () => search.findPath({ x: 0, y: 0 }, { x: end, y: end }, walls);
  if (!run().length) throw new Error("Benchmark route is blocked");
  for (let i = 0; i < 50; i++) run();
  const times = Array.from({ length: 300 }, () => {
    const start = performance.now();
    run();
    return performance.now() - start;
  }).sort((a, b) => a - b);
  console.log(gridSize + "x" + gridSize, "median", times[150].toFixed(3), "ms, p95", times[284].toFixed(3), "ms");
}
