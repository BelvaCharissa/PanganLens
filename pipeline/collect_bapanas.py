"""Kumpulkan harga harian per provinsi dari Panel Harga Pangan Bapanas.

Sumber: https://panelharga.badanpangan.go.id (endpoint publik yang dipakai halaman peta harga).
Setiap respons (komoditas x tanggal) disimpan di data/raw/cache/ sehingga:
  - pengumpulan bisa dilanjutkan bila terputus,
  - pembaruan harian hanya mengambil tanggal yang belum ada (incremental).
Server membatasi laju (HTTP 429), jadi permintaan dikirim pelan dengan jeda adaptif.

Keluaran: data/raw/bapanas_prices.csv  (date, commodity_id, province_id, price, status; province_id 0 = nasional)
          data/raw/bapanas_meta.json   (komoditas, HAP/HET, provinsi + koordinat)
Jalankan: python pipeline/collect_bapanas.py [jumlah_hari=120]
"""
import csv, json, sys, threading, time, urllib.error, urllib.request
import concurrent.futures as cf
from datetime import date, timedelta
from pathlib import Path

import os
ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "data" / "raw" / "cache"
OUT = Path(os.environ.get("PL_RAW", ROOT / "data" / "raw"))
OFFLINE = "--offline" in sys.argv  # hanya gabungkan cache, tanpa unduh
URL = ("https://api-panelhargav2.badanpangan.go.id/api/front/harga-peta-provinsi"
       "?level_harga_id=3&komoditas_id={cid}&period_date={d}%20-%20{d}")

# id Bapanas -> (slug, level)
COMMODITIES = {
    32: ("cabai-merah-keriting", "konsumen"), 33: ("cabai-rawit-merah", "konsumen"),
    30: ("bawang-merah", "konsumen"), 31: ("bawang-putih", "konsumen"),
    28: ("beras-medium", "konsumen"), 27: ("beras-premium", "konsumen"),
    36: ("telur-ayam-ras", "konsumen"), 35: ("daging-ayam-ras", "konsumen"),
    34: ("daging-sapi", "konsumen"), 37: ("gula-konsumsi", "konsumen"),
    127: ("minyakita", "konsumen"),
    10: ("cabai-merah-keriting", "produsen"), 11: ("cabai-rawit-merah", "produsen"),
    9: ("bawang-merah", "produsen"), 14: ("telur-ayam-ras", "produsen"),
    5: ("beras-medium", "produsen"),
}

delay = 1.05  # batas server: 60 permintaan/menit -> jarak antar-permintaan minimal 1,05 detik
_lock = threading.Lock()
_next = [0.0]


def pace():
    """Jaga jarak antar-permintaan (global, aman untuk beberapa thread)."""
    with _lock:
        now = time.time()
        wait = max(0.0, _next[0] - now)
        _next[0] = max(now, _next[0]) + delay
    if wait:
        time.sleep(wait)


def fetch(cid, d):
    """Ambil satu (komoditas, tanggal); kembalikan dict atau None."""
    global delay
    f = CACHE / f"{cid}_{d.isoformat()}.json"
    if f.exists():
        return json.loads(f.read_text(encoding="utf-8"))
    if OFFLINE:
        return None
    ds = d.strftime("%d/%m/%Y")
    for attempt in range(8):
        pace()
        try:
            req = urllib.request.Request(URL.format(cid=cid, d=ds), headers={"User-Agent": "PanganLens-research/0.1"})
            with urllib.request.urlopen(req, timeout=60) as r:
                p = json.load(r)
            if p.get("status") == "success":
                f.write_text(json.dumps(p, ensure_ascii=False), encoding="utf-8")
                return p
        except urllib.error.HTTPError as e:
            if e.code == 429:
                time.sleep(20 + 10 * attempt)
                continue
        except Exception:
            time.sleep(3)
    return None


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    days = int(args[0]) if args else 120
    CACHE.mkdir(parents=True, exist_ok=True)
    end = date.today() - timedelta(days=1)
    dates = [end - timedelta(days=i) for i in range(days)][::-1]
    # tanggal terbaru dulu supaya data "hari ini" selalu ada walau proses berhenti
    jobs = [(c, d) for d in reversed(dates) for c in COMMODITIES]
    todo = sum(1 for c, d in jobs if not (CACHE / f"{c}_{d.isoformat()}.json").exists())
    print(f"{len(jobs)} permintaan, {todo} belum ada di cache", flush=True)
    meta = {"commodities": {}, "provinces": {}, "collected_at": date.today().isoformat(), "start": dates[0].isoformat(), "end": end.isoformat()}
    # tahap 1: unduh yang belum ada (4 thread, laju tetap <= 60/menit)
    with cf.ThreadPoolExecutor(1 if OFFLINE else 12) as ex:
        for n, _ in enumerate(ex.map(lambda j: fetch(*j), jobs), 1):
            if n % 100 == 0:
                print(f"{n}/{len(jobs)}", flush=True)
    # tahap 2: gabungkan dari cache
    rows, failed = [], 0
    for cid, d in jobs:
        p = fetch(cid, d)
        if not p:
            failed += 1
            continue
        rd, det = p.get("request_data", {}), p.get("detail") or {}
        slug, level = COMMODITIES[cid]
        m = meta["commodities"].setdefault(str(cid), {"id": cid, "slug": slug, "level": level,
            "name": rd.get("komoditas_desc"), "level_desc": rd.get("level_harga_desc"), "hap": None})
        if det.get("hpp_hap") and not m["hap"]:
            m["hap"] = det.get("hpp_hap")  # jobs berurutan dari tanggal terbaru: HAP terbaru yang dipakai
        for x in p.get("data") or []:
            if not x.get("rata_rata_geometrik"):
                continue
            meta["provinces"].setdefault(str(x["province_id"]), {"id": x["province_id"], "name": x["province_name"],
                "code": x.get("province_kode"), "latlong": x.get("latlong")})
            rows.append([d.isoformat(), cid, x["province_id"], x["rata_rata_geometrik"], x.get("status_map") or ""])
        if det.get("hargaratarata"):
            rows.append([d.isoformat(), cid, 0, det["hargaratarata"], det.get("status_map") or ""])
    with open(OUT / "bapanas_prices.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(["date", "commodity_id", "province_id", "price", "status"]); w.writerows(sorted(rows))
    (OUT / "bapanas_meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"selesai: {len(rows)} baris, {failed} permintaan gagal")


if __name__ == "__main__":
    main()
