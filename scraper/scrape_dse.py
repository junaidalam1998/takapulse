#!/usr/bin/env python3
"""Fetch DSE last prices and circuit limits, upsert stocks_master, then evaluate alerts."""

from __future__ import annotations

import os
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

import requests
from bs4 import BeautifulSoup

PRICE_URLS = (
    "https://old.dsebd.org/latest_share_price_scroll_l.php",
    "https://dsebd.org/latest_share_price_scroll_l.php",
)
CIRCUIT_URLS = (
    "https://old.dsebd.org/cbul.php",
    "https://dsebd.org/cbul.php",
)
HEADERS = {"User-Agent": "TakaPulseScraper/1.0 (+https://takapulse.local)"}
DHAKA = timezone(timedelta(hours=6))


def load_local_env() -> None:
    env_path = Path(__file__).resolve().parent.parent / ".env.local"
    if not env_path.exists():
        return
    for raw in env_path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip())


def require_env(name: str) -> str:
    value = os.environ.get(name, "").strip()
    if not value:
        raise RuntimeError(f"Missing required environment variable: {name}")
    return value


def is_market_open(now: datetime | None = None) -> bool:
    local = (now or datetime.now(timezone.utc)).astimezone(DHAKA)
    if local.weekday() not in {6, 0, 1, 2, 3}:  # Sun-Thu
        return False
    minutes = local.hour * 60 + local.minute
    return 10 * 60 <= minutes <= 14 * 60 + 30


def fetch_html(urls: tuple[str, ...]) -> str:
    last_error: Exception | None = None
    for url in urls:
        for verify in (True, False):
            try:
                response = requests.get(url, headers=HEADERS, timeout=30, verify=verify)
                response.raise_for_status()
                if not verify:
                    print(f"SSL verification failed for {url}; retried without verify.", file=sys.stderr)
                return response.text
            except requests.exceptions.SSLError as exc:
                last_error = exc
                print(f"SSL error for {url}: {exc}", file=sys.stderr)
            except requests.RequestException as exc:
                last_error = exc
                print(f"Request error for {url}: {exc}", file=sys.stderr)
                break
    raise RuntimeError(f"Unable to fetch DSE HTML: {last_error}")


def parse_number(value: str) -> float | None:
    cleaned = value.replace(",", "").replace("%", "").strip()
    if cleaned in {"", "-", "--"}:
        return None
    try:
        return float(cleaned)
    except ValueError:
        return None


def header_index(cells: list[str], *names: str) -> int | None:
    lowered = [cell.lower() for cell in cells]
    for name in names:
        for index, cell in enumerate(lowered):
            if name in cell:
                return index
    return None


def parse_prices(html: str) -> dict[str, dict[str, float]]:
    soup = BeautifulSoup(html, "html.parser")
    rows: dict[str, dict[str, float]] = {}
    for table in soup.find_all("table"):
        headers = [th.get_text(" ", strip=True) for th in table.find_all("th")]
        ticker_i = header_index(headers, "trading code")
        ltp_i = header_index(headers, "ltp")
        ycp_i = header_index(headers, "ycp")
        volume_i = header_index(headers, "volume")
        if None in {ticker_i, ltp_i, ycp_i, volume_i}:
            continue
        for tr in table.find_all("tr"):
            cells = [td.get_text(" ", strip=True) for td in tr.find_all("td")]
            if len(cells) <= max(ticker_i, ltp_i, ycp_i, volume_i):
                continue
            ticker = cells[ticker_i].split()[0].upper()
            ltp = parse_number(cells[ltp_i])
            ycp = parse_number(cells[ycp_i])
            volume = parse_number(cells[volume_i])
            if not ticker or ltp is None or ycp is None or ycp == 0:
                continue
            rows[ticker] = {
                "ltp": round(ltp, 2),
                "ycp": round(ycp, 2),
                "change_percent": round(((ltp - ycp) / ycp) * 100, 2),
                "volume": int(volume or 0),
            }
        if rows:
            return rows
    raise RuntimeError("DSE price table was empty or the layout changed.")


