# Flight Search App

This app will be a tool to search for the best route between multiple cities. The goal is to help travelers find an ideal route for a trip that will visit multiple cities, rather than searching for each leg independently. The tool will optimise for either lowest overall cost, shortest overall flight duration, or fewest layovers/stops.

Written with Java

## Development

### Running the Backend Locally

```bash
cd backend
mvn compile exec:java
```

The server runs on http://localhost:8080

### Running with Debugger

```bash
cd backend
mvn compile exec:exec -Pdebug
```

This starts the server with a debug port on 5005. Then attach VS Code:

1. Open Run & Debug (Cmd+Shift+D)
2. Select "Attach to Debug Server"
3. Press F5

### Running Tests

```bash
cd backend
mvn test
```

### Building for Deployment

```bash
cd backend
mvn clean package -DskipTests
```

Creates a fat JAR at `target/flightsearch-1.0-SNAPSHOT.jar`

### Running the Frontend Locally

```bash
cd frontend
npm run dev
```

The frontend runs on http://localhost:3000. When running locally it points to the local backend at http://localhost:8080 via `frontend/.env.development.local`. The production Railway URL is in `frontend/.env.local` and is used for production builds.

### Live prices

The app uses stored prices by default. To switch a browser tab to live prices, click "© 2026 CityHopper" in the footer and enter the password. Every paid request is refused unless the password is set on the server and matches.

| Variable | Where | Use |
|---|---|---|
| `LIVE_DATA_PASSPHRASE` | Vercel and Railway, same value | The password. Use a long one, in plain letters, numbers and symbols |
| `SERPAPI_KEY` | Vercel | Route builder lists of where to fly, one search each |
| `ROUTESTACK_API_KEY`, `ROUTESTACK_API_SECRET` | Railway | Prices for a route on a date, one search each |
| `ROUTESTACK_MONTHLY_TOKENS` | Railway, optional | Monthly limit, 1000 if unset |

### Database

query airports table locally
psql -U kristianallin flightsearch -c "SELECT iata_code FROM airports ORDER BY iata_code;"

#### Prerequisites

Install PostgreSQL 17:

```bash
brew install postgresql@17
brew services start postgresql@17
```

Add `psql` to your PATH (add this to `~/.zshrc` to make it permanent):

```bash
export PATH="/opt/homebrew/opt/postgresql@17/bin:$PATH"
```

#### Local Setup

Create the database:

```bash
psql postgres -c "CREATE DATABASE flightsearch;"
```

Run the migration:

```bash
psql flightsearch -f backend/src/main/resources/db/001_create_flights.sql
```

#### Schema

The full schema is defined in `backend/data/schema.sql`. Tables: `planes`, `airports`, `airlines`, `flights`. See the schema file for full column definitions.

Migrations are in `backend/src/main/resources/db/` and run automatically on startup.

#### Seeding from CSV

Load schema and CSV data:

```bash
./backend/scripts/seed_database.sh "<connection-string>"
```

Drop all tables (to reset before re-seeding):

```bash
./backend/scripts/drop_tables.sh "<connection-string>"
```

#### Realistic flights and fares

`backend/scripts/flight_seeder/` rebuilds the flights already in a database. It moves closed airlines' flights to airlines that still fly, gives every flight an aircraft its airline owns and that has the range, adds missing airports and routes, and sets fares in US dollars. Running it twice changes nothing the second time.

```bash
cd backend/scripts/flight_seeder
pg_dump "<connection-string>" -t flights -Fc -f flights-backup.dump   # back up first
python3 seed_flights.py "<connection-string>"                         # report what would change
python3 seed_flights.py "<connection-string>" --apply                 # write it, then restart the backend
python3 -m unittest                                                   # tests
```

Production gets the same result from `008_realistic_flights.sql`, which the backend runs once as it starts. It only runs on the exact flights it was made from, and keeps the old ones in `flights_before_realistic_fares`.

To undo the script, run `pg_restore --clean --if-exists -d "<connection-string>" flights-backup.dump` and restart the backend.

`ticket_price` holds the fare for a quiet day. The browser searches the flights, so it adds the surcharge for the day each plane leaves (`frontend/src/lib/dateFares.ts`): season, weekday, holidays and a small daily variation, up to 1.9 times the quiet-day fare. The backend always returns quiet-day fares.

#### Useful Database Commands

| Task                   | Command                                                    |
| ---------------------- | ---------------------------------------------------------- |
| List local databases   | `psql -l`                                                  |
| Connect to local db    | `psql flightsearch`                                        |
| List tables            | `psql flightsearch -c "\dt"`                               |
| Count flights (local)  | `psql flightsearch -c "SELECT COUNT(*) FROM flights;"`     |
| Count flights (script) | `./backend/scripts/count_flights.sh "<connection-string>"` |
| Sample rows            | `psql flightsearch -c "SELECT * FROM flights LIMIT 10;"`   |
| Backup database        | `pg_dump "<connection-string>" -f backup.sql`              |
| Restore from backup    | `psql "<connection-string>" -f backup.sql`                 |

#### Connecting to Render

Use the external connection string from the Render dashboard (Database → Connect → External Connection String):

```bash
psql "postgresql://user:password@host:5432/dbname?sslmode=require" -c "\dt"
```

**SSL troubleshooting:** If you get SSL handshake errors, check that psql and libpq are the same version:

```bash
psql --version
brew reinstall libpq
brew unlink libpq
brew install postgresql@17
brew link --force postgresql@17
```

### API Endpoints

| Endpoint                                  | Description                         |
| ----------------------------------------- | ----------------------------------- |
| `GET /health`                             | Health check                        |
| `GET /api/airports`                       | List all airports                   |
| `GET /api/flights/search?from=JFK&to=LAX` | Search direct flights               |
| `GET /api/routes/cheapest?from=JFK`       | Find cheapest routes using Dijkstra |

# Models

### Airport

The airport class holds the airport details:

- String code
- String name
- double lat (latitude)
- double lon (longitude)
- String time zone
- int runwayLength
- String city
- String country

### Flight

The flight class holds:

- Airport airportOrigin
- Airport airportDestination
- Double distance
- LocalTime departureTime
- LocalTime arrivalTime
- Duration duration

There are two constructor methods:

1. will generate a flight number
   requires:

- Airport origin
- Airport destination
- double distance
- LocalTime departureTime

2. accepts a flight number as input
   requires:

- Airport origin
- Airport destination
- double distance
- LocalTime departureTime
- String flightNumber

generateFlightNum() will create a random flight number

# Flight Generation

This class generates dummy data for the purposes of building and testing the tool.

### FlightGenerator

generateFlights() takes as input an int (number of flights to generate) and an array of type Airport. Will randomly generate n number of flights.

printFlightNums() takes in a HashMap of flight numbers and Flight objects and prints only flight numbers in a comma separated list.

generateRandomLocalTime() returns a LocalTime object of a random departure time

getAirports() will call FileReader to read a file of airport data.

printFlightList() takes in a HashMap of flight numbers and Flight objects. It provides a menu where the user can input a flight number and it will print the flight details to the terminal.
