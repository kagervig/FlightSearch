#!/bin/bash
set -e

CONN="$1"

if [ -z "$CONN" ]; then
    echo "Usage: $0 <connection-string>"
    exit 1
fi

echo "Updating flight numbers in place..."

psql "$CONN" -c "
UPDATE flights 
SET flight_number = airline_code || flight_number 
WHERE flight_number ~ '^.[^a-zA-Z]';
"

echo "Done."