def parse_circuits(html: str) -> dict[str, dict[str, float]]:
    soup = BeautifulSoup(html, "html.parser")
    limits: dict[str, dict[str, float]] = {}
    for table in soup.find_all("table"):
        headers = [th.get_text(" ", strip=True) for th in table.find_all("th")]
        ticker_i = header_index(headers, "trade code", "trading code")
        lower_i = header_index(headers, "lower")
        upper_i = header_index(headers, "upper")
        if None in {ticker_i, lower_i, upper_i}:
            continue
        for tr in table.find_all("tr"):
            cells = [td.get_text(" ", strip=True) for td in tr.find_all("td")]
            if len(cells) <= max(ticker_i, lower_i, upper_i):
                continue
            ticker = cells[ticker_i].split()[0].upper()
            lower = parse_number(cells[lower_i])
            upper = parse_number(cells[upper_i])
            if ticker and lower is not None and upper is not None:
                limits[ticker] = {"circuit_lower": round(lower, 2), "circuit_upper": round(upper, 2)}
        if limits:
            return limits
    print("Circuit-breaker table missing; falling back to 10% bands.", file=sys.stderr)
    return {}


def supabase_headers(service_key: str) -> dict[str, str]:
    return {
        "apikey": service_key,
        "Authorization": f"Bearer {service_key}",
        "Content-Type": "application/json",
        "Prefer": "resolution=merge-duplicates,return=minimal",
    }


def fetch_existing(url: str, service_key: str) -> dict[str, dict[str, Any]]:
    response = requests.get(
        f"{url}/rest/v1/stocks_master?select=ticker,company_name,sector,dividend_yield",
        headers=supabase_headers(service_key),
        timeout=30,
    )
    response.raise_for_status()
    return {row["ticker"]: row for row in response.json()}


def upsert_stocks(url: str, service_key: str, prices: dict[str, dict[str, float]], circuits: dict[str, dict[str, float]]) -> int:
    existing = fetch_existing(url, service_key)
    now = datetime.now(timezone.utc).isoformat()
    payload: list[dict[str, Any]] = []
    for ticker, price in prices.items():
        previous = existing.get(ticker, {})
        circuit = circuits.get(ticker)
        ycp = price["ycp"]
        payload.append(
            {
                "ticker": ticker,
                "company_name": previous.get("company_name") or ticker,
                "sector": previous.get("sector") or "Unclassified",
                "ltp": price["ltp"],
                "ycp": ycp,
                "change_percent": price["change_percent"],
                "volume": price["volume"],
                "circuit_upper": circuit["circuit_upper"] if circuit else round(ycp * 1.10, 2),
                "circuit_lower": circuit["circuit_lower"] if circuit else round(ycp * 0.90, 2),
                "dividend_yield": previous.get("dividend_yield"),
                "updated_at": now,
            }
        )
    for start in range(0, len(payload), 200):
        chunk = payload[start : start + 200]
        response = requests.post(
            f"{url}/rest/v1/stocks_master?on_conflict=ticker",
            headers=supabase_headers(service_key),
            json=chunk,
            timeout=60,
        )
        response.raise_for_status()
    return len(payload)


def trigger_evaluate(app_url: str, cron_secret: str) -> None:
    response = requests.post(
        f"{app_url.rstrip('/')}/api/alerts/evaluate",
        headers={"Authorization": f"Bearer {cron_secret}"},
        timeout=60,
    )
    if response.status_code >= 400:
        raise RuntimeError(f"Alert evaluate failed ({response.status_code}): {response.text[:300]}")
    print(f"Alert evaluate: {response.status_code} {response.text[:300]}")


def main() -> int:
    load_local_env()
    market_open = is_market_open()
    if not market_open:
        print("DSE is closed; scraping the last published session.")
    try:
        prices = parse_prices(fetch_html(PRICE_URLS))
        circuits = parse_circuits(fetch_html(CIRCUIT_URLS))
        count = upsert_stocks(
            require_env("NEXT_PUBLIC_SUPABASE_URL"),
            require_env("SUPABASE_SERVICE_ROLE_KEY"),
            prices,
            circuits,
        )
        print(f"Upserted {count} tickers into stocks_master.")
        trigger_evaluate(require_env("NEXT_PUBLIC_APP_URL"), require_env("CRON_SECRET"))
        return 0
    except Exception as exc:  # noqa: BLE001 - CLI entrypoint needs a clean failure message
        print(f"Scraper failed: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
