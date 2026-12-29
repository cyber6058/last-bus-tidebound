# Last Bus · Tidebound

Mei's son still waves from the kitchen window. Jun is taking the last warm bun home to his sister. You drive the last bus out of Salt Quay, and they are counting on you.

This single-player route puzzle follows 14 riders through five harbor districts. The clock only advances when the bus moves. Take as long as you need to plan, but remember that a shortcut you take now might be underwater on the return trip.

## Play

Download or clone the repository. Keep the five game files together and open `index.html` in a current browser with JavaScript enabled. No installation, build, network connection, account, or API key is required.

For a local HTTP server, run the following command in the directory containing `index.html` with Python 3 installed, then open [localhost](http://127.0.0.1:8000/).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

## Drive the night shift

- Tap or click a bright ring, or use an arrow key to move one block. Each move costs one minute. Pick up every yellow rider and reach the checkered depot by midnight.
- At Mazu Wharf, a blue **4** means you can still cross on move four. The road closes in both directions on move five.
- At Lantern Hill, drive onto a purple diamond to flip every signal between **A** and **B**. Only the matching gates open. Crossing the same switch again flips them back.
- Oyster Bay and Beacon Point combine both rules. Check your exit before you change a signal.

| Control | Action |
| --- | --- |
| **Undo** or **Z** | Rewind one move, including the tide, signal, and passenger list. |
| **Restart** or **R** | Start the current route again. |
| **Hint** or **H** | Highlight the first step of a shortest safe route. If the depot is unreachable, rewind. |
| **01–05** | Start any district. |
| **Sound** | Toggle the synthesized effects. |

Match **Best Route** without taking a hint to earn a gold ticket. Undo is allowed. The game saves your best ticket per district in browser storage when available. If storage is blocked, you can still play the whole game.

## How dispatch works

`route.js` defines each street map and runs a breadth-first search from your current position. A search state holds the intersection, elapsed minutes, riders aboard, and signal. If the search reaches the same intersection with the same riders and signal twice, the earlier visit wins. Floods only close roads, so every turn available on the later visit was also available on the earlier one. This lets dispatch check whether everyone can still get home after each move.

`harbor.js` draws the skyline and bus with Canvas 2D. `app.js` draws the streets, handles input, animates the bus, and synthesizes brief sounds with the Web Audio API. `index.html` and `style.css` provide the layout and controls. The game respects the browser's reduced-motion preference during normal play.

## AI use and production notes

OpenAI Codex generated the game code, original procedural illustrations, rider dialogue, and puzzle layouts, and helped check the routes. During play, dispatch uses the local search algorithm described above. The game makes no model calls and sends no gameplay data to a server.

The optional `?demo=1` mode exposes controls for recording a walkthrough. A capture script can ask the solver to drive one move at a time. These automated runs leave player saves untouched.

## Assets and rights

The game draws its graphics from code, uses system fonts, and generates its own audio effects. It includes no third-party game assets, recorded music, or external libraries. This repository makes the source available for inspection and play. No separate license for redistribution is granted here.
