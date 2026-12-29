"""Choices that look random but come out the same on every run and every machine."""

import hashlib


def fraction(key: str) -> float:
    """A number from 0 up to 1 that depends only on the key. Python's own hash() changes between runs."""
    digest = hashlib.sha256(key.encode()).digest()
    return int.from_bytes(digest[:8], "big") / 2**64


def pick(options: list, key: str):
    return options[int(fraction(key) * len(options))]
