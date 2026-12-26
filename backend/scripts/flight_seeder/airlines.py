"""How each airline prices itself, what it flies, and who took over from the ones that closed."""

ULTRA_LOW_COST, LOW_COST, HYBRID, FULL, PREMIUM = "ultra low cost", "low cost", "hybrid", "full service", "premium"

KINDS = {
    ULTRA_LOW_COST: "FR W6 W9 F9 G4 AK FD QZ Z2 VJ 9C VB Y4 6E 5J JT G9".split(),
    LOW_COST: "U2 VY EW HV LS TR JQ GK FZ UO 7C LJ BX D7 DY WN QS G3 AD H2 FY FS PC".split(),
    HYBRID: "B6 AS HA TS DE WS UX EI BT A3 VA PG HX HD EN S4 AR GF UL".split(),
    PREMIUM: "EK QR SQ EY CX NH JL".split(),
}
KIND_BY_AIRLINE = {code: kind for kind, codes in KINDS.items() for code in codes}


def kind_of(airline: str) -> str:
    return KIND_BY_AIRLINE.get(airline, FULL)


# Mainline and regional partners together, because the database files both under the mainline code
FLEETS = {
    code: aircraft.split()
    for code, aircraft in {
        "2K": "319 320", "2L": "E90 E95 295", "2P": "DH8 AT7 320", "3U": "319 320 321 32S 32Q 332 333 359",
        "4N": "AT5 73G 738", "4Z": "E70 E90 ER4", "5J": "AT7 320 32S 32Q 339", "6E": "AT7 320 32S 32Q 789",
        "7C": "738 73M", "9C": "320 32S 32Q", "A3": "AT7 320 32S 32Q",
        "AA": "E75 CR7 CR9 319 320 321 32Q 738 73M 772 77W 788 789",
        "AC": "DH8 E75 CR9 220 319 320 321 73M 333 77L 77W 788 789", "AD": "AT7 E95 295 32S 32Q 332 339",
        "AF": "E70 E90 220 319 320 321 332 772 77W 789 359", "AI": "319 32S 321 32Q 738 73M 77L 77W 788 789 359",
        "AK": "320 32S 32Q", "AM": "E90 738 73M 7M9 788 789", "AR": "E90 73G 738 73M 332",
        "AS": "E75 73G 738 739 73M 7M9 789", "AT": "AT7 E90 738 73M 788 789", "AV": "319 320 32S 788",
        "AY": "AT7 E90 319 320 321 333 359", "AZ": "220 319 320 32S 32Q 332 339 359", "B6": "220 320 321 32Q",
        "BA": "E90 319 320 32S 321 32Q 772 77W 788 789 78X 351 388", "BG": "DH8 738 788 789 77W",
        "BI": "320 32S 788 789", "BR": "AT7 321 333 77W 789 78X", "BT": "220", "BX": "320 321 32Q",
        "CA": "319 320 32S 321 32Q 738 73M 332 333 359 77W 789 74H", "CI": "738 32Q 333 359 77W",
        "CM": "73G 738 7M9", "CX": "320 32Q 333 359 351 77W", "CY": "220 320",
        "CZ": "319 320 32S 321 32Q 738 73M 333 359 77W 788 789", "D7": "333 339", "DE": "320 32S 321 32Q 339",
        "DL": "E75 CR7 CR9 220 319 320 321 32Q 73G 738 739 752 332 333 339 763 764 359", "DY": "738 73M",
        "EI": "AT7 320 32S 32Q 332 333", "EK": "77W 77L 388 359", "EN": "E90 E95",
        "ET": "DH8 73G 738 73M 77L 77W 788 789 359 351", "EU": "319 320 32S 321", "EW": "319 320 32S 321 32Q",
        "EY": "320 32S 321 32Q 77W 789 78X 351 388", "F9": "320 32S 321 32Q", "FB": "E90 220 319 320",
        "FD": "320 32S 32Q", "FI": "DH8 73M 7M9 752 763 32Q", "FJ": "AT7 738 73M 332 333 359",
        "FM": "738 73M 789", "FR": "320 738 73M", "FW": "CR7", "FY": "AT7 738", "FZ": "738 73M 7M9",
        "G3": "73G 738 73M", "G4": "319 320 73M", "G5": "CR9 320 32S", "G9": "320 32S 321 32Q",
        "GA": "AT7 738 332 333 339 77W", "GF": "320 32S 321 32Q 789", "GK": "320 32Q", "GS": "E90 E95 320 32S 321 332",
        "H2": "32S 32Q", "HA": "332 32Q 789", "HD": "738 763", "HM": "DH8 320 32S",
        "HO": "320 32S 321 32Q 789", "HU": "738 73M 332 333 788 789", "HV": "73G 738 32Q", "HX": "320 333",
        "IB": "CR9 AT7 319 320 32S 321 32Q 332 333 359", "JJ": "319 320 32S 321 32Q 763 77W 789 359",
        "JL": "AT7 E70 E90 738 763 772 773 77W 788 789 359 351", "JQ": "320 32S 321 32Q 788", "JT": "AT7 738 739 333",
        "JU": "AT7 E90 319 320 332", "KE": "220 738 739 73M 321 32Q 333 772 773 77W 788 789 78X 359 388",
        "KL": "E75 E90 295 73G 738 739 32Q 332 333 772 77W 789 78X", "KM": "320 32S",
        "KQ": "E90 738 788", "KU": "320 32S 332 339 77W", "LA": "319 320 32S 321 32Q 763 788 789",
        "LH": "CR9 E90 319 320 32S 321 32Q 333 343 346 359 74H 789 388", "LJ": "738 73M 772",
        "LO": "E70 E75 E90 E95 738 73M 788 789", "LS": "738 32Q", "LX": "220 320 32S 321 32Q 333 343 77W 359",
        "LY": "738 739 77W 772 788 789", "ME": "320 32Q 332", "MF": "738 73M 32Q 788 789",
        "MH": "AT7 738 73M 333 339 359", "MS": "220 320 32S 32Q 738 333 77W 789 359",
        "MU": "319 320 32S 321 32Q 738 73M 332 333 359 77W 789", "NH": "DH8 738 320 32S 321 32Q 763 772 773 77W 788 789 78X",
        "NP": "320 321", "NS": "E90 738 320", "NZ": "AT7 DH8 320 32S 32Q 77W 789",
        "OS": "E95 320 32S 321 32Q 763 772 788 789", "OU": "DH8 220 319 320", "PG": "AT7 319 320",
        "PK": "AT7 320 772 77W", "PR": "DH8 320 321 32Q 333 77W 359", "PZ": "320", "QF": "DH8 E90 220 73G 738 32Q 332 333 789 388",
        "QR": "320 32S 32Q 73M 332 333 77L 77W 788 789 359 351 388", "QS": "738 73M 320", "QZ": "320 32S",
        "RJ": "E75 E90 295 320 32S 32Q 788", "S4": "DH8 320 32S 32Q", "SA": "319 320 332 333 343 359",
        "SK": "AT7 CR9 E90 E95 319 320 32S 32Q 333 359", "SN": "319 320 32S 333", "SQ": "738 73M 359 78X 77W 388",
        "SV": "320 32S 321 32Q 333 77W 789 78X", "TA": "320 32S", "TG": "320 32Q 333 359 77W 772 788 789",
        "TK": "319 320 32S 321 32Q 738 73M 7M9 332 333 359 77W 789", "TP": "AT7 E90 E95 319 320 32S 321 32Q 332 339",
        "TR": "E90 320 32S 32Q 788 789", "TS": "321 32Q 332 333", "U2": "319 320 32S 32Q",
        "UA": "CR2 CR7 E70 E75 319 320 32Q 73G 738 739 73M 7M9 752 753 763 764 772 77W 788 789 78X",
        "UL": "320 32S 321 32Q 332 333", "UO": "320 32S 321 32Q", "UX": "738 73M 788 789",
        "VA": "E90 73G 738 73M 77W", "VB": "320 321", "VJ": "320 321 32Q 333", "VN": "AT7 321 32Q 359 789 78X",
        "VS": "333 339 789 351", "VY": "319 320 32S 321 32Q", "W6": "320 321 32S 32Q", "W9": "321 32Q",
        "WN": "73G 738 73M", "WS": "DH8 73G 738 73M 789", "WY": "738 73M 7M9 333 789", "XL": "319 320 32S",
        "Y4": "320 32S 321 32Q", "Z2": "320 32S",
        "BZ": "738 73M", "5N": "738", "GY": "E90 320", "AH": "AT7 738 332",
    }.items()
}

