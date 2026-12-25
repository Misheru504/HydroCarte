import json
from datetime import datetime, timezone
from pathlib import Path

import requests

API_URL = "https://hubeau.eaufrance.fr/api/v2/hydrometrie/observations_tr"
OUTPUT_FILE = Path(__file__).resolve().parents[1] / "public" / "data" / "fraicheur.json"
PAGE_SIZE = 20000
FIELDS = "code_site,code_station,grandeur_hydro,date_obs,resultat_obs"

try:
    response = requests.get(
        API_URL,
        params={
            "format": "json",
            "size": PAGE_SIZE,
            "sort": "desc",
            "fields": FIELDS,
        },
        timeout=90,
    )
    response.raise_for_status()
    content = response.json()
    rows = content.get("data", [])
    sites = {}

    for row in rows:
        code_site = row.get("code_site")
        date_obs = row.get("date_obs")
        grandeur = row.get("grandeur_hydro")
        if not code_site or not date_obs or grandeur not in ("H", "Q"):
            continue

        entry = sites.setdefault(code_site, {"date": date_obs, "grandeurs": set()})
        if date_obs >= entry["date"]:
            entry["date"] = date_obs
        entry["grandeurs"].add(grandeur)

    dates = [row["date_obs"] for row in rows if row.get("date_obs")]
    serializable_sites = {
        code: {
            "date": entry["date"],
            "grandeurs": sorted(entry["grandeurs"]),
        }
        for code, entry in sites.items()
    }
    result = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "source": "Hub’Eau · observations temps réel",
        "siteCount": len(serializable_sites),
        "rowCount": len(rows),
        "totalAvailable": content.get("count"),
        "observationWindow": {
            "oldest": min(dates) if dates else None,
            "newest": max(dates) if dates else None,
        },
        "partial": len(rows) < content.get("count", 0),
        "sites": serializable_sites,
    }

    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_FILE.write_text(
        json.dumps(result, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    print("Sites dans l’extrait de fraîcheur :", len(serializable_sites))
except (requests.exceptions.RequestException, KeyError, ValueError) as error:
    print("Erreur lors de la création de l’extrait de fraîcheur :", error)
    raise SystemExit(1) from error
