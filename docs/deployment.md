# Deploy the frontend to Vercel

[Open the production app](https://classroom-frontend-peach-delta.vercel.app/). Vercel serves the React app. API requests go through the same browser origin to the Express service on Railway. Site24x7 monitors server availability.

## Vercel setup

1. Deploy the API and note its public Railway URL. Set the backend's `FRONTEND_URL` to your Vercel origin without a trailing slash once the frontend domain is assigned. [Railway setup for Classroom](https://github.com/DontBeknown/classroom-backend/blob/HEAD/docs/deployment.md)
2. In Vercel, choose **Add New → Project** and import the frontend Git repository. Use the repository root and select the **Vite** framework preset. [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite)

   | Setting | Value |
   | --- | --- |
   | Install command | `npm ci` |
   | Build command | `npm run build` |
   | Output directory | `dist` |
   | Node.js version | 22.x or later |

3. In the project's environment settings, set `VITE_BACKEND_BASE_URL` to `/api` for Production. For banner uploads, also set `VITE_CLOUDINARY_CLOUD_NAME` and `VITE_CLOUDINARY_UPLOAD_PRESET`. Vite includes `VITE_*` values in the browser bundle. Store database credentials and authentication secrets on Railway. Redeploy whenever build-time variables change. [Vercel environment variables](https://vercel.com/docs/environment-variables)
4. In [`vercel.json`](../vercel.json), check that the `/api/:path*` rule points to `https://<your-railway-domain>/api/:path*`. The existing file points to the current production service. Keep the API rewrite above the catch-all rule, which serves `index.html` for client-side routes such as `/classes`. [Vercel rewrites](https://vercel.com/docs/routing/rewrites)
5. Deploy and open the production URL. Confirm the sign-in page loads, then sign in with a test account and reload a protected route like `/classes` to confirm the rewrite and session cookie both work. If you use Preview deployments for sign-in testing, use a test backend configured for the preview's frontend origin.

## Site24x7 uptime monitoring

1. In Site24x7, go to **Web → Website (+)** and add the public Railway service root as an HTTPS website monitor. For the current deployment, use `https://classroom-backend-production-85b0970d.up.railway.app/`. The route returns HTTP 200 and `Classroom API is running.` when Express responds. Add a content match for that text if you want the check to verify the response body. [Site24x7 website monitor setup](https://www.site24x7.com/help/admin/adding-a-monitor/website-monitoring.html)
2. Choose a polling interval, monitoring locations, and who receives uptime alerts. Save the monitor and confirm it reports **Up**.
3. To track frontend reachability independently, add a second monitor for `https://classroom-frontend-peach-delta.vercel.app/`. The public checks monitor reachability. Verify sign-in, database access, and protected routes with the deployment checks above.
