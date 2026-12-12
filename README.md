# NXBlogger

A small, calm **blog publishing system** written in Python (**Flask**), served by **gunicorn** behind **nginx** with HTTPS. It is made for one author who wants to write posts with text and pictures — without plugins, comments, trackers or a heavy admin panel. Images go into a post the easy way: **paste a screenshot straight into the editor (Ctrl+V)**, drag & drop files, or pick them from a folder.

An existing **WordPress** blog can be moved over from WordPress's own export file: posts, drafts, publish dates, tags, captions, galleries, featured images and the image files themselves. Old WordPress links keep working — they are redirected to the new addresses.

Everything is stored in one **SQLite** database file plus an uploads folder, so the whole blog is easy to back up, copy and inspect. A one-command installer sets up the service, nginx and a free **Let's Encrypt** certificate on Ubuntu 24.04 LTS, and `update.sh` brings in new versions from GitHub.

![NXBlogger front page — the post list with thumbnails, dates and summaries](doc/NXBlogger_Main_Screen_1.png)

*The front page of a demo blog: newest posts as cards with thumbnail, date, title and summary, the search box and the Archive link. The light blue theme with rounded buttons is the same on phones.*

> **📘 User guide:** a printable 19-page guide with screenshots — installation, writing posts, WordPress import, updating, backup and restore — is in [doc/NXBlogger-Guide.pdf](doc/NXBlogger-Guide.pdf).

Examples in this README use `blog.example.com` and the admin user `admin` — replace them with your own values.

---

## Features

- **Calm, simple layout** — light blue theme, rounded buttons, readable typography; works on desktop, tablet and phone
- **Rich text editor** — headings, bold / italic / underline / strikethrough, lists, quotes, code blocks, links, divider, undo / redo and an HTML source view; **Ctrl+S** saves
- **Images the easy way** — paste a screenshot from the clipboard (**Ctrl+V**), drag & drop one or more files, or use the Image button; PNG, JPEG, GIF and WebP up to 25 MB; pasted Word / web images (inline base64) are stored as files too
- **Drafts and publish dates** — keep a post as a draft until it is ready, back-date or re-date posts freely
- **Tags, archive, search and RSS** — tag pages, a year-by-year archive with a tag list, full-text search of titles and text, and an RSS feed at `/feed.xml`
- **Click-to-zoom images** — readers can open any picture larger; tall portrait photos are kept within the screen
- **WordPress import** — from the standard WXR export (Tools → Export) in the browser or on the command line:
  - classic-editor text converted into paragraphs and line breaks like WordPress shows them; block-editor (Gutenberg) content cleaned
  - `[caption]` → image with caption, `[gallery]` and block galleries → image grid, YouTube links → embedded player
  - categories and tags → tags, drafts → drafts, featured images → thumbnails
  - images copied from a `wp-content/uploads` zip or folder, or downloaded from the old site, and links rewritten to the local copies
  - old addresses such as `/2025/08/12/post-name/` and `/?p=123` redirect to the new posts; safe to run again
- **Maintenance pages** — post list with search, status filter and Publish / Unpublish / Delete; settings for title, subtitle, footer text and posts per page; password change
- **Security** — one admin user with a salted **scrypt** password hash (never stored in plain text), login throttling (5 attempts / 15 min per IP), CSRF tokens on every form, all post HTML sanitised with **nh3** (iframes only from YouTube and Vimeo), hardened systemd service
- **One-command install** — `install.sh` sets up packages, service user, Python environment, database, nginx, the systemd service and a **Let's Encrypt** certificate with automatic renewal; safe to run again
- **Shares a server nicely** — adds one nginx site and leaves the others alone; several sites can share port 443; the code can live in `/opt` or in your home folder
- **Updates from GitHub** — `update.sh` pulls, backs up the database, migrates it, refreshes the configuration, restarts and health-checks the service; optional nightly automatic update
- **Backups** — daily database backup (newest 30 kept), full backups (database + images) with one command, and a plain SQLite file you can open in any SQLite tool
- **What's new and About** — *✨ What's new* in the Maintenance bar shows short notes of new features, newest first, with the version highlighted until you have read them; the *About* link in every page's footer shows the version, the source code, the license and the user guide
- **No external dependencies in the browser** — no CDNs, web fonts, analytics or cookies besides the admin login

