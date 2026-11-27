# AlmatyTravel-

Travel guide and tour booking site for trips from Almaty, built with React and Vite.

## Run locally

```sh
npm ci
npm run dev
```

To run the production build locally, use `npm run build` followed by `npm start`.

## Deploy to Render

This repository includes a Render Blueprint in `render.yaml`. In Render, choose **New → Blueprint**, connect this GitHub repository, and apply the `almaty-travel` service. Render will build the Vite app and start its preview server, which also provides the `/api/bookings` endpoint.

The free service uses an ephemeral filesystem. Booking requests stored by the demo API can be lost when the service restarts or redeploys. Use a Render persistent disk and set `KT_BOOKINGS_DIR` to its mount path if bookings need to persist.
