# Tshopper

A shopping list app for a single household, with per-store lists and an AI chat assistant that
manages the list in natural language (e.g. "add milk and eggs", "remove all checked items").
The list syncs live between sessions.

Built with SvelteKit, Drizzle on libsql, and the AI SDK on OpenRouter.

## Features

- ⚡ **Live sync**: changes show up instantly on all household devices
- ✅ **Check off as you shop**: checked items move out of the way and clear in one action
- ✋ **Drag to reorder**: arrange items by hand
- 🏪 **One list per store**: separate colored lists with a default store
- 💬 **Talk to your list**: manage items in natural language through the AI assistant
- 🗣️ **Voice control**: add, check off and read items through a private Alexa skill ([setup](docs/alexa/setup.md))
- 📸 **Snap a recipe or note**: turn a photo into list items
- 🛒 **Sorted for the supermarket**: reorder the list in store-walking order
- 🧹 **Review duplicates**: find and remove duplicate items with confirmation
- 📌 **Basics per store**: re-add your usual items and recent ones in one tap
- 💡 **Smart suggestions**: autocomplete from past items, umlaut-tolerant
- 🔔 **Shopping progress notifications**: see items left without opening the app
- 📱 **Installable app**: add it to your home screen
- 🌗 **Light and dark mode**
- 🔒 **Private by default**: password-protected with login rate limiting
- 🏠 **Self-hosted**: your data on your own server via one Docker Compose file

## Store selection

On phones and tablets, open the store menu in the top-left corner to switch lists. The current
store appears beside List/Basics. On larger screens, choose a store from the sidebar.

## Development

Copy `.env.example` to `.env` and fill it in, then:

```sh
pnpm install
pnpm run db:migrate
pnpm run dev
```

## Hosting

`docker-compose.prod.yml` runs the app and a libsql server that keeps the data in a volume. Fill in
the environment values, then:

```sh
docker compose -f docker-compose.prod.yml up -d
```

Migrations are applied on startup.

`SESSION_SECRET` must be at least 32 characters. Changing `APP_PASSWORD` or `SESSION_SECRET` signs
every device out. After 10 wrong passwords, an IP is locked out of signing in for 15 minutes.
