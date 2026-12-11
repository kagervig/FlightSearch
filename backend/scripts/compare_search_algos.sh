#!/usr/bin/env bash
# Compares flight connection search approaches on a set of non-direct routes.
# Reports how many routes each approach finds out of those the control deems reachable.
#
# The control (recursive CTE, up to 3 intermediate airports) runs first.
# Any route the control cannot find is unreachable in the data and excluded.
#
# Approaches:
#   join_1    SQL 2-table join — 1 intermediate airport
#   join_2    join_1 OR SQL 3-table join — 1 or 2 intermediate airports
#   cte_2     Recursive CTE — up to 2 intermediate airports
#   dijkstra  Current production algorithm via the API (optional)
#             NOTE: tests a full A→B→A round-trip, not just A→B.
#             Both legs must be routable for the route to count as found.
#
# Usage:
#   ./scripts/compare_search_algos.sh [postgres-url] [api-host]
#
#   postgres-url  defaults to postgresql://localhost:5432/flightsearch
#   api-host      optional; enables Dijkstra test if provided
#                 e.g. http://localhost:7070
#                      https://flightsearch-production-d643.up.railway.app

DB="${1:-postgresql://localhost:5432/flightsearch}"
API_HOST="${2:-}"
DATE="2026-09-13"

ctrl_reachable=0
join1_found=0; join2_found=0; cte2_found=0; dijk_found=0
join1_missed=(); join2_missed=(); cte2_missed=(); dijk_missed=()

# Returns 1 if the query produces any row, 0 otherwise.
# Using existence checks instead of COUNT(*) lets PostgreSQL short-circuit
# recursive CTEs once the first matching path is found.
exists_q() {
    local result
    result=$(psql "$DB" -tAq -c "$1" 2>/dev/null | tr -d '[:space:]')
    [ -n "$result" ] && echo "1" || echo "0"
}

# Returns 1 if the non-recursive query count is > 0, 0 otherwise.
count_q() {
    local result
    result=$(psql "$DB" -tAq -c "$1" 2>/dev/null | tr -d '[:space:]')
    [ "${result:-0}" -gt 0 ] && echo "1" || echo "0"
}

# Recursive CTE: checks whether any simple path from origin to dest exists
# within (limit - 1) intermediate airports.
# hops starts at 1 (base = direct connection, 0 intermediates).
# limit=3 → up to 2 intermediates; limit=4 → up to 3 intermediates.
# LIMIT 1 on the outer query allows PostgreSQL to stop once one path is found.
run_cte() {
    exists_q "WITH RECURSIVE paths(cur, path, hops) AS (
           SELECT destination, ARRAY[origin::text, destination::text], 1
           FROM flights WHERE origin = '$1'
           UNION ALL
           SELECT f.destination, p.path || f.destination::text, p.hops + 1
           FROM paths p JOIN flights f ON p.cur = f.origin
           WHERE NOT (f.destination = ANY(p.path)) AND p.hops < $3
       )
       SELECT 1 FROM paths WHERE cur = '$2' LIMIT 1;"
}

run_join_1() {
    count_q "SELECT COUNT(*) FROM flights f1
             JOIN flights f2 ON f1.destination = f2.origin
             WHERE f1.origin = '$1' AND f2.destination = '$2';"
}

run_join_2() {
    count_q "SELECT COUNT(*) FROM flights f1
             JOIN flights f2 ON f1.destination = f2.origin
             JOIN flights f3 ON f2.destination = f3.origin
             WHERE f1.origin = '$1' AND f3.destination = '$2';"
}

run_api() {
    local resp
    resp=$(curl -sf \
        "${API_HOST}/api/flights/multicity?from=$1&destinations=$2&departureDate=${DATE}&daysAtEachDestination=3&optimizeBy=price" \
        2>/dev/null) || { echo "0"; return; }
    echo "$resp" | grep -q '\[{' && echo "1" || echo "0"
}

route_num=0

check() {
    local o="$1" d="$2" pair="$1→$2"
    route_num=$((route_num + 1))
    printf "  [%2d/93] %s..." "$route_num" "$pair"

    local ctrl; ctrl=$(run_cte "$o" "$d" 4)
    if [ "$ctrl" -eq 0 ]; then printf " unreachable\n"; return; fi
    ctrl_reachable=$((ctrl_reachable + 1))

    local n1; n1=$(run_join_1 "$o" "$d")
    local n2; n2=$(run_join_2 "$o" "$d")
    local nc; nc=$(run_cte    "$o" "$d" 3)

    if   [ "$n1" -eq 1 ]; then join1_found=$((join1_found + 1))
    else join1_missed+=("$pair"); fi

    if   [ "$n1" -eq 1 ] || [ "$n2" -eq 1 ]; then join2_found=$((join2_found + 1))
    else join2_missed+=("$pair"); fi

    if   [ "$nc" -eq 1 ]; then cte2_found=$((cte2_found + 1))
    else cte2_missed+=("$pair"); fi

    if [ -n "$API_HOST" ]; then
        local nd; nd=$(run_api "$o" "$d")
        if   [ "$nd" -gt 0 ]; then dijk_found=$((dijk_found + 1))
        else dijk_missed+=("$pair"); fi
    fi

    local j1=" "; local j2=" "; local c2=" "
    [ "$n1" -eq 1 ] && j1="✓" || j1="✗"
    { [ "$n1" -eq 1 ] || [ "$n2" -eq 1 ]; } && j2="✓" || j2="✗"
    [ "$nc" -eq 1 ] && c2="✓" || c2="✗"
    printf " join_1:%s  join_2:%s  cte_2:%s\n" "$j1" "$j2" "$c2"
}

