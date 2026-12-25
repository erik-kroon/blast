# Third-party code

When you adapt code from another project, add its name, link, license text, and the files here that hold it.

## Blood Type

<https://github.com/ryanmiville/bloodtype>, MIT. The files here that hold code adapted from it:

- `calc/`: its calculator (`libs/calc`) and the tables of its units, dates, percent, currency, spoken-math and finance plugins
- `extend/work.blood`, `extend/helper/runtime.blood` and `extend/helper/sandbox.blood`: parts of its plugin host
- `find/`: `places.blood` and `match.blood` (`libs/search/query.blood`), `text.blood` (`fold.blood`), and `history.blood` (`usage.blood`)
- `mac/apps/`: `apps.blood`, `icons.blood`, `running.blood`, `watch.blood`, `pipe.blood`, and the script and block parts of `system.blood` and `color.blood`
- `mac/access/access.blood` and `mac/access/live.blood`: calls to Accessibility
- `mac/clipboard/clipboard.blood` and `mac/clipboard/paste.blood`: reading, writing and pasting
- `mac/menus/` (`menus.blood`, `keycaps.blood`, `live.blood`), `mac/login/login.blood`, and `mac/typing/` (`typing.blood`, `live.blood`): menus, opening at login, and the event tap
- `mac/panel/keys.blood`: hotkeys
- `remove/` and `mac/trash/trash.blood`: finding an app's files and moving them to the Trash
- `texts/placeholders.blood` and `texts/emoji.blood`: the ideas and the syntax of its snippets and emoji plugins

```text
MIT License

Copyright (c) 2026 The Blood Type contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Psychoscript

<https://github.com/anomalyco/psychoscript>, MIT, Copyright (c) 2026 Anomaly. An unchanged copy of its engine is in `extend/helper/engine/`, with its license.

## Unicode emoji data and CLDR

<https://github.com/unicode-org/cldr> (release 48.2) and <https://unicode.org/Public/emoji/>, Unicode License V3. The file here that holds data made from them:

- `texts/emoji_data.blood`: every emoji and symbol, its English name, and its keywords

```text
UNICODE LICENSE V3

COPYRIGHT AND PERMISSION NOTICE

Copyright © 2004-2026 Unicode, Inc.

NOTICE TO USER: Carefully read the following legal agreement. BY
DOWNLOADING, INSTALLING, COPYING OR OTHERWISE USING DATA FILES, AND/OR
SOFTWARE, YOU UNEQUIVOCALLY ACCEPT, AND AGREE TO BE BOUND BY, ALL OF THE
TERMS AND CONDITIONS OF THIS AGREEMENT. IF YOU DO NOT AGREE, DO NOT
DOWNLOAD, INSTALL, COPY, DISTRIBUTE OR USE THE DATA FILES OR SOFTWARE.

Permission is hereby granted, free of charge, to any person obtaining a
copy of data files and any associated documentation (the "Data Files") or
software and any associated documentation (the "Software") to deal in the
Data Files or Software without restriction, including without limitation
the rights to use, copy, modify, merge, publish, distribute, and/or sell
copies of the Data Files or Software, and to permit persons to whom the
Data Files or Software are furnished to do so, provided that either (a)
this copyright and permission notice appear with all copies of the Data
Files or Software, or (b) this copyright and permission notice appear in
associated Documentation.

THE DATA FILES AND SOFTWARE ARE PROVIDED "AS IS", WITHOUT WARRANTY OF ANY
KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT OF
THIRD PARTY RIGHTS.

IN NO EVENT SHALL THE COPYRIGHT HOLDER OR HOLDERS INCLUDED IN THIS NOTICE
BE LIABLE FOR ANY CLAIM, OR ANY SPECIAL INDIRECT OR CONSEQUENTIAL DAMAGES,
OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS,
WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION,
ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THE DATA
FILES OR SOFTWARE.

Except as contained in this notice, the name of a copyright holder shall
not be used in advertising or otherwise to promote the sale, use or other
dealings in these Data Files or Software without prior written
authorization of the copyright holder.

SPDX-License-Identifier: Unicode-3.0
```

## Omarchy

<https://github.com/omacom/omarchy>, MIT, Copyright (c) David Heinemeier Hansson. No code or theme of it is here. `app/theme.blood` reads the names and the layout of its `colors.toml`, so that its themes work in blast.
