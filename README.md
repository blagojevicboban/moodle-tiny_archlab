# ArchLab button for TinyMCE (tiny_archlab)

**Website:** [ArchLab on CodeLab Edu](https://codelabedu.com/computer-architecture-os-moodle) · [playground](https://codelabedu.com/play-archlab) · [free question packs](https://codelabedu.com/packs)

Inserts ArchLab exercises, shown by [filter_archlab](https://github.com/blagojevicboban/moodle-filter_archlab), into any
text edited with TinyMCE. Choose a ready exercise, optionally give it a title, and see it before you insert it. A double
click on an exercise edits it.

**Status: 1.0.0 stable.** The ready exercises of the filter: number tools, the processor, interrupts, data transfer, computer assembly, cabling, BIOS and faults, scheduling, memory and file permissions.

Needs `filter_archlab`. Moodle 4.5 to 5.3. Put the plugin in `lib/editor/tiny/plugins/archlab`.

Tests: `node --import ./tests/register.mjs --test tests/*.test.mjs`, with the filter next to this directory as
`moodle-filter_archlab` or its path in `FILTER_ARCHLAB`.

License: GNU GPL v3 or later.

## Support the project

This plugin is free and open source, and every feature in it stays free. If it is useful in your teaching, you can support its development:

- [Sponsor on GitHub](https://github.com/sponsors/blagojevicboban)
- [Donate via PayPal](https://paypal.me/blagojevicboban)

A donation is voluntary. It does not unlock features or buy support. Bug reports and ideas are just as welcome in the issue tracker of this repository.
