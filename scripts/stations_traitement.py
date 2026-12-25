import json
from pathlib import Path

import requests

API_URL = "https://hubeau.eaufrance.fr/api/v2/hydrometrie/referentiel/stations"
OUTPUT_FILE = Path(__file__).resolve().parents[1] / "public" / "data" / "stations.geojson"
PROPERTIES_TO_KEEP = {
    "code_station",
    "libelle_station",
    "code_site",
    "libelle_site",
    "libelle_cours_eau",
    "libelle_commune",
    "libelle_departement",
    "descriptif_station",
    "date_ouverture_station",
    "date_fermeture_station",
    "en_service",
    "longitude_station",
    "latitude_station",
}

try:
    response = requests.get(
        API_URL,
        params={"format": "geojson", "size": 10000},
        timeout=90,
    )
    response.raise_for_status()
    content = response.json()

    if content["count"] != len(content["features"]):
        raise Exception("Le référentiel des stations est paginé : adaptez le script avant de continuer.")

    for feature in content["features"]:
        feature["properties"] = {
            key: value
            for key, value in feature["properties"].items()
            if key in PROPERTIES_TO_KEEP
        }

    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_FILE.write_text(
        json.dumps(content, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    print("Nombre de stations :", len(content["features"]))
except (requests.exceptions.RequestException, KeyError, ValueError) as error:
    print("Erreur lors de la création du référentiel des stations :", error)
    raise SystemExit(1) from error
