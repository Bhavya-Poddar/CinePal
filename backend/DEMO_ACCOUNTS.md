# CinePal development demo accounts

These accounts are created only when the seed command is explicitly run against the MongoDB database configured in `backend/.env`.

| Name | Username | Email | Movie taste |
|---|---|---|---|
| Christopher Vale | `chrisframes` | `christopher@demo.cinepal.test` | Sci-fi and adventure |
| Olivia Hart | `oliviathrills` | `olivia@demo.cinepal.test` | Thriller and mystery |
| Ethan Cole | `ethancuts` | `ethan@demo.cinepal.test` | Nolan, drama, and sci-fi |
| Sophia Bennett | `sophiasees` | `sophia@demo.cinepal.test` | Romance and drama |
| Daniel Reyes | `danielafterdark` | `daniel@demo.cinepal.test` | Horror and thriller |
| Ava Nakamura | `avanimates` | `ava@demo.cinepal.test` | Animation and fantasy |
| Noah Brooks | `noahaction` | `noah@demo.cinepal.test` | Action and adventure |
| Maya Laurent | `mayaclassics` | `maya@demo.cinepal.test` | Classic cinema and drama |

**Shared development password:** `CinePalDemo2026!`

## Run the seed

From the `backend` directory, set explicit development-only confirmation variables in the current shell and run:

```powershell
$env:NODE_ENV = "development"
$env:ALLOW_DEMO_SEED = "CINEPAL_DEMO"
node .\scripts\seed-demo-users.js
Remove-Item Env:ALLOW_DEMO_SEED
```

The script refuses to run without both checks, uses the configured `MONGO_URI`, preflights usernames and emails before creating records, hashes the shared password with bcrypt, and uses upserts/checks so it can be repeated. It does not remove records, alter an existing account, or reset a collection. It creates accepted and pending friend requests, movie community memberships and posts, and sample notifications using CinePal's existing models. Keep this shared password for local development only.

## Remove demo data safely

There is no destructive cleanup command in the seed script. To remove only demo data, first inspect the target database and export a backup. Then use a MongoDB shell connected to that development database to delete only accounts with the eight exact `@demo.cinepal.test` addresses above and only social records whose user references point to those accounts. Delete their conversations/messages, friend requests, posts/comments, memberships, and notifications by those IDs, then delete the demo users. Do not use `dropDatabase`, `drop()`, or an unfiltered `deleteMany({})`.

The demo-specific accounts use deterministic `demo.cinepal.test` email addresses. The seed does not automatically run during server startup or deployment.

## Initialize the rewards catalog

From the `backend` directory, run `npm run seed:shop`. The script uses stable reward slugs and `$setOnInsert`, so rerunning it will not duplicate or overwrite catalog entries. It does not modify users or point balances. Point earning is 10 per liked friend recommendation by default; set `RECOMMENDATION_LIKE_POINTS` in the backend environment to a positive integer (1–1000) to change it.

Movie recommendations, the shop catalog, purchases and points ledger are created in the existing CinePal MongoDB database. The catalog is not auto-seeded at server startup. Point balance changes and their canonical ledger entries are written atomically to the same user document. Purchases use a pending receipt and an idempotent user-document update so retries recover without double charging; a transaction-capable replica set is not required. The existing `Points` collection is maintained as a compatibility mirror, while the embedded user ledger is authoritative.