echo "Running — this will take a few minutes..."

check ITM HIJ; check CKG AMS; check HRG LPL; check OAK MUC; check ITM JFK
check CHS OSL; check MFM YNT; check BEG MRS; check MIA RKS; check HEL BHX
check GRR MTY; check FCO ADL; check ZRH ARN; check MNL VNO; check JFK RAK
check LIL IBZ; check JMK EWR; check PUS CRK; check RYG ORD; check RNO HND
check NUE ADB; check ZTH RBA; check DUB CLJ; check RSW FRA; check JED MCO
check BGY CIY; check CDG MJV; check MPL IST; check CLO FLR; check KIR PSA
check SVG NUE; check HKG GVA; check YLW EWR; check HET NGB; check OAK GRB
check KHN NRT; check SEA HKG; check MUC FLN; check SXR HKG; check MRS MNL
check GVA CAN; check SVG FUE; check GLA CGN; check CPT PDX; check DRW KMG
check BFS POZ; check MPL YVR; check PIT FAT; check LJU LCA; check HHN EWR
check ZAZ GRQ; check PUJ LPA; check MEL OKJ; check YUL CNF; check EWR EAS
check SYD DEN; check BWI DUB; check WRO BLL; check WNZ KIJ; check BUD YVR
check RSW ZRH; check ARN JTR; check FOC JHB; check OPO FEZ; check PEK YHZ
check DXB CHS; check PEK LIM; check ZAG ICN; check GOA JFK; check ATL DAY
check VAR VNO; check PUY MXP; check LGG BVA; check FUE PMO; check CMB XMN
check BLQ RDU; check DUS LNZ; check PVG LUX; check SYD MBA; check MAH YYZ
check BLQ ORD; check FAT HNL; check BOS IAH; check CFE FAO; check JFK HIJ
check ZTH BEG; check NCL SVG; check OTP ORY; check FCO EAS; check NAP TSF
check YXY AKL; check MNL YQR; check KKN JNB

N=$ctrl_reachable

pct() { [ "$N" -eq 0 ] && echo "—" || printf "%d%%" $(( $1 * 100 / N )); }

missed_label() {
    local n=$1
    [ "$((N - n))" -eq 0 ] && echo "—" || echo "$((N - n))"
}

echo ""
echo "=== Results (${N} routes reachable per control) ==="
printf "%-30s  %7s  %7s  %8s\n" "Approach" "Found" "Missed" "Coverage"
printf "%-30s  %7s  %7s  %8s\n" "--------" "-----" "------" "--------"
printf "%-30s  %3d/%-3d  %7s  %8s\n" \
    "join_1  (1 intermediate)"     "$join1_found" "$N" "$(missed_label $join1_found)" "$(pct $join1_found)"
printf "%-30s  %3d/%-3d  %7s  %8s\n" \
    "join_2  (1-2 intermediates)"  "$join2_found" "$N" "$(missed_label $join2_found)" "$(pct $join2_found)"
printf "%-30s  %3d/%-3d  %7s  %8s\n" \
    "cte_2   (depth 2)"            "$cte2_found"  "$N" "$(missed_label $cte2_found)"  "$(pct $cte2_found)"
if [ -n "$API_HOST" ]; then
    printf "%-30s  %3d/%-3d  %7s  %8s\n" \
        "dijkstra (API, round-trip)"   "$dijk_found"  "$N" "$(missed_label $dijk_found)"  "$(pct $dijk_found)"
fi

print_missed() {
    local label="$1"; shift
    [ "$#" -eq 0 ] && return
    echo ""
    echo "Missed by $label:"
    for r in "$@"; do echo "  $r"; done
}

print_missed "join_1"   "${join1_missed[@]:-}"
print_missed "join_2"   "${join2_missed[@]:-}"
print_missed "cte_2"    "${cte2_missed[@]:-}"
[ -n "$API_HOST" ] && print_missed "dijkstra" "${dijk_missed[@]:-}"
