# Third-party notices

## ProCraft painting engine

The optional `procraft-wasm` browser engine depends on
[ProCraft](https://github.com/bearcraft-studios/procraft), pinned to immutable upstream revision
`b87e46843b9886d3769586dd6bd41aaba6deb9cd` (9 December 2026).

The ProCraft workspace declares **MIT OR Apache-2.0**. The corresponding upstream license texts are
preserved in:

- `LICENSES/PROCRAFT-MIT.txt`
- `LICENSES/PROCRAFT-APACHE-2.0.txt`

The adapter fetches ProCraft as a Cargo Git dependency; it does not copy ProCraft source files,
stock brush images, or other artwork into DrawMaster. The upstream notices and any applicable
attribution requirements must accompany distributed builds that include the dependency.

These third-party notices apply to ProCraft only. They do not grant an open-source license to
DrawMaster's own code or assets; the repository's top-level README describes its separate licensing
status.
