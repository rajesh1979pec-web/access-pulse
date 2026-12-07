# ACCESS PULSE

A browser-based accessibility discovery and community reporting project. This version is designed to be published directly from GitHub without installing Node.js, Python or any local development tools.

## Publish on GitHub Pages (no coding environment needed)

1. Download and extract `access-pulse-github.zip`.
2. Sign in at https://github.com.
3. Create a repository named `access-pulse`.
4. Choose **Add file → Upload files**.
5. Upload the contents of the extracted `access-pulse` folder. Upload `index.html`, `styles.css`, `app.js`, and the `backend` folder so that `index.html` is at the repository root.
6. Select **Commit changes**.
7. Open **Settings → Pages**.
8. Under **Build and deployment**, choose **Deploy from a branch**.
9. Choose branch `main` and folder `/(root)`, then select **Save**.
10. Wait for GitHub Pages to publish. Your website address will look like `https://YOUR-USERNAME.github.io/access-pulse/`.

## Features in this GitHub-only version

- Responsive dashboard with no emoji-based interface icons.
- English, Hindi, Punjabi, Bengali, Tamil, Telugu, Spanish, French, German and Arabic for key navigation/dashboard text.
- Current location permission and map search.
- Nearby place search using OpenStreetMap, Nominatim and Overpass API.
- Category filters for healthcare, toilets, transport, parking and public spaces.
- Browser speech recognition and speech synthesis when supported.
- Barrier report form, report history and CSV export.
- Local accessibility preferences, high contrast, larger text and reduced motion.
- Venue accessibility self-checklist.

## Important limitations

This is a functional front-end application, not a fully managed public service yet.

- Reports and preferences are stored in the visitor's browser using localStorage. They are not automatically sent to an organisation or shared between users.
- The included assistant uses local help responses; it is not a generative AI service.
- Speech recognition support differs by browser and language. Chrome generally offers the best support, but availability is not guaranteed.
- Map results and wheelchair/accessibility tags can be incomplete or outdated. The app does not certify that a venue is accessible.
- A public GitHub Pages site is static hosting. For shared reports, user accounts and an administrator dashboard, configure the optional Supabase backend described in `backend/README.md`.
- Never put a Supabase `service_role` key or any private API secret in frontend JavaScript. Only the public anon/publishable key may be used in a browser, together with correctly configured Row Level Security policies.

## External services

- GitHub Pages: static website hosting.
- OpenStreetMap: map tiles and map data. Respect its attribution and usage policies.
- Nominatim and Overpass: public geocoding and map-data query services. Public endpoints have usage limits and may be temporarily unavailable.
- Supabase: optional cloud database and authentication.

## Project structure

```text
access-pulse/
├── index.html
├── styles.css
├── app.js
├── README.md
└── backend/
    ├── README.md
    └── supabase-schema.sql
```
