# URA Online Assignment - Configurable Trees

A web map of the open Landscape Trees data from [ArcGIS Online's Living Atlas](https://services.arcgis.com/V6ZHFr6zdgNZuVG0/arcgis/rest/services/Landscape_Trees/FeatureServer/0).

User can set how trees look on the map (colour and size by a numeric field) and how the attribute table looks (which columns show, in what order). The configurations are stored by a backend API in SQLite.

- Every new user starts with a "Starter" configuration as their default, and can make any configuration in their list the default instead.
- Users can create a configuration, name it, preview it on the map, and save it. It's in their list the next time they open the app.
- User's configuration is private until its owner publishes it. Published configurations get a share link and appear in the marketplace, where others save them to their own list. Saved configurations follow the owner's later edits.

## Local setup instructions

To run the app (Node 22.13 or newer, for the built-in `node:sqlite`):

```sh
> pnpm install
> pnpm dev
```

The server creates the database at `data/app.db` on first use, with demo users and published configs. Set `DB_PATH` to put it elsewhere. Delete `data/` to start fresh.

## API documentation

Every route reads the `device_id` cookie, and sets it on the first visit. Read more about `device_id` auth below.

⚠️ Interactive docs (Swagger UI) are at [localhost:5173/docs](http://localhost:5173/docs) while `pnpm dev` runs.

| Method | Path                                            | What it does                                        |
| ------ | ----------------------------------------------- | --------------------------------------------------- |
| GET    | `/configs`                                      | Fetch all configs: my own and the one I have saved. |
| POST   | `/configs`                                      | Create private a config.                            |
| GET    | `/configs/:id`                                  | Fetch the detail of a config.                       |
| PATCH  | `/configs/:id`                                  | Edit a config. Only allowed for config's owner.     |
| DELETE | `/configs/:id`                                  | Delete a config. Only allowed for config's owner    |
| PUT    | `/configs/:id/default`                          | Make a saved config the default config.             |
| PUT    | `/configs/:id/save`                             | Save a published config.                            |
| DELETE | `/configs/:id/save`                             | Unsave a published config.                          |
| GET    | `/configs/public?q=&sort=saves\|newest&offset=` | Browse published configs, 20 per page.              |
| GET    | `/me`                                           | Get my name and tag.                                |
| PATCH  | `/me`                                           | Change my name.                                     |

## Significant changes to the starter app

1. Refactor Vite SPA to TanStack Start to make use its fullstack framework. This means that I dont need to set up a separate backend application.
2. Using tailwindcss to style the app since I'm more used to it.

## Assumptions

1. Users are trusted internal colleagues. Auth is simplified to device cookie identity.
2. Traffic is low. No caching/rate-limiter is implemented.
3. Every users are defaulted to the same starter configuration. Each user can set their own new default configuration (be it from public, or the one they make themselves)
4. At a bigger scale, I'm imagining this web application to be a database of free information. All public configurations can be browsed like a marketplace.
5. For this assignment, the project is a small scale app. One SQLite file is enough to handle the configs and users. This will make setting up the project to be easier too.
6. App is desktop only. Mobile responsiveness is not prioritised.
7. All users are in the same workspace. Everyone can see all public shared configurations.

## Trade-offs

1. TanStack Start over nextjs to utilise pure client-side web page. This improves overall performance as the client handles the interactions.
2. TanStack Start for fullstack framework over a separate backend application to simplify development process.
3. Simple SQLite over postgres to simplify local setup. I dont want to use docker/containerisation to prevent possible issues when setting up.

## Known Limitations

1. With the current cookie identity setup, the user auth will only last for 1 year, in which the account will expire after.
2. The webapp supports only desktop view.
3. No unit tests or e2e testing.
4. share ID is very long. rather than sharing the actual id, there could be a link shortener logic.

## Further improvements

1. Better UIUX experience, with more fluid animations.
2. Improve openstreetmap library, to make its control smoother.
3. Use real postgres to better handle scaling.
4. Better auth system, with actual login and/or SSO.
5. Unit testing / e2e testing.
6. Add layout responsiveness to handle mobile/tablet users.
7. Current direction is quite unclear. I'm having some thoughts of going into a social-media direction, where there'll be better user profile aspects and sharings (therefore the `save` analytics for each configs), but it will probably be better to go in the analytical/research direction, where we forego the social aspect and further improve the small details that will improve the user experience when using this app. Perhaps something like adding notes to selected tree, sharable note that other user can see and take note, a trigger to actual alert when a tree has not been updated/missing.

## Architecture

![Architecture](docs/architecture.png)

# AI Usage Disclosures

- Uses Claude with mobbin mcp and my own local figma mcp bridge to generate mock design inspirations.
- Uses Claude to generate common components, inspired by my previous works.
- AI-assisted development to integrate the overall UI. (Researching, developing, debugging)
- Uses Claude to modify arcgis .css files to sync its design.
- Uses Claude to setup swagger for API documentation.
- Rejected Claude's design pattern on project structure. Through the use of few-shot prompting discussion, I am able to redirect the implementation structure to the one I want.
- Accepted Claude's approach on DB calls for SQLite.
