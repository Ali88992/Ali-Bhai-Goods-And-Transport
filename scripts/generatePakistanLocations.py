import json
from pathlib import Path

source = Path(r"C:\Users\Admin\.copilot\session-state\39e562dd-6cbb-4f6d-8c2f-b9a53b98481a\files\PK-geonames\PK.txt")
admin1_file = Path(r"C:\Users\Admin\.copilot\session-state\39e562dd-6cbb-4f6d-8c2f-b9a53b98481a\files\admin1CodesASCII.txt")
admin2_file = Path(r"C:\Users\Admin\.copilot\session-state\39e562dd-6cbb-4f6d-8c2f-b9a53b98481a\files\admin2Codes.txt")
project = Path(r"C:\Users\Admin\Downloads\ali bhai gudz and transport")
output = project / "public" / "pakistan-locations.json"

provinces = {}
for line in admin1_file.read_text(encoding="utf-8", errors="replace").splitlines():
    parts = line.split("\t")
    if len(parts) >= 2 and parts[0].startswith("PK."):
        provinces[parts[0]] = parts[1] or parts[2]

districts = {}
for line in admin2_file.read_text(encoding="utf-8", errors="replace").splitlines():
    parts = line.split("\t")
    if len(parts) >= 2 and parts[0].startswith("PK."):
        districts[parts[0]] = parts[1].replace(" District", "").strip()

type_names = {
    "PPL": "Populated place", "PPLA": "Administrative headquarters",
    "PPLA2": "District headquarters", "PPLA3": "Tehsil headquarters",
    "PPLA4": "Subdivision headquarters", "PPLC": "Capital",
    "PPLX": "Town/quarter", "PPLL": "Populated locality",
    "PPLQ": "Former populated place", "PPLS": "Populated places",
    "PPLF": "Farm village", "PPLG": "Seat of government",
    "RSTN": "Railway station", "RSTP": "Railway stop",
    "RDJCT": "Road junction", "MKT": "Market",
    "PRT": "Port", "INDS": "Industrial area",
    "MFG": "Factory", "ADMF": "Administrative facility",
    "AIRP": "Airport", "FY": "Ferry", "RDIN": "Road intersection",
    "PSH": "Port settlement",
}

allowed = set(type_names)
locations = []
seen = set()

for line in source.read_text(encoding="utf-8", errors="replace").splitlines():
    parts = line.split("\t")
    if len(parts) < 16:
        continue
    geoname_id, name, _, alternates, lat, lng, _, feature_code = parts[:8]
    admin1_code = parts[10] if len(parts) > 10 else ""
    admin2_code = parts[11] if len(parts) > 11 else ""
    if feature_code not in allowed and not feature_code.startswith("PPL"):
        continue
    key = name.casefold()
    if key in seen:
        continue
    seen.add(key)
    admin1_key = f"PK.{admin1_code}"
    admin2_key = f"{admin1_key}.{admin2_code}" if admin2_code else ""
    province = provinces.get(admin1_key, "")
    district = districts.get(admin2_key, "")
    aliases = [alias.strip() for alias in alternates.split(",") if alias.strip() and alias.strip().casefold() != name.casefold()]
    record = {
        "id": geoname_id,
        "name": name,
        "province": province,
        "district": district,
        "type": type_names.get(feature_code, "Populated place"),
        "latitude": float(lat),
        "longitude": float(lng),
    }
    if aliases:
        record["aliases"] = aliases[:8]
    locations.append(record)

locations.sort(key=lambda item: (item["name"].casefold(), item["province"]))
output.write_text(json.dumps(locations, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"Wrote {len(locations)} locations to {output}")
