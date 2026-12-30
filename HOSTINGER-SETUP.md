# Hostinger deployment

This project runs as one Node.js Web App. Vite's production output is served by Express, and MongoDB Atlas provides the database.

## Before deployment

1. Confirm the Hostinger hPanel account offers **Add website → Web app** and that the website quota has room. Hostinger's current support page describes Node.js Web Apps across Web and Cloud hosting plans; the current account's plan and quota are not visible from this repository.
2. Create a MongoDB Atlas cluster, database user, and database named `foodie`. Set Atlas Network Access to allow your deployment's egress. Avoid broad network access if you can use a known egress range.
3. Generate a random JWT secret locally, for example with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

## hPanel app settings

- Build command: `npm run build`
- Start command: `npm start`
- Runtime: Node.js 20 or newer
- Environment: `NODE_ENV=production`, `MONGODB_URI=<Atlas connection string>`, `JWT_SECRET=<random secret>`
- `PORT` is supplied by the host and read automatically.
- If the app is behind the Hostinger reverse proxy, set `TRUST_PROXY=true`.

Do not add the Atlas URI as a `VITE_*` variable. React is served from the same Express origin; database credentials remain server side.

## After deployment

Run `npm run admin:create` and `npm run seed` from an environment with the production variables and database access, or create the admin and menu from another secure environment. Then check `/api/health`, register a customer, place a COD order and verify the order status from `/admin`.

Hostinger currently documents Node.js app deployment on Web and Cloud hosting plans, with plan-specific process limits and no inbound WebSocket support on managed Web/Cloud plans. The app uses normal HTTP requests. See [Node.js deployment](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/) and [plan limits](https://www.hostinger.com/support/hostinger-node-js-limits-for-web-and-cloud-plans/).
