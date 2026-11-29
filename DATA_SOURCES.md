# Pakistan Location Dataset

## Primary source

The offline dataset in `public/pakistan-locations.json` is derived from the GeoNames Pakistan country dump:

- https://download.geonames.org/export/dump/PK.zip
- GeoNames data is licensed under [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/)
- The GeoNames country dump is used for names, alternate names, coordinates, administrative codes and feature types.

Province and district names are supplemented from:

- `admin1CodesASCII.txt`
- `admin2Codes.txt`

The source dump is documented as-is and may omit or contain outdated geographic names. The app also allows custom location entry.

## Transport supplement

`public/pakistan-transport-locations.json` contains manually maintained transport towns, mandis, tehsil towns, ports, industrial areas and border/highway locations requested for Truck Hisab.

The GeoNames and manual data are merged and deduplicated for search. The files can be regenerated or updated offline at runtime.

## Compact app format

The app loads `public/pakistan-locations.min.json` (lookup tables + rows, no coordinates, ~4 MB instead of ~20 MB).
To regenerate: run `python scripts/generatePakistanLocations.py` (writes the verbose `public/pakistan-locations.json`), then `node scripts/compactLocations.mjs` and delete the verbose file so it is not bundled.
