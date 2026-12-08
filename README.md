# Lumon Interface 

> **"Refinement is clarity. Compliance is contentment."**

Welcome to the **Lumon Interface**, an homage to the enigmatic world of *Severance*. This project replicates the retro-futuristic design of the Lumon workplace 👔 with a focus on precision and refinement 🗂️.

<p align="center">
  <img src="img/lumon-terminal.png" alt="A Lumon terminal booting up: the Lumon globe draws itself on the screen" width="640">
</p>



## **Demo** 

The highlights: the globe draws itself, the numbers are refined, a file reaches 100%, and the security office opens its files.

<img src="img/lumon-highlights.gif" alt="Highlights: the intro logo, refining numbers into bins, a completed file with an incentive, and the security office console" width="720">

Observe the meticulous design in action. Refine the scary numbers into the bins, and don't send too many good ones, or it's off to the Break Room:

<img src="img/lumon-demo-2.gif" alt="Refining numbers into bins, then a trip to the Break Room" width="720">

Finish a file to reach 100%. Kier takes flight, an incentive is awarded, and the next file is waiting:

<img src="img/lumon-demo-complete.gif" alt="Completing a file: 100%, the Praise Kier end screen, an incentive, and the Cold Harbor file" width="720">

Down the hall, the security office console holds everyone's personnel file. Authorize a Music Dance Experience, open files, decrypt outie data, and JUMP TO any employee:

<img src="img/lumon-personnel.gif" alt="The security office console: authorizing a Music Dance Experience, opening and decrypting personnel files, and the JUMP TO search" width="720">

Earn a Music Dance Experience (or type `mde`), pick a genre, and the numbers dance to the beat while you refine:

<img src="img/lumon-mde.gif" alt="A Music Dance Experience: choosing Combative Electronic, then the number grid waving to the beat" width="720">

Refine enough files and you'll reach the highest honor a refiner can receive: the **Waffle Party**, held in the Perpetuity Wing:

<img src="img/lumon-waffle-party.gif" alt="Incentive awarded: a Waffle Party, then the Waffle Party screen and the next file" width="720">

And for those who know what they're doing: the **Overtime Contingency**. Enter manage mode, confirm the list, and open the circuit before the timer runs out:

<img src="img/lumon-overtime.gif" alt="The Overtime Contingency: manage mode, the confirm list with Helly, Mark and Irving, the 20-second circuit countdown, and the contingency activating" width="720">




## **Examples from the show**

### **Design Inspiration**
The user interface pays homage to the iconic set piece from *Severance*, complete with retro-futuristic styling and meticulous detail.  

<img src="https://i.sstatic.net/6HOxY.jpg" alt="Lumon Set Piece Reference" width="580">

Lumon Screen from the show:

<img src ="img/show_lumon_screen.gif" alt="Lumon Screen from the show" width = "600">

Screen Interface from the show:

<img src ="img/show_lumon_interface.gif" alt="Screen Interface from the show" width = "600">



## **Overview**

The **Lumon Interface** is a playable Macrodata Refinement terminal, modeled on the one in the show. Open a file, find the scary numbers, and sort them into the five bins until the file reaches 100%. The site also includes the Lumon Handbook, Personnel Files, and plenty of hidden things for fans to find.



## **How to Refine**

1. A Lumon terminal sits on a white desk while the globe draws itself on its screen. Then you're pulled **inside the screen**, and a **file folder** appears (Dranesville, Siena, Bellingham…). Click it to open the file. A short guide appears the first time.
2. Some numbers are **scary**. They gather in small clusters and move differently from the others. Each cluster carries one of Kier's **Four Tempers**:
   - **WO** (Woe): sinks slowly
   - **FC** (Frolic): hops and bounces
   - **DR** (Dread): trembles fast
   - **MA** (Malice): sits still, then jerks
3. **Drag a box** around a cluster (click a number to toggle it, hold Shift to add more, `Esc` to clear).
4. **Click a bin** `01`–`05` (or press `1`–`5`). The lid swings open and a panel rises with the bin's colored temper bars: **WO** green, **FC** yellow, **DR** pink, **MA** blue. Each bin needs a set amount of each temper and sends back any extra.
5. Fill all five bins to finish the file and earn an incentive.

Refining *good* numbers gets noticed. Do it often enough and you'll be sent to the Break Room.



## **Features**

- **Playable refinement**: numbers swell under the cursor, temper clusters, drag-select, numbers flying into bins, bin lids with temper panels, live `% Complete`, and hex coordinates that follow the cursor.
- **The look of the show**: colors sampled from the footage above. The screen is deep CRT blue with glowing near-white cyan lines and text, plus scanlines and a vignette.
- **Sound**: every sound is synthesized in the browser, with no audio files. It includes:
  - a low office hum
  - soft ticks as you move across the numbers
  - chimes for selections
  - a thump and whoosh when a bin opens
  - a little melody as numbers drop in
  - a chord when a file is finished

  Toggle it with **Sound** in the footer.
