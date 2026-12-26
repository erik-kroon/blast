# Speed

Blast has limits that every feature has to fit in, all of them switched on. A change that breaks one doesn’t go in.

| | Measured | Limit |
| --- | --- | --- |
| Work for one key press, 99th percentile | 1.9, 1.9, 2.1, 2.4, 4.4 and 4.8 ms | 4 ms |
| The same, median | 1.3 to 1.6 ms | |
| From the hotkey reaching Blast to the window being there, median | 4.1, 4.5 and 6.0 ms | 10 ms |
| CPU while hidden | 0.03% of one core | 0.1% |
| CPU while hidden, and four programs keep building in the same folders | 0.02% of one core | 0.1% |
| Memory while hidden | 30 MB | 40 MB |

These are from an Apple M6 with 32 GB, a 120 Hz display and macOS 27.3, on 26 December 2026. The Mac was busy with other work, at a load of 8 to 19 on 12 cores. Two runs of keys went over the limit. The same builds stayed at about half of it in the other four, so the busy Mac is the likely reason.

- **Keys:** six runs of 1,560 keys, 16 ms apart, with 112 apps, 539 pages of System Settings, 200 open tabs and 400 things in the inbox to search.
- **Window:** three runs of 240 openings. It ends when macOS lists the window. The time between your finger and macOS telling Blast is not in it, because nothing here can measure that.
- **Hidden:** 10 seconds in which nothing happens, and 60 seconds in which four made-up compilers write files.
- **Memory:** with the file index and the clipboard history open. Right after you used every tool and looked at code it is 42 MB, and half a minute later 41.

- **Code in color:** the first lines beside a file of code are there after 35 ms, and all that shows and about a page more after 209 ms. A worker does it, so no key waits. It took 111 ms while each line was read by itself, but then a comment of several lines was taken for code.

On 25 December 2026, finding a file among 898,000 took less than 0.5 ms at the median. That was not measured again.

## How it gets there

- The window is built once, at startup, and the empty screen is drawn before you press the hotkey.
- One thread owns everything you see. Whatever has to wait happens elsewhere, and an answer that comes too late is dropped.
- Opening, closing and typing have no animation.
- There is no web view. Blast draws every pixel of its window itself.

## Measure your own Mac

```sh
blast bench keys
blast bench show
blast bench memory
blast bench hidden
```

They run off screen, with made-up files, and none of them takes the keyboard. `keys`, `show` and `memory` take about a minute each, and `hidden` takes a little longer. `blast bench` lists the others.

Numbers differ by up to 40% from one run to the next while a Mac is busy, so take a few.