REMOVED = None

# Who flies the routes of airlines that have closed or merged. A route listed here wins over the airline's default.
# Spirit closed in May 2026, and Korean Air absorbed Asiana in December 2026.
SUCCESSORS = {
    "3K": "TR", "4M": "AR", "5N": "6E", "AB": "4Z", "BE": "U2", "C9": "Y4", "DA": "RJ", "EQ": "XL", "F3": "SV",
    "FL": "WN", "FT": "FZ", "G8": "6E", "GE": "CI", "HG": "OS", "HQ": "SN", "KA": "CX", "NK": "F9", "O6": "G3",
    "OK": "QS", "OZ": "KE", "VX": "AS", "WW": "FI",
}
SUCCESSORS_BY_ROUTE = {
    ("3K", "KIX", "MNL"): "5J", ("3K", "KIX", "TPE"): "BR",
    ("4M", "MIA", "PUJ"): "AA",
    ("5N", "AUH", "MAA"): "EY",
    # These two are open, but the data gives their code to somebody else's flights
    ("AE", "ARN", "ATH"): "A3", ("AE", "AUA", "BOG"): "AV", ("FG", "ESB", "IST"): "TK",
    ("BE", "HEL", "TAY"): "AY", ("BE", "DUB", "EXT"): "EI", ("BE", "BHX", "CDG"): "AF",
    ("C9", "DOM", "STT"): REMOVED,
    ("EQ", "BOG", "UIO"): "AV",
    ("HG", "GRZ", "HER"): "EW", ("HG", "GRZ", "PMI"): "EW", ("HG", "FUE", "SZG"): "EW", ("HG", "HER", "SZG"): "EW",
    ("HG", "LPA", "SZG"): "EW", ("HG", "PMI", "SZG"): "EW", ("HG", "SZG", "TFS"): "EW", ("HG", "GRZ", "TFS"): "EW",
    # Legs between two resorts were stops on one holiday flight, and nobody sold them alone
    ("HQ", "AGP", "FAO"): REMOVED, ("HQ", "LGG", "LIL"): REMOVED,
    ("HQ", "IBZ", "MAH"): "VY", ("HQ", "JMK", "JTR"): "A3", ("HQ", "ADB", "CDG"): "AF",
    **{("HQ", *sorted(("LIL", resort))): "U2" for resort in "AGP AJA CFU DBV FAO FUE RHO SPU TFS".split()},
    ("OK", "BCN", "PMI"): "VY", ("OK", "LPA", "MAD"): "UX", ("OK", "MAD", "TFN"): "UX", ("OK", "ICN", "PRG"): "KE",
}
FORT_LAUDERDALE_SUCCESSOR = "B6"


def successor_of(airline: str, origin: str, destination: str) -> str | None:
    """The airline to use for this route: the same one if it still flies, or REMOVED if nobody took the route on."""
    route = (airline, *sorted((origin, destination)))
    if route in SUCCESSORS_BY_ROUTE:
        return SUCCESSORS_BY_ROUTE[route]
    if airline == "NK" and "FLL" in (origin, destination):
        return FORT_LAUDERDALE_SUCCESSOR
    return SUCCESSORS.get(airline, airline)
