# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-02

### Added

- Guntamatic integration: local reading of the boiler's temperature and level sensors (`daqdesc.cgi` / `daqdata.cgi`), with a connection test button.
- Scene triggers `boiler_unreachable` and `boiler_reachable`, scene action `refresh_boiler`, and the `boiler_status` dashboard widget.
- Documentation and manifest texts in English, French, German and Spanish; new cover image.

### Removed

- The template's demo devices, weather example, scene entries and widget.

### Changed

- Checked the SDK: `@gladysassistant/integration-sdk` is already at its latest version (0.16.1).

[Unreleased]: https://github.com/gboulvin/gladys-guntamatic/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-guntamatic/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-guntamatic/releases/tag/v1.1.0
