"""Curah hujan harian per provinsi (Open-Meteo Archive / ERA5) di titik koordinat Bapanas.

Keluaran: data/raw/rain.csv (date, province_id, rain_mm)
Jalankan setelah collect_bapanas.py (membaca bapanas_meta.json).
"""
import csv, json, os, time, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = Path(os.environ.get("PL_RAW", ROOT / "data" / "raw"))

def main():
    meta = json.loads((RAW / "bapanas_meta.json").read_text(encoding="utf-8"))
    start, end = meta["start"], meta["end"]
    rows = []
    for pid, p in meta["provinces"].items():
        lat, lon = [float(v) for v in p["latlong"].split(",")]
        url = (f"https://archive-api.open-meteo.com/v1/archive?latitude={lat:.4f}&longitude={lon:.4f}"
               f"&start_date={start}&end_date={end}&daily=precipitation_sum&timezone=Asia%2FJakarta")
        for attempt in range(4):
            try:
                with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "PanganLens-research/0.1"}), timeout=60) as r:
                    d = json.load(r)["daily"]
                break
            except Exception as e:
                print("ulang", p["name"], e); time.sleep(5 + attempt * 5); d = None
        if not d:
            continue
        for t, v in zip(d["time"], d["precipitation_sum"]):
            rows.append([t, pid, v if v is not None else ""])
        time.sleep(0.4)
    with open(RAW / "rain.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(["date", "province_id", "rain_mm"]); w.writerows(rows)
    print("selesai:", len(rows), "baris")

if __name__ == "__main__":
    main()
