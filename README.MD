# Classroom

Which classes are nearly full? Who is on each roster? How does a student find the right class? When the answers live in different spreadsheets, messages, and invite links, it takes extra work to keep them current.

Classroom puts the catalog, rosters, and enrollment in one web app. Administrators can see capacity warnings and manage departments, subjects, classes, and accounts. Teachers manage rosters and invite codes for the classes they teach. Students enter a code to join an active class and see their enrollments in **My Classes**.

[Open the deployed app](https://classroom-frontend-peach-delta.vercel.app/) · [Backend repository](https://github.com/DontBeknown/classroom-backend)

| Guide | What it covers |
| --- | --- |
| [Screens and UI design](docs/interface.md) | Screenshots, user workflows, and the light and dark palettes |
| [Technology stack and hooks](docs/stack.md) | Frameworks, libraries, hosting, monitoring, and shared hooks |
| [Deploy to Vercel](docs/deployment.md) | Build settings, Railway API routing, and Site24x7 uptime checks |

## Local development

1. Start the [Classroom backend](https://github.com/DontBeknown/classroom-backend/blob/HEAD/docs/development.md) at `http://localhost:8000`. Its `FRONTEND_URL` should be `http://localhost:5173`.
2. From the frontend repository root, create a `.env` file with this setting.

   ```dotenv
   VITE_BACKEND_BASE_URL=http://localhost:8000/api
   ```

   For class banner uploads, also set `VITE_CLOUDINARY_CLOUD_NAME` and `VITE_CLOUDINARY_UPLOAD_PRESET` to your Cloudinary cloud name and unsigned upload preset.

3. Use Node.js 22 or later and run:

   ```sh
   npm ci
   npm run dev
   ```

4. Open `http://localhost:5173`. Sign in or choose **Create a student account**.

Use `npm run build` to compile the production site into `dist/`, and `npm run start` to preview the built site locally. To check the repository's data provider tests, run `node --test tests/data.test.mjs`.

## License

MIT
