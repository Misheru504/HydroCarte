import json
from pathlib import Path

import requests

API_URL = "https://hubeau.eaufrance.fr/api/v2/hydrometrie/referentiel/sites"
OUTPUT_FILE = Path(__file__).resolve().parents[1] / "public" / "data" / "sites.geojson"
PROPERTIES_TO_KEEP = {
    "code_cours_eau",
    "statut_site",
    "libelle_cours_eau",
    "code_site",
    "libelle_departement",
    "code_departement",
    "libelle_site",
    "date_maj_site",
    "libelle_commune",
    "libelle_region",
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
        raise Exception("Le référentiel des sites est paginé : adaptez le script avant de continuer.")

    for feature in content["features"]:
        properties = feature["properties"]
        # L’API inverse latitude et longitude pour ces deux projections.
        if properties.get("code_projection") in (31, 52):
            coordinates = feature["geometry"]["coordinates"]
            feature["geometry"]["coordinates"] = [coordinates[1], coordinates[0]]

        feature["properties"] = {
            key: value
            for key, value in properties.items()
            if key in PROPERTIES_TO_KEEP
        }

    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_FILE.write_text(
        json.dumps(content, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    print("Nombre de sites :", len(content["features"]))
except (requests.exceptions.RequestException, KeyError, ValueError) as error:
    print("Erreur lors de la création du référentiel des sites :", error)
    raise SystemExit(1) from error
