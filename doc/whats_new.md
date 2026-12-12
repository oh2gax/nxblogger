# What's new in NXBlogger

Short notes for the blog's author, newest first. Each version is one day of development
(v.DDMMYYYY). The full technical history is in CHANGELOG.md. The newest heading gives the
version shown in the Maintenance bar and in *About*.

Format: `## v.DDMMYYYY — headline`, then one bullet per change, `- **Lead** — text`.
A long bullet may continue on the next lines, indented by two spaces.

## v.12122026 — What's new and About, and NXBlogger is now under the GPLv3

- **What's new** — this window: short notes of new features and fixes, newest first. When you are logged in, *✨ What's new* in the Maintenance bar shows the version; it is highlighted until you have read the newest notes.
- **About** — the *About* link at the bottom of every page tells which NXBlogger version runs the blog, who made it, where the source code is and under which license.
- **User guide at hand** — *About* has a link to the 19-page PDF user guide (installation, writing posts, WordPress import, updating, backups), served by the blog itself.
- **New license** — NXBlogger is now free software under the GNU General Public License v3.0. You may use, study, change and share it, also commercially; a version you distribute must stay open source under the same license. The details are under *License* in the README.

## v.03112026 — Smoother WordPress import, nicer photos and easier installation

- **Tidier imported posts** — the empty paragraphs and blank lines that the WordPress block editor leaves behind are removed, so the HTML view of the editor stays clean.
- **Galleries as a grid** — galleries from the WordPress block editor are shown as a neat grid of pictures; a gallery with only one picture is shown as a normal centred image.
- **Tall photos fit the screen** — portrait photos are limited to 80 % of the screen height and centred, instead of filling the whole page.
- **Shares a server with other websites** — the installer leaves your other nginx sites alone, so several sites can share port 443 and the blog gets addresses without a port number. It stops with a clear message if another site already uses the same name.
- **Install in your home folder** — the code can also live in your home folder; the blog then runs as you, like your other programs, and `update.sh` keeps the files yours.
- **Clear import messages** — a missing export file or uploads zip now gives a plain message instead of a long error.
- **Backups kept properly** — the backup made during an update no longer removes older nightly backups; the newest 30 are kept.
- **User guide** — a printable 19-page PDF guide with screenshots is in the `doc` folder.

## v.31102026 — The first version

- **Write and publish** — a calm editor where the text looks just as it will in the blog: headings, lists, quotes, links and code. Keep a post as a draft until it is ready; Ctrl+S saves.
- **Pictures the easy way** — paste a screenshot straight into the editor with Ctrl+V, drag & drop image files, or pick them with the Image button. Readers can click a picture to see it larger.
- **Tags, archive, search and RSS** — tag pages, a year-by-year archive, search of titles and text, and an RSS feed for feed readers.
- **Move from WordPress** — import posts, drafts, dates, tags, captions, galleries and images from WordPress's own export file; old WordPress links lead to the new posts.
- **Safe and simple to run** — one command installs the blog with a free HTTPS certificate, one command updates it from GitHub, and the database is backed up every night.