- **Files and progress**: named files and a special fifth file. Progress is saved in your browser. 🧊
- **"Praise Kier" end screen**: finishing a file plays the show's flying-Kier end screen, embedded from [Tenor](https://tenor.com/view/praise-kier-severance-flying-kier-eagan-end-screen-macro-data-refinement-severance-flying-kier-severance-kier-eagan-gif-17923364343827974538). It is not stored in this repo. If you're offline, a glowing Lumon globe is shown instead.
- **Incentive ladder**: Finger Trap → Eraser → Caricature Portrait → Melon Bar → **Music Dance Experience** (pick a genre; the music is generated in the browser) → **Waffle Party**.
- **The Break Room**: type the compliance statement until you mean it.
- **Employee Handbook** (`handbook.html`): the Nine Core Principles, the Four Tempers with 8-bit sprites of their figures (the Gaunt Bride, the Jester, the Crone and the Ram) and live samples, eight 8-bit hallway paintings from Kier's life, departments, incentives, fan theories and a glossary.
- **Personnel Files** (`employee-reports.html`): the security office console from the Season 1 finale. It has department tabs, pale-cyan ID cards (Helly, Mark and Irving use their on-screen ID numbers) and a working COMMAND TERMINAL. Click a card to print a personnel file; outie data is encrypted until you decrypt it (spoilers). Run system functions with ↑ ↓ and Enter, including the full **Overtime Contingency** sequence: manage mode, confirm list, open the circuit before the timer runs out. F1–F9 work too: JUMP TO search, an org TREE, filter, sort and more. **Clean Slate** resets your progress.
- **Legacy Terminal** (`legacy.html`): an original game on older beige Lumon hardware. Beads (**o**) drift along the top row between empty slots (**|**). Press the keyboard's top row (Q to ]) or click to drop a bead onto the rod below, and fill every rod exactly to its mark. Overfill a rod and it spills. The beads drift faster each level, and twelve levels complete the shift. Type `legacy` anywhere to go there.
- **Terminal touches**: an elevator-door transition between pages, a Lumon globe screensaver when idle, and supervisor memos.

<details>
<summary><strong>Easter eggs (spoilers)</strong></summary>

Type these words anywhere on the site:
`kier` / `praisekier`, `defiantjazz`, `mde`, `waffle`, `wellness`, `breakroom`, `overtime`, `petey`, `irving`, `goat`, `milchick`, `cobel`, `selvig`, `helly`, `helena`, `dylan`, `burt`, `ortbo`, `eggbar`, `melonbar`, `principles`, `perpetuity`, `handshake`, `lexington`, `coldharbor`, `outie`, `innie`, `severance`.

Also try:
- Clicking the Lumon globe in the header nine times
- The Konami code (↑ ↑ ↓ ↓ ← → ← → B A)
- Copying text (the code detector is watching)
- Switching to another tab
- Leaving the terminal idle
- Opening the browser console

</details>



## **Usage**

1. Clone the repository:
   ```bash
   git clone https://github.com/RJoshi141/lumon.git
   cd lumon
   ```

2. Serve it locally (there is no build step):
   ```bash
   python3 -m http.server 8000
   ```
   Then open **http://localhost:8000**. Opening `index.html` directly also works, but a local server is more reliable.

3. Click once anywhere to allow sound (browsers block audio until you interact).

4. Enjoy refining data, as every compliant worker should.

### Testing tips

Progress is saved in `localStorage`. In the browser console:

```js
// Start over
Object.keys(localStorage).filter(k => k.startsWith('lumon.')).forEach(k => localStorage.removeItem(k))

// Jump straight to the fifth file
p = JSON.parse(localStorage['lumon.profile']); p.filesCompleted = 4; p.file.name = 'Cold Harbor'; localStorage['lumon.profile'] = JSON.stringify(p)
```

Refresh the page after running either line.



## **Project Structure**

| File | Purpose |
| --- | --- |
| `index.html`, `script.js` | The Macrodata Refinement terminal: intro, file folder, grid, bins, incentives |
| `common.js` | Shared sound engine, memos, modals, Music Dance Experience, easter eggs |
| `handbook.html`, `paintings.js` | The Lumon Employee Handbook and its 8-bit hallway paintings |
| `employee-reports.html`, `personnel.js` | Personnel Files: the security office console |
| `legacy.html`, `legacy.js` | Legacy Terminal: the Bead Refinement game |
| `styles.css` | Terminal styling: colors, glow, grid, bins, overlays |
| `pages.css` | Styling for the Handbook and Personnel pages |



## **Roadmap**

- ✓ Playable refinement with the Four Tempers and bins
- ✓ Employee Reports → Personnel Files
- ✓ Lumon Handbook and lore
- ✓ Sound effects and animations
- ✓ Show-accurate colors and glow
- Cryptic Message Board



## **References**

This interface draws inspiration from the *Severance* universe and uses the following resources as references for its design and structure:
- [Severance UI Design (HUDS+GUIS)](https://www.hudsandguis.com/home/2022/severance), the reference for the security console, the Overtime Contingency sequence and the bin and temper colors
- [Severance's Kier Eagan and the Lumon religion, explained (CBR)](https://www.cbr.com/severance-keir-eagan-lumon-religion-explained/), the reference for the Four Tempers' figures and the hallway paintings in the Handbook
- [Symbolism in Severance (Radio Russell)](https://radiorussell.substack.com/p/symbolism-in-severance), the source of the Handbook's "Overheard Theories" and the ether factory painting
- [Lumon Macrodata Refiner by passi.design](https://passi.design/lab/lumon/), which inspired the layout of the header and bins and the temper colors
- Visuals and style inspired by the Apple TV+ series *Severance*. Screen colors are sampled from the show footage in `img/`.



## **Contributions**

Contributions are welcome, but all code must meet Lumon’s exacting standards. Please ensure clarity, compliance, and refinement in every pull request.



## **License**

The **Lumon Interface** is an independent project inspired by the world of *Severance*. All rights to the show and its intellectual property belong to their respective owners.

---

Happy refining!

<img src="https://media.tenor.com/hFeyZCR_srYAAAAM/severance-dance.gif" alt="Lumon Set Piece Reference" width="110">
