# Changelog

All notable changes to NXBlogger are recorded here, one entry per day (DD-MM-YYYY).

## 12-12-2026 – version 1.1.0

### What's new and About
- New **What's new / About** window with two tabs, in the NXBlogger look (rounded white card, pill tabs, light blue).
  - *What's new* shows short, plain-language notes for the blog's author, newest first, from the new file
    `doc/whats_new.md` (one section per day: `## v.DDMMYYYY — headline`, bullets `- **Lead** — text`), read by
    `nxblogger/whatsnew.py` and served as JSON at `/api/whatsnew`. The technical history stays in this CHANGELOG.
  - *About* shows the NXBlogger version (1.1.0 · v.DDMMYYYY), the blog, the author, the source code link, the user guide,
    the GPLv3 license and what it is built with.
- **✨ What's new** with the version badge (`v.DDMMYYYY`, the newest heading of `doc/whats_new.md`) in the Maintenance bar;
  the badge is highlighted until the newest notes have been opened (remembered in the browser).
- **About** link in the footer of every page, for visitors too. The window also opens from an address ending in
  `#about` or `#whatsnew`, and closes with ×, Esc or a click outside it.
- The PDF user guide is served by the blog at `/doc/NXBlogger-Guide.pdf` (only `.pdf` files of the `doc` folder).
- New `static/js/info.js`; tests for the notes parser, `/api/whatsnew`, the links and the PDF route.

### License and documentation
- NXBlogger is now licensed under the **GNU General Public License v3.0** (`LICENSE`).
- README rewritten in the same style as the author's other projects: introduction with screenshots, features, documentation,
  requirements, software architecture, installation, writing posts, WordPress import, updating, backup / export / restore,
  configuration, local development, project structure, URL endpoints, troubleshooting, acknowledgements, contributing and license
  (with *Credit and commercial use*).
- New `CITATION.cff` for GitHub's *Cite this repository* button.
- New screenshots `doc/NXBlogger_Main_Screen_1.png` and `doc/NXBlogger_Editor_1.png` (a demo blog) for the README.
- README corrections: the restore steps now end with `update.sh --force` (fixes permissions for both `/opt` and home-folder
  installs), and copying backups off the server is described for both install types.

## 03-11-2026 – version 1.0.1

### WordPress import
- Removes the empty paragraphs and extra blank lines that the WordPress block editor leaves behind, so the HTML view in the editor stays tidy.
- Tested with a real WordPress 7.1 export: 12 block-editor posts and 220 images imported, no image links left pointing to the old site.

### Blog
- Block-editor galleries (`wp-block-gallery`) are shown as an image grid; a gallery with one image is shown as a normal centred image.
- Tall portrait photos are limited to 80 % of the screen height and centred instead of filling the whole page.

### Installer
- Works on servers that already run other nginx sites: the nginx default site is no longer disabled.
- Stops with a clear message if another enabled nginx site already uses the blog's domain name, or if the internal
  app port (`--app-port`, default 8801) is taken by another program.
- Messages mention the Lightsail firewall as well as AWS security groups. README section 4.1 covers shared servers.
- The code can live in a home folder (e.g. `/home/ubuntu/nxblogger`). The service then runs as that user, and
  `update.sh` runs git and pip as the folder's owner, so files stay owned by that user and the user's own GitHub key is used.
  nginx serves a copy of the static files from `/var/lib/nxblogger/static`, because it may not read home folders.
- The data folder uses a shared `nxblogger` group, with the setgid bit on folders, so nginx can always read uploads.
- The service sets `HOME` to the data folder, because newer gunicorn versions keep a control socket in `$HOME`.
- `manage.py import-wp` gives a clear message instead of a Python error when the export file or uploads zip is missing.
- Fixed: the database backup made by `update.sh` kept only the newest 10 files and thereby also deleted older nightly
  backups. Both now keep the newest 30.

### Documentation
- New `doc/NXBlogger-Guide.pdf`: installation, update, backup and user guide (19 pages, with screenshots).

### Repository
- `wp_backup/` is git-ignored, so WordPress export and backup files placed there are never committed.

## 31-10-2026 – version 1.0.0

First version.

### Blog
- Public blog with a calm light blue theme, rounded buttons and a mobile-friendly layout.
- Front page with post cards (cover image, date, summary) and pagination.
- Single post page with tags, previous/next links and a click-to-zoom image lightbox.
- Archive page (posts by year and a tag list), tag pages, search and an RSS feed (`/feed.xml`).
- Old WordPress links (`/2021/05/03/slug/`, `/2021/05/slug/`, `/?p=123`) redirect to the new post URLs.

### Maintenance
- Login for one admin user (name chosen at install, default `admin`). The password is stored only as a salted scrypt hash and can be changed under Settings.
- Login throttling (5 failed attempts per 15 minutes per IP address) and CSRF protection on all forms.
- Post list with search, a status filter, and publish/unpublish, edit and delete actions.
- Rich text editor: headings, bold/italic/underline/strikethrough, lists, quotes, code blocks, links, a divider, and an HTML source view.
- Images can be added with the Image button (several at once), by pasting a screenshot from the clipboard (Ctrl+V) or by dragging and dropping files. Inline base64 images are stored as files.
- Draft or published status, editable publish date, tags, custom URL slug and optional summary. Ctrl+S saves.
- Settings for blog title, subtitle, footer text and posts per page.
- All post HTML is sanitised before saving (no scripts or inline event handlers; iframes only from YouTube and Vimeo).

### WordPress import
- Imports WordPress WXR export files (Tools → Export) from the web page or the command line (`manage.py import-wp`).
- Converts classic-editor text into paragraphs, and handles the block editor, `[caption]`, `[gallery]`, `[embed]`, `[video]`/`[audio]` and YouTube links.
- Imports categories and tags, featured images, drafts (optional) and pages (optional).
- Copies images from a `wp-content/uploads` zip or folder, or downloads them from the old site, and rewrites image links to the local copies.
- Can be re-run safely: posts imported earlier are skipped, or updated if you choose that option.

### Deployment
- `install.sh` for Ubuntu 24.04: system packages, service user, Python venv, gunicorn systemd service, nginx HTTPS on a port you choose (default 8800), and a Let's Encrypt certificate for your domain with automatic renewal. Options `--domain`, `--title` and `--admin-user` set up your own blog. A self-signed certificate is used until Let's Encrypt succeeds.
- `update.sh`: pulls from GitHub, updates packages, backs up and migrates the database, refreshes the nginx/systemd config, restarts the service and runs a health check.
- Optional daily automatic update timer, a daily database backup timer, and `manage.py backup` for full backups.
- `nxblogger-manage` helper command on the server.
