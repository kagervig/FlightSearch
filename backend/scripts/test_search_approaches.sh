#!/usr/bin/env bash
# Compares 1-stop and 2-stop SQL search approaches against 103 routes.
#
# For each route both queries are run and results compared:
#   one_stop  - 2-flight join  (origin → via → destination)
#   two_stop  - 3-flight join  (origin → via1 → via2 → destination)
#
# A delta is printed wherever the approaches disagree.
#
# Usage: ./scripts/test_search_approaches.sh [postgres-url]
#   Defaults to postgresql://localhost:5432/flightsearch

DB="${1:-postgresql://localhost:5432/flightsearch}"

direct_hits=0; direct_misses=0
one_stop_only=0   # two_stop found it but one_stop did not
both_found=0
neither_found=0

run_direct() {
    psql "$DB" -tAq -c \
        "SELECT COUNT(*) FROM flights WHERE origin = '$1' AND destination = '$2';"
}

run_one_stop() {
    psql "$DB" -tAq -c \
        "SELECT COUNT(*)
         FROM flights f1
         JOIN flights f2 ON f1.destination = f2.origin
         WHERE f1.origin = '$1' AND f2.destination = '$2';"
}

run_two_stop() {
    psql "$DB" -tAq -c \
        "SELECT COUNT(*)
         FROM flights f1
         JOIN flights f2 ON f1.destination = f2.origin
         JOIN flights f3 ON f2.destination = f3.origin
         WHERE f1.origin = '$1' AND f3.destination = '$2';"
}

check_control() {
    local origin="$1" dest="$2"
    local n
    n=$(run_direct "$origin" "$dest")
    if [ "$n" -gt 0 ]; then
        direct_hits=$((direct_hits + 1))
    else
        direct_misses=$((direct_misses + 1))
        echo "  MISS control  $origin→$dest"
    fi
}

check_route() {
    local origin="$1" dest="$2"
    local n1 n2
    n1=$(run_one_stop "$origin" "$dest")
    n2=$(run_two_stop "$origin" "$dest")

    if   [ "$n1" -gt 0 ] && [ "$n2" -gt 0 ]; then
        both_found=$((both_found + 1))
    elif [ "$n1" -eq 0 ] && [ "$n2" -gt 0 ]; then
        one_stop_only=$((one_stop_only + 1))
        echo "  DELTA $origin→$dest  one_stop=0  two_stop=$n2"
    elif [ "$n1" -gt 0 ] && [ "$n2" -eq 0 ]; then
        # one_stop finds it but two_stop doesn't — shouldn't happen (two_stop is a superset)
        echo "  BUG   $origin→$dest  one_stop=$n1  two_stop=0"
    else
        neither_found=$((neither_found + 1))
        echo "  NONE  $origin→$dest"
    fi
}

echo "=== Control: direct flights (10 routes) ==="
check_control SOF LHR
check_control WUH KWL
check_control INN PMI
check_control DUB JFK
check_control PHL ZRH
check_control LHR HAM
check_control IST FRA
check_control MAN MUC
check_control TAO SZX
check_control ORD JFK

echo ""
echo "=== Non-direct routes: 1-stop vs 2-stop SQL (93 routes) ==="
echo "    DELTA = two_stop finds it but one_stop does not"
echo "    NONE  = neither approach finds a connection"
check_route ITM HIJ
check_route CKG AMS
check_route HRG LPL
check_route OAK MUC
check_route ITM JFK
check_route CHS OSL
check_route MFM YNT
check_route BEG MRS
check_route MIA RKS
check_route HEL BHX
check_route GRR MTY
check_route FCO ADL
check_route ZRH ARN
check_route MNL VNO
check_route JFK RAK
check_route LIL IBZ
check_route JMK EWR
check_route PUS CRK
check_route RYG ORD
check_route RNO HND
check_route NUE ADB
check_route ZTH RBA
check_route DUB CLJ
check_route RSW FRA
check_route JED MCO
check_route BGY CIY
check_route CDG MJV
check_route MPL IST
check_route CLO FLR
check_route KIR PSA
check_route SVG NUE
check_route HKG GVA
check_route YLW EWR
check_route HET NGB
check_route OAK GRB
check_route KHN NRT
check_route SEA HKG
check_route MUC FLN
check_route SXR HKG
check_route MRS MNL
check_route GVA CAN
check_route SVG FUE
check_route GLA CGN
check_route CPT PDX
check_route DRW KMG
check_route BFS POZ
check_route MPL YVR
check_route PIT FAT
check_route LJU LCA
check_route HHN EWR
check_route ZAZ GRQ
check_route PUJ LPA
check_route MEL OKJ
check_route YUL CNF
check_route EWR EAS
check_route SYD DEN
check_route BWI DUB
check_route WRO BLL
check_route WNZ KIJ
check_route BUD YVR
check_route RSW ZRH
check_route ARN JTR
check_route FOC JHB
check_route OPO FEZ
check_route PEK YHZ
check_route DXB CHS
check_route PEK LIM
check_route ZAG ICN
check_route GOA JFK
check_route ATL DAY
check_route VAR VNO
check_route PUY MXP
check_route LGG BVA
check_route FUE PMO
check_route CMB XMN
check_route BLQ RDU
check_route DUS LNZ
check_route PVG LUX
check_route SYD MBA
check_route MAH YYZ
check_route BLQ ORD
check_route FAT HNL
check_route BOS IAH
check_route CFE FAO
check_route JFK HIJ
check_route ZTH BEG
check_route NCL SVG
check_route OTP ORY
check_route FCO EAS
check_route NAP TSF
check_route YXY AKL
check_route MNL YQR
check_route KKN JNB

echo ""
echo "=== Results ==="
echo "Control        (10 routes): $direct_hits found, $direct_misses missed"
echo "Both found     (93 routes): $both_found"
echo "Two-stop only  (93 routes): $one_stop_only  (delta — one_stop misses these)"
echo "Neither found  (93 routes): $neither_found"
