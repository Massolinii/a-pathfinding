# A\* Pathfinding

Move the blue target with your mouse and watch the red square find a route. Draw a wall across its path and see where it goes next.

**[Try the demo](https://massolinii.it/snippets/a-pathfinding/)**

## Controls

- Move the pointer to set the target. The highlighted cells show the current route.
- Left-click or drag to draw walls. Right-click or drag with the right button to erase them.
- Use the controls to change the grid size, movement speed and diagonal movement.

If you point at a wall, the demo looks for the first open cell on expanding rings up to ten cells away. That cell may still be unreachable.

## A bug that cost two extra moves

On one 10×10 map, the first implementation took 22 moves to reach a target just 20 moves away. The problem was in the priority queue.

A cell can still be waiting in the [binary heap](src/utils/BinaryHeap.ts) when a cheaper route to it turns up. Updating the queued object in place can invalidate the heap order. [The search](src/utils/AStar.ts) now pushes a fresh entry and skips older entries when their cost is out of date.

That means the heap can return more entries than there are cells. The search stops when it reaches the target or exhausts the queue. The original maze is the first [regression test](tests/routes.test.ts).

## Movement and route costs

| Movement | Step cost | Heuristic | Reference used in tests |
|---|---|---|---|
| Four directions | 1 | Manhattan distance | Breadth-first search |
| Eight directions | 1 straight, √2 diagonally | Euclidean distance | Dijkstra's algorithm |

Diagonal moves can pass between two blocked corners. The tests use the same rule and check both the individual steps and the total cost on 100 seeded maps in each mode.

## Run locally

Use Node.js 24 and npm. The demo is built with React, TypeScript and Vite.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite.

| Command | What it checks |
|---|---|
| `npm test` | Regression maze and 200 comparisons against the reference algorithms |
| `npm run lint` | ESLint rules, including React hook dependencies |
| `npm run build` | TypeScript checks and production build |
| `npm run bench` | Search time on 30×30 and 60×60 grids with alternating gaps |

The [benchmark](tests/search.bench.ts) runs 50 warm-ups per grid, then reports the median and 95th percentile of 300 searches. It excludes rendering and pointer events. Compare results on the same machine under similar conditions.

## Further reading

- [Introduction to A*](https://www.redblobgames.com/pathfinding/a-star/introduction.html) by Red Blob Games
- [A comparison of search algorithms](https://theory.stanford.edu/`amitp/GameProgramming/AStarComparison.html) by Amit Patel
- [Binary heaps](https://en.wikipedia.org/wiki/Binary_heap)

## AI disclosure

I used AI tools during development to help with code, tests and documentation.

## Reuse

Free to use. That's what the internet is for :)
