# CYBERNEX

## Run the complete app locally

From this `client` folder, run:

```sh
npm run dev:fullstack
```

Open the local URL printed by Vite. This starts both the React client and the API; the Vite proxy forwards `/api` requests to the API server.

The API needs a working `server/.env` with `MONGO_URI` and `JWT_SECRET`. If MongoDB Atlas rejects the connection, add the current machine's public IP to the cluster's Network Access allowlist. Until MongoDB connects, the API stays online and returns a clear database connection message for sign-in and data requests.

## Build and lint the client

```sh
npm run build
npm run lint
```