![The post editor — toolbar, text with a pasted image, and the Publish box](doc/NXBlogger_Editor_1.png)

*The editor: formatting toolbar, the text exactly as it will look in the blog, and the Publish box with status, date, tags and the Save buttons.*

---

## Documentation

| Document | Contents |
|---|---|
| [doc/NXBlogger-Guide.pdf](doc/NXBlogger-Guide.pdf) | Installation, update, backup and user guide (19 pages, with screenshots): overview, server / DNS / firewall, installer and certificate, writing and managing posts, what visitors see, WordPress import, updating, backup / export / restore, configuration reference, troubleshooting and a command cheat sheet |
| [doc/whats_new.md](doc/whats_new.md) | Short notes for the blog's author, newest first, shown in the *What's new* window of the blog |
| [CHANGELOG.md](CHANGELOG.md) | All changes in technical detail, one entry per day (DD-MM-YYYY) |
| This README | The same topics in short, plus the software architecture, project structure and URL endpoints |

---

## Requirements

| Item | Details |
|---|---|
| Server | **Ubuntu 24.04 LTS**, e.g. AWS EC2 (t3.micro / t3.small) or AWS Lightsail; 1 GB of memory and 10+ GB of disk are enough |
| Domain name | A DNS name for the blog, e.g. `blog.example.com`, with an **A record** pointing to the server's fixed public IP (AWS *Elastic IP*, Lightsail *Static IP*) |
| Open ports | **TCP 80** (Let's Encrypt validation and redirect) and the HTTPS port — **443**, or any other port such as **8800** |
| Access | SSH login with a user that can use `sudo` |
| Python | 3.12 (comes with Ubuntu 24.04); the packages in `requirements.txt` are installed into a virtual environment by the installer |

---

## Software Architecture

```
 Browser ──HTTPS──▶ nginx ──────────────▶ gunicorn (127.0.0.1:8801) ──▶ NXBlogger (Flask)
 (visitors, you)     │  TLS (Let's Encrypt)      systemd service              │
                     │  /uploads/  ─────────────────────────────────────┐     ├─▶ SQLite database
                     │  /static/   ──────────────────────────────┐      │     │   /var/lib/nxblogger/data/nxblogger.db
                     ▼                                           ▼      ▼     └─▶ uploads folder
               port 80: ACME challenge + redirect        /var/lib/nxblogger/static, /uploads
```

- **nginx** terminates HTTPS on the chosen port, serves the images (`/uploads/`) and the style and script files (`/static/`) directly, and passes everything else to the application. Plain `http://` sent to the HTTPS port is redirected, and port 80 answers only the Let's Encrypt challenge and redirects to HTTPS.
- **gunicorn** runs the Flask application as the systemd service `nxblogger`, listening only on `127.0.0.1:8801`. The service runs as its own `nxblogger` user (code in `/opt`) or as the owner of the code folder (code in a home folder), with `ProtectSystem=strict`, `ProtectHome=read-only`, `NoNewPrivileges` and write access only to the data folder.
- **SQLite** (WAL mode) holds the posts, tags, settings, the admin user and the login throttling; the schema is created and migrated automatically on start-up and by `update.sh`.
- **Images** are validated with Pillow and stored as files under `/var/lib/nxblogger/uploads/YYYY/MM/` (WordPress images under `uploads/wp/`). A shared group `nxblogger` with set-group-ID folders lets nginx read new files.
- **Post HTML** is cleaned with nh3 on every save and import: no scripts, styles or event handlers; links get `rel="noopener noreferrer"`.
- **Configuration** is in `/etc/nxblogger/nxblogger.env` (root and the service only); the blog title, subtitle, footer and posts per page are stored in the database and edited on the Settings page.
- **Timers:** a daily database backup (03:30) and, if enabled, a nightly `update.sh` run (about 04:00). Certificates are renewed by Ubuntu's `certbot.timer`, after which nginx is reloaded.

### Where things live on the server

| What | Where |
|---|---|
| Program (git clone) | `/opt/nxblogger` — or a folder in your home, e.g. `/home/ubuntu/nxblogger` |
| Python virtual environment | `<program folder>/venv` |
| Configuration | `/etc/nxblogger/nxblogger.env` |
| Database (SQLite) | `/var/lib/nxblogger/data/nxblogger.db` |
| Uploaded images | `/var/lib/nxblogger/uploads/` |
| Static files served by nginx | `/var/lib/nxblogger/static/` (copied from the program at install / update) |
| Backups | `/var/lib/nxblogger/backups/` |
| TLS certificate links | `/etc/nxblogger/ssl/` (→ Let's Encrypt, or a self-signed fallback) |
| nginx site | `/etc/nginx/sites-available/nxblogger` |
| Services and timers | `nxblogger.service`, `nxblogger-backup.timer`, `nxblogger-update.timer` |
| Management command | `/usr/local/bin/nxblogger-manage` |

---

## Installation

### 1. Prepare the server, DNS and firewall

1. Create an **Ubuntu Server 24.04 LTS** instance and give it a fixed public IP (AWS: *Elastic IP*; Lightsail: *Static IP*).
2. DNS: create an **A record** `blog.example.com → <server IP>`. When you move an existing blog, lower the record's TTL to about 300 s a day in advance.
3. Firewall — **AWS EC2:** security group; **Lightsail:** instance → *Networking* → IPv4 **and** IPv6 firewall:

   | Port | Why |
   |---|---|
   | TCP 22 | SSH (preferably only from your own IP) |
   | TCP 80 | Let's Encrypt validation and renewal, redirect to HTTPS |
   | TCP 443 (or e.g. 8800) | the blog (HTTPS) |

   If `ufw` is enabled on the server, open the same ports there, e.g. `sudo ufw allow 22,80,443/tcp`.
4. Update Ubuntu and reboot if asked:

   ```bash
   sudo apt-get update && sudo apt-get -y upgrade
   sudo reboot
   ```

### 2. Clone the repository

```bash
sudo apt-get install -y git
sudo git clone https://github.com/oh2gax/nxblogger.git /opt/nxblogger
```

**Or in your home folder**, as your own user and without `sudo` — the service then runs as you, like your other home-folder programs. Use `~/nxblogger` instead of `/opt/nxblogger` in all commands:

```bash
git clone https://github.com/oh2gax/nxblogger.git ~/nxblogger
```

### 3. Run the installer

```bash
sudo bash /opt/nxblogger/install.sh --domain blog.example.com --port 443 --title "My Blog" --admin-user admin
```

The installer asks for the **admin password** (at least 8 characters), then:

1. installs the system packages (Python, nginx, certbot, sqlite3 …),
2. creates the service user and the data folders under `/var/lib/nxblogger`,
3. writes `/etc/nxblogger/nxblogger.env` with a random secret key,
4. creates the Python virtual environment and the database,
5. configures nginx and starts the `nxblogger` service,
6. requests a **Let's Encrypt** certificate and sets up automatic renewal,
7. enables the daily database backup.

Then open **https://blog.example.com/**. The maintenance pages are at **https://blog.example.com/admin/** (there is also a small *Login* link in the footer).

| Option | Default | Meaning |
|---|---|---|
| `--domain NAME` | – (required) | DNS name of the blog |
| `--port N` | `8800` | public HTTPS port — `443` gives addresses without a port number |
| `--title TEXT` | `My Blog` | blog title (can be changed later in Settings) |
| `--admin-user NAME` | `admin` | admin user name |
| `--admin-password PW` | asked | initial admin password |
| `--email ADDR` | – | optional e-mail registered with Let's Encrypt |
| `--app-port N` | `8801` | internal gunicorn port (127.0.0.1 only) |
| `--self-signed` | – | skip Let's Encrypt (browsers will warn) |
| `--auto-update` / `--no-auto-update` | off | nightly automatic `update.sh` run |

The installer is **safe to run again** at any time — to change an option (e.g. `--port 8800`), to retry the certificate or to turn automatic updates on. Posts, images, password and settings are kept.

### 4. The HTTPS certificate

- Let's Encrypt validates the name over **port 80**, so the DNS name must already point to the server and port 80 must be open. The certificate is for the name, not the port, so it also works on e.g. 8800.
- Until it succeeds, the blog runs with a temporary self-signed certificate. Fix the cause and run the installer again. Let's Encrypt allows only a few failed attempts per hour — check the DNS first, e.g. `dig +short @1.1.1.1 blog.example.com`.
- Renewal is automatic (`certbot.timer`; nginx is reloaded afterwards). Test it with `sudo certbot renew --dry-run`.

### 5. Servers that already run other websites

NXBlogger adds one nginx site file and leaves the other sites and their `certbot --nginx` certificates alone.

- **Several sites can share port 443** — nginx picks the site by its name. Use `--port 443` for clean addresses.
- **Same name in another site:** if another enabled nginx site already has `server_name blog.example.com` (an old blog, for example), the installer stops and names the file. Disable that site first.
- **Internal port taken:** if another program uses `127.0.0.1:8801`, the installer stops; choose a free port with `--app-port N` (check with `sudo ss -ltnp`).
- **Certificates:** NXBlogger gets its own certificate with certbot's *webroot* method; other certificates are not affected.
- nginx restarts once during installation, so other sites pause for about a second.

### 6. Check that everything works

```bash
systemctl status nxblogger --no-pager       # active (running)
curl -s https://blog.example.com/healthz     # {"status": "ok"}
```

---

## Writing posts

- **Maintenance → New post** — type the title and the text; the text appears just as it will look in the blog. Choose *Draft* or *Published* and click **Save** (or press **Ctrl+S**); *Save & view* opens the post afterwards.
- **Images:**
  - **Paste** — take a screenshot (Windows **Win+Shift+S**, Mac **Cmd+Ctrl+Shift+4**) or copy an image, click in the text and press **Ctrl+V**
  - **Drag & drop** — one or more image files from your file manager into the text
  - **Image** button — choose one or more files
  - PNG, JPEG, GIF and WebP up to 25 MB each. Click an image and press Delete to remove it. The first image of a post is its thumbnail on the front page.
- **Publish box:** status, publish date, tags (comma separated) and under *More options* the URL slug and a custom summary (empty = automatic).
- **HTML** shows the HTML source for fine-tuning. All HTML is cleaned when it is saved (scripts removed; YouTube and Vimeo iframes allowed).
- **Maintenance → Posts** has search, a status filter and Edit / View / Publish / Unpublish / Delete for each post.
- **Maintenance → Settings:** blog title, subtitle, footer text, posts per page, and **Change password** (at least 8 characters). Forgot the password? `sudo nxblogger-manage set-password` on the server. After 5 failed logins from the same IP address, login is blocked for 15 minutes.

The [user guide](doc/NXBlogger-Guide.pdf) shows every screen.

---

## Importing from WordPress

### 1. Export from WordPress

1. WordPress admin → **Tools → Export → All content → Download Export File** — an `.xml` file with posts, drafts, tags, categories and dates.
2. The images are **not** in that file. Get the `wp-content/uploads` folder as a **zip** (hosting file manager, FTP, or a backup plugin such as UpdraftPlus and its `…-uploads.zip`) — or let the importer **download them from the old site** while it is still online.

> **Moving the blog to a new server?** Take the export and the images **before** you point the DNS name to the new server.

### 2. Import in the browser (small and medium blogs)

**Maintenance → Import**: choose the `.xml` file and, optionally, the uploads `.zip`, tick the options and click **Start import**. Uploads up to 200 MB are accepted (`NXB_MAX_UPLOAD_MB`).

### 3. Import on the command line (large blogs)

Copy the files to the server (e.g. with WinSCP, or `scp export.xml uploads.zip user@blog.example.com:~/`), then:

```bash
sudo nxblogger-manage import-wp ~/export.xml --uploads ~/uploads.zip
# or, without a zip, while the old site is still online:
sudo nxblogger-manage import-wp ~/export.xml --download-images
```

| Option | Meaning |
|---|---|
| `--uploads FILE\|DIR` | zip file or folder with `wp-content/uploads` |
| `--download-images` | download missing images from the old site |
| `--skip-drafts` | do not import drafts (by default they become drafts) |
| `--include-pages` | also import WordPress pages, as ordinary posts |
| `--update-existing` | overwrite posts imported earlier |

Posts imported earlier are recognised by their WordPress ID and skipped, so the import is safe to run again. Image links to `…/wp-content/uploads/…` are rewritten to `/uploads/wp/…` when the file has been copied or downloaded; the report tells you if some images still point to the old site.

---

## Updating

Publish your changes on GitHub, then on the server:

```bash
sudo bash /opt/nxblogger/update.sh
```

`update.sh`:

1. fetches from GitHub and stops if there is nothing new (`--force` re-applies anyway, e.g. after editing the settings file),
2. shows the new commits and fast-forwards the code — git and pip run as the owner of the code folder, so a home-folder install stays yours,
3. backs up the database (together with the nightly backups the newest 30 are kept),
4. updates the Python packages from `requirements.txt` and migrates the database,
5. regenerates the nginx and systemd configuration from the templates in `deploy/` and reloads nginx,
6. restarts the service and checks that it answers — if not, it prints the commands to roll back.

**Automatic updates:** `sudo bash /opt/nxblogger/install.sh --auto-update` runs `update.sh` every night at about 04:00 (`--no-auto-update` turns it off; log: `journalctl -u nxblogger-update`).

Don't edit files in the program folder on the server: `update.sh` refuses to run if it finds local changes. Undo them with `git -C <program folder> checkout -- .` (with `sudo` for `/opt`).

### Your own changes

To change the code, **fork** the repository on GitHub, clone your fork on the server instead of the original, and publish your changes there — `update.sh` then pulls from your fork. `.gitattributes` keeps Unix line endings, so the scripts work on Ubuntu even when edited on Windows.

**Private fork?** Give the server a read-only *deploy key*. Run these as the user that will own the code (yourself for a home-folder install, `sudo -i` for `/opt`); the `github-nxblogger` host alias keeps the key apart from other GitHub keys:

```bash
ssh-keygen -t ed25519 -f ~/.ssh/nxblogger_deploy -N ""
printf 'Host github-nxblogger\n  HostName github.com\n  IdentityFile ~/.ssh/nxblogger_deploy\n  IdentitiesOnly yes\n' >> ~/.ssh/config
chmod 600 ~/.ssh/config
cat ~/.ssh/nxblogger_deploy.pub
# GitHub → repo → Settings → Deploy keys → Add deploy key (write access off), paste the key
git clone git@github-nxblogger:<your-github-user>/nxblogger.git ~/nxblogger
```

---

## Backup, export and restore

The whole blog is the **database plus the uploads folder**.

- **Every night at 03:30** a copy of the database is saved to `/var/lib/nxblogger/backups/` (newest 30 kept); `update.sh` makes one more before every update.
- **Full backup** — the database and all images in one `.tar.gz`, safe to make while the blog is running:

  ```bash
  sudo nxblogger-manage backup --keep 5        # nxblogger-full-YYYYMMDD-HHMMSS.tar.gz, five newest kept
  sudo nxblogger-manage backup --db-only       # database only
  ```

- **Keep a copy off the server:** download the backups now and then (e.g. with WinSCP from `/var/lib/nxblogger/backups/`; with code in your home folder your own user can read them, otherwise copy them out with `sudo cp` first), or turn on automatic snapshots at your cloud provider (Lightsail: instance → *Snapshots*).
- **Look inside:** the database is a normal SQLite file — open it with *DB Browser for SQLite*, or on the server:

  ```bash
  sqlite3 /var/lib/nxblogger/data/nxblogger.db "select published_at, status, title from posts order by published_at"
  ```

  Tables: `posts` (title, slug, HTML content, summary, status, dates), `post_tags`, `settings` and `users` (only the password hash). Explore a copy rather than the live file.

**Restore** a full backup (on the same server, or on a new one after running the installer):

```bash
sudo systemctl stop nxblogger
mkdir -p /tmp/restore
sudo tar -xzf nxblogger-full-YYYYMMDD-HHMMSS.tar.gz -C /tmp/restore
sudo cp /tmp/restore/nxblogger.db /var/lib/nxblogger/data/nxblogger.db
sudo rm -f /var/lib/nxblogger/data/nxblogger.db-wal /var/lib/nxblogger/data/nxblogger.db-shm
sudo cp -a /tmp/restore/uploads/. /var/lib/nxblogger/uploads/
sudo bash /opt/nxblogger/update.sh --force      # fixes file permissions and starts the blog
```

---

## Configuration

Settings are given to the installer and kept in `/etc/nxblogger/nxblogger.env` (readable only by root and the service). After editing the file by hand, apply it with `sudo bash /opt/nxblogger/update.sh --force`. An example is in [deploy/nxblogger.env.example](deploy/nxblogger.env.example).

| Variable | Default | Meaning |
|---|---|---|
| `NXB_DOMAIN` | – | server name and certificate name |
| `NXB_HTTPS_PORT` | 8800 | public HTTPS port (nginx) |
| `NXB_APP_PORT` | 8801 | internal gunicorn port (127.0.0.1) |
| `NXB_LE_EMAIL` | – | optional Let's Encrypt e-mail |
| `NXB_ADMIN_USER` | admin | admin user name |
| `NXB_BLOG_TITLE` | My Blog | initial blog title |
| `NXB_TIMEZONE` | Europe/Helsinki | time zone of the post dates |
| `NXB_MAX_UPLOAD_MB` | 200 | largest upload (e.g. an import zip) |
| `NXB_MAX_IMAGE_MB` | 25 | largest single image |
| `NXB_GUNICORN_WORKERS` | 2 | gunicorn worker processes |
| `NXB_SERVICE_USER` | automatic | user the service runs as (`nxblogger`, or the owner of a home-folder install) |
| `NXB_DATA_DIR` | /var/lib/nxblogger | database, uploads, static copy and backups |
| `NXB_SECRET_KEY` | random | signs the login cookies — keep it secret; changing it logs you out |

The blog title, subtitle, footer text and posts per page are changed in **Maintenance → Settings**.

---

## Local development

On Windows (PowerShell); on Linux / macOS use `python3 -m venv venv` and `source venv/bin/activate`:

```powershell
cd C:\Coding\nxblogger
py -3 -m venv venv
venv\Scripts\activate
pip install -r requirements.txt pytest
python manage.py set-password            # local admin password
python manage.py run --port 8800 --debug
```

Open http://127.0.0.1:8800/. Local data goes to `instance\` (ignored by git). Run the tests with `python -m pytest`.

`manage.py` commands: `run`, `init-db`, `set-password`, `has-admin`, `import-wp`, `backup` — on the server the same through `sudo nxblogger-manage <command>`.

---

## Project Structure

```
nxblogger/
├── install.sh                 installer for Ubuntu 24.04 (safe to run again)
├── update.sh                  pull from GitHub, back up, migrate, refresh config, restart
├── manage.py                  command line: run, init-db, set-password, has-admin, import-wp, backup
├── wsgi.py                    gunicorn entry point (wsgi:app)
├── requirements.txt           Python packages
├── CHANGELOG.md               changes, one entry per day (DD-MM-YYYY)
├── CITATION.cff               citation metadata (GitHub "Cite this repository")
├── LICENSE                    GNU General Public License v3.0
├── deploy/
│   ├── common.sh              helpers shared by install.sh and update.sh
│   ├── nxblogger.env.example  example of /etc/nxblogger/nxblogger.env
│   ├── nginx/                 https.conf.tmpl (the site), http.conf.tmpl (port 80: ACME + redirect)
│   └── systemd/               nxblogger.service, backup service + timer, update service + timer
├── doc/
│   ├── NXBlogger-Guide.pdf    installation, update, backup and user guide (also served at /doc/NXBlogger-Guide.pdf)
│   ├── whats_new.md           notes for the What's new window (v.DDMMYYYY sections, newest first)
│   └── *.png                  screenshots used in this README
├── nxblogger/                 the Flask application
│   ├── __init__.py            create_app(): configuration, blueprints, CSRF, security headers, error pages
│   ├── config.py              settings from the environment / nxblogger.env
│   ├── db.py                  SQLite connection, schema and migrations, settings table
│   ├── auth.py                admin user, scrypt password hash, login throttling, CSRF tokens
│   ├── content.py             HTML sanitising (nh3), slugs, summaries, dates, tags
│   ├── media.py               image uploads (file, paste, drag & drop, inline base64), validated with Pillow
│   ├── public.py              front page, posts, tags, archive, search, RSS, health check, old WordPress links
│   ├── admin.py               maintenance pages: login, posts, editor, upload API, settings, import
│   ├── wpimport.py            WordPress WXR import: wpautop, shortcodes, block editor, images, URL rewriting
│   ├── whatsnew.py            reads doc/whats_new.md for the What's new window and the version label
│   ├── templates/             Jinja2 templates (blog pages, feed.xml, admin/*)
│   └── static/                style.css, editor.js, post.js (lightbox), info.js (What's new / About), favicon.svg
└── tests/                     pytest tests (conftest.py, test_app.py)
```

---

## URL Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/` | Front page: published posts, newest first, paginated (`?page=N`); `?q=word` searches titles and text |
| GET | `/post/<slug>` | A single post (drafts only for the logged-in admin) |
| GET | `/tag/<tag>` | Posts with a tag |
| GET | `/archive` | All posts by year, with the tag list |
| GET | `/feed.xml` | RSS 2.0 feed of the 20 newest posts |
| GET | `/healthz` | Health check for monitoring: `{"status": "ok"}` |
| GET | `/api/whatsnew` | Notes of the What's new window: `{version, latest, app_version, entries: [{date, version, headline, items: [{lead, text}]}]}` (newest 10) |
| GET | `/doc/<file>.pdf` | PDF documents of the `doc` folder, e.g. the user guide |
| GET | `/uploads/<path>` | Uploaded images (served by nginx in production) |
| GET | `/static/<path>` | CSS, JavaScript and icon (served by nginx in production) |
| GET | `/YYYY/MM/DD/<slug>/`, `/YYYY/MM/<slug>/`, `/?p=<id>` | Old WordPress addresses → 301 redirect to `/post/<slug>` |
| GET, POST | `/admin/login` | Login page |
| POST | `/admin/logout` | Log out |
| GET | `/admin/` | Post list (`?q=`, `?status=draft\|published`, `?page=`) |
| GET, POST | `/admin/post/new` | Editor for a new post |
| GET, POST | `/admin/post/<id>/edit` | Editor for an existing post |
| POST | `/admin/post/<id>/status` | Publish / unpublish |
| POST | `/admin/post/<id>/delete` | Delete a post |
| POST | `/admin/api/upload` | Image upload from the editor (multipart `file`, header `X-CSRF-Token`) → `{"url": …, "urls": […]}` |
| GET, POST | `/admin/settings` | Blog settings and password change |
| GET, POST | `/admin/import` | WordPress import |

All `/admin/*` pages except the login require the admin login, and every POST requires the page's CSRF token.

---

## Troubleshooting

| Problem | What to check |
|---|---|
| The page does not open | Is the HTTPS port open in the firewall? Does the name point to the server (`dig +short @1.1.1.1 blog.example.com`)? `systemctl status nxblogger` |
| Works for others but not on my PC | Your DNS may still remember the old address — Windows: `ipconfig /flushdns`, then `nslookup blog.example.com`; or wait |
| Certificate warning | Let's Encrypt has not succeeded yet — check DNS and port 80, then run the installer again |
| "Bad request" when saving | The page was open very long or you logged out in another tab — copy your text, reload and save again |
| "Upload is too large" | Raise `NXB_MAX_UPLOAD_MB` / `NXB_MAX_IMAGE_MB` and run `update.sh --force` |
| Forgot the admin password | `sudo nxblogger-manage set-password` |
| update.sh: local changes | `git -C <program folder> status`, then `git -C <program folder> checkout -- .` |
| Error messages | `journalctl -u nxblogger -n 100` · `/var/log/nginx/nxblogger.error.log` · `sudo nginx -t` |
| Timers | `systemctl list-timers 'nxblogger*'` |

---

## Acknowledgements

- **[Flask](https://flask.palletsprojects.com/)** and **[Werkzeug](https://werkzeug.palletsprojects.com/)** (Pallets) — the web framework, password hashing and request handling
- **[gunicorn](https://gunicorn.org/)** — the WSGI server behind nginx
- **[nh3](https://github.com/messense/nh3)** (Python bindings to the Rust **ammonia** library) — HTML sanitising
- **[Pillow](https://python-pillow.org/)** — image validation
- **[defusedxml](https://github.com/tiran/defusedxml)** — safe parsing of WordPress export files
- **[SQLite](https://www.sqlite.org/)** — the database
- **[nginx](https://nginx.org/)** — HTTPS and static files
- **[Let's Encrypt](https://letsencrypt.org/)** and **[Certbot](https://certbot.eff.org/)** (EFF) — free certificates and their renewal
- **[WordPress](https://wordpress.org/)** — the importer follows WordPress's own `wpautop()` paragraph logic (GPLv2 or later) when converting classic-editor posts

---

## Changelog

A detailed record of all changes, fixes and new features is maintained in [CHANGELOG.md](CHANGELOG.md).

Short notes in plain language for the blog's author are in [doc/whats_new.md](doc/whats_new.md) and shown in the blog's **What's new** window. Add one section per day of development, newest first:

```markdown
## v.12122026 — A headline in a few words

- **Short lead** — one or two sentences of what changed and what it means for the user.
```

The newest heading becomes the version label in the Maintenance bar and in *About*.

---

## Contributing

This project is developed and maintained by **Otso Laakso / OH2GAX**. Feedback, bug reports and suggestions are welcome — please open a GitHub issue and describe what you did, what you expected and what happened (browser, the page's address, and the relevant lines of `journalctl -u nxblogger` if the server is involved).

NXBlogger is deliberately kept small and simple: one author, posts with text and pictures, no plugins. Suggestions that keep it that way are the most likely to be taken in.

---

## License

Copyright © 2026 Otso Laakso (OH2GAX)

This project is licensed under the **GNU General Public License v3.0**. You are free to use, study, modify and distribute this software under the terms of the GPLv3. Any derivative work must also be distributed under the same license.

See the [LICENSE](LICENSE) file for the full license text, or visit [https://www.gnu.org/licenses/gpl-3.0.html](https://www.gnu.org/licenses/gpl-3.0.html).

The project uses several open-source libraries and programs (Flask, Werkzeug, gunicorn, nh3, Pillow, defusedxml, nginx, Certbot) which retain their own respective licenses — see the Acknowledgements section.

### Credit and commercial use

NXBlogger is free software: you may use it — also commercially — under the terms of the GPLv3. If you build on it, for example as the base of a product, a service or a hosted blog platform, a mention of the original project and its author is much appreciated, for example in the documentation, the "About" page or the credits:

> Based on NXBlogger by Otso Laakso (OH2GAX) — https://github.com/oh2gax/nxblogger

A short note to the author (a GitHub issue is fine) is also welcome — it is always nice to hear where the work is being used. GitHub's **Cite this repository** button (from [CITATION.cff](CITATION.cff)) gives a ready-made citation.

When you distribute the software or a work based on it, the GPLv3 itself requires, in short (the [LICENSE](LICENSE) text is what counts):

- keeping the copyright notice above and the license notices intact;
- marking your changes, with a date;
- releasing the whole work under the GPLv3 and giving its recipients the source code — so a closed-source (proprietary) product cannot include this code.

If you are interested in other licensing terms, please contact the author via GitHub.
