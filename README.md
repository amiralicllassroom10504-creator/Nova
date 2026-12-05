# NEURA AI — Intelligence, in motion

A responsive, scroll-driven AI news and discovery website. Built with vanilla HTML, CSS and JavaScript so it can be hosted for free on GitHub Pages.

## Features
- Lusion-inspired immersive visual direction (original design, not a copy)
- Scroll progress, hero parallax, reveal-on-scroll and animated visual elements
- Dark/light theme with saved preference
- AI news feed aggregation from public RSS feeds via RSS2JSON
- Search and category filters
- Save/bookmark articles in local storage
- Responsive navigation and layouts
- No build step, framework, or API key required for the initial version

## Run locally
Open `index.html` in a browser. For the best experience, use a local server such as VS Code Live Server.

## Publish on GitHub Pages
1. Create a new GitHub repository, for example `neura-ai`.
2. Upload `index.html`, `styles.css`, `main.js`, and `README.md` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select `main` and `/ (root)`, then save.
6. Wait for GitHub Pages to publish the site. Your URL will look like `https://YOUR-USERNAME.github.io/neura-ai/`.

## Live news notes
The browser requests public RSS feeds through `https://api.rss2json.com`. This keeps the project static and GitHub Pages compatible. Public/free proxy availability and publisher feeds can change; if the service is unavailable, the page displays source shortcuts instead of pretending that sample headlines are live.

Sources configured:
- OpenAI News — https://openai.com/news/rss.xml
- Google DeepMind — https://deepmind.google/blog/rss.xml
- Hugging Face — https://huggingface.co/blog/feed.xml
- NVIDIA — https://blogs.nvidia.com/feed/
- Google AI — https://blog.google/technology/ai/rss/
- arXiv AI — https://rss.arxiv.org/rss/cs.AI

## Customize
- Change colors and layout in `styles.css` (`:root` variables near the top).
- Add or remove RSS feeds in the `feeds` array in `main.js`.
- Edit the editorial copy and sections in `index.html`.

## Important before production
The newsletter form is a front-end placeholder. Connect it to a mailing-list provider before collecting real subscriptions. The RSS proxy is a third-party service; for a production news service, consider a small serverless function that fetches and caches feeds.
