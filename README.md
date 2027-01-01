# Karobar Ledger
Sales, inventory and udhaar app: Next.js, React, MongoDB. Roles: Owner and Staff.

## Setup (Node 20.6+)
MongoDB transactions need a replica set.
- Atlas: already a replica set. Use your connection string with database `karobar_v2`.
- Local: add to `mongod.cfg`:

      replication:
        replSetName: rs0

  Restart the MongoDB service, then run `rs.initiate()` once in mongosh (also available inside Compass).

`.env.local`:

    MONGODB_URI=mongodb://127.0.0.1:27017/karobar_v2?replicaSet=rs0
    AUTH_SECRET=long random text
    OWNER_PASSWORD=owner12345
    STAFF_PASSWORD=staff12345

Then `npm install`, `npm run seed`, `npm run dev`.
Logins: owner@test.com and staff@test.com with the passwords above.

## Deploy (Vercel + Atlas)
Push to a repository (never commit `.env.local`), import in Vercel, set MONGODB_URI and AUTH_SECRET, allow access in Atlas Network Access, and run the seed once against Atlas with strong passwords.

## Demo
Follow TESTS.md from top to bottom.
