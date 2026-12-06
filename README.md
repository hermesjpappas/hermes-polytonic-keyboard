# Ἑρμῆς Polytonic 1.0.0

A letter-first Greek keyboard for Keyman. Type the letter first, then add its breathing, accent or other marks in any order. The physical layout uses standard Modern Greek alphabet positions. The Android touch layout has dedicated diacritic keys.

**[Download the installable keyboard](https://github.com/hermesjpappas/hermes-polytonic-keyboard/raw/refs/heads/main/downloads/hermes_polytonic.kmp)** and open it with [Keyman](https://keyman.com/). Select **Ἑρμῆς Polytonic** and try typing `E<rmh~w` for **Ἑρμῆς**. Both `v+~<` and `v<~+` produce **ᾧ**. Repeat an active mark to remove it. Use a backslash before a shortcut for literal punctuation.

Open [welcome.htm](welcome.htm) for keyboard positions, shortcuts, editing examples and installation instructions. This independently written keyboard generates its own transition tables from base letters, combining marks, conflict rules and Unicode normalization.

## Rebuild

The release was built on Windows with Node.js 24.22.3 and the official @keymanapp/kmc 18.0.255. From this directory run:

~~~sh
npm install --no-save @keymanapp/kmc@18.0.255
node generate.mjs
npx --no-install kmc build hermes_polytonic.kmn
npx --no-install kmc build hermes_polytonic.kps
~~~

generate.mjs is the editable source for physical positions, composition and touch layouts. It emits the included KMN and Keyman touch-layout files. The first compilation produces a desktop KMX and mobile JavaScript. The second packages them with welcome.htm. The package ID is hermes_polytonic, with language tags el and grc.

## Verification

~~~sh
node cases.mjs
node test-mobile.mjs
~~~

On Windows, run ./test-windows.ps1 from 64-bit PowerShell with Keyman Desktop 18 installed. The harness loads the compiled KMX in Keyman Core and applies its edit actions to an in-memory text buffer. It neither activates an input method nor sends keystrokes to an application.

Release results on Windows, 5 December 2026:

- The KMN and KPS compiled successfully without warnings.
- All 125 test sequences passed through Keyman Core 18.0.255.0. They exercise postfix input, capitals, sigma positions, rho, aliases, literal punctuation, conflicts, individual removal, normalization and multiple mark orders.
- The same 125 sequences passed against the compiled JavaScript using a small test adapter. Another 40 checks dispatched the 10 dedicated touch marks across both layers of both layouts.
- Live typing was also confirmed in ChatGPT on Windows, including input from a Bluetooth Corne. macOS and Android device testing is pending.

The installed KMP carries the compiled targets. To rerun tests from the source ZIP, build the KMN first. For a device check use the examples in welcome.htm, including the same word in a plain text editor and a ChatGPT draft.
