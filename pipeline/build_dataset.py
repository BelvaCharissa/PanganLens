"""Bangun dataset siap pakai web: pembersihan, fitur, model prediksi, backtest, skor risiko.

Masukan : data/raw/bapanas_prices.csv, data/raw/bapanas_meta.json, data/raw/rain.csv
Keluaran: src/data/summary.json, src/data/c/<slug>.json, data/processed/backtest.csv

Model: satu HistGradientBoostingRegressor per seri komoditas (global untuk semua provinsi,
horizon h=1..14 sebagai fitur) yang memprediksi log-return log(p[t+h]/p[t]).
Kalibrasi: bobot alpha (0..1) per horizon antara model dan baseline naif dipilih pada periode
validasi 21 hari; akurasi dilaporkan pada periode uji 21 hari terakhir yang terpisah.
Interval 80% = kuantil 10%/90% residu log pada periode uji.
"""
import json, math, os, warnings
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor

warnings.filterwarnings("ignore")
ROOT = Path(__file__).resolve().parent.parent
RAW = Path(os.environ.get("PL_RAW", ROOT / "data" / "raw"))
PROC = Path(os.environ.get("PL_PROC", ROOT / "data" / "processed"))
OUT = Path(os.environ.get("PL_OUT", ROOT / "src" / "data"))
H = 14
TEST_DAYS = 21   # periode uji akhir (tidak dipakai melatih/memilih apa pun)
VAL_DAYS = 21    # periode validasi untuk memilih bobot model vs naif
WINDOW = 180  # maksimum hari yang dikirim ke web

ISLAND = {  # kelompok pulau untuk penanda lintas laut
    "Aceh": "Sumatera", "Sumatera Utara": "Sumatera", "Sumatera Barat": "Sumatera", "Riau": "Sumatera",
    "Jambi": "Sumatera", "Sumatera Selatan": "Sumatera", "Bengkulu": "Sumatera", "Lampung": "Sumatera",
    "Kepulauan Bangka Belitung": "Bangka Belitung", "Kepulauan Riau": "Kepulauan Riau",
    "DKI Jakarta": "Jawa", "Jawa Barat": "Jawa", "Jawa Tengah": "Jawa", "D.I Yogyakarta": "Jawa",
    "Jawa Timur": "Jawa", "Banten": "Jawa", "Bali": "Bali", "Nusa Tenggara Barat": "Nusa Tenggara",
    "Nusa Tenggara Timur": "Nusa Tenggara", "Kalimantan Barat": "Kalimantan", "Kalimantan Tengah": "Kalimantan",
    "Kalimantan Selatan": "Kalimantan", "Kalimantan Timur": "Kalimantan", "Kalimantan Utara": "Kalimantan",
    "Sulawesi Utara": "Sulawesi", "Sulawesi Tengah": "Sulawesi", "Sulawesi Selatan": "Sulawesi",
    "Sulawesi Tenggara": "Sulawesi", "Gorontalo": "Sulawesi", "Sulawesi Barat": "Sulawesi",
    "Maluku": "Maluku", "Maluku Utara": "Maluku", "Papua": "Papua", "Papua Barat": "Papua",
    "Papua Selatan": "Papua", "Papua Tengah": "Papua", "Papua Pegunungan": "Papua", "Papua Barat Daya": "Papua",
}


def island_of(name: str) -> str:
    for k, v in sorted(ISLAND.items(), key=lambda kv: -len(kv[0])):
        if k.lower() in name.lower():
            return v
    return "Lainnya"


def parse_hap(s):
    if not s:
        return None, None
    parts = [float(x.strip().replace(".", "")) for x in str(s).split("-") if x.strip()]
    if not parts:
        return None, None
    return (parts[0], parts[-1]) if len(parts) > 1 else (None, parts[0])


def clip01(x, lo, hi):
    if x is None or (isinstance(x, float) and math.isnan(x)):
        return 0.0
    return float(min(1.0, max(0.0, (x - lo) / (hi - lo))))


def features(P: pd.DataFrame, nat: pd.Series, rain: pd.DataFrame) -> dict:
    """P: tanggal x provinsi (harga, sudah diisi). Kembalikan dict nama->DataFrame fitur."""
    L = np.log(P)
    r = L.diff()
    natL = np.log(nat.reindex(P.index).interpolate(limit_direction="both"))
    rain = rain.reindex(index=P.index, columns=P.columns)
    f = {
        "r1": L - L.shift(1), "r3": L - L.shift(3), "r7": L - L.shift(7), "r14": L - L.shift(14), "r28": L - L.shift(28),
        "ma7": L - L.rolling(7).mean(), "ma28": L - L.rolling(28).mean(),
        "vol14": r.rolling(14).std(), "vol28": r.rolling(28).std(),
        "gap_nat": L.sub(natL, axis=0),
        "nat_r7": pd.DataFrame({c: natL - natL.shift(7) for c in P.columns}),
        "nat_r28": pd.DataFrame({c: natL - natL.shift(28) for c in P.columns}),
        "rain7": rain.rolling(7, min_periods=4).sum(), "rain30": rain.rolling(30, min_periods=15).sum(),
        "dow": pd.DataFrame({c: P.index.dayofweek for c in P.columns}, index=P.index),
        "pos_cs": L.sub(L.mean(axis=1), axis=0),  # posisi relatif terhadap rata-rata antarprovinsi hari itu
    }
    return f


def stack(f: dict, dates, provs) -> pd.DataFrame:
    cols = {k: v.loc[dates, provs].stack(future_stack=True) for k, v in f.items()}
    return pd.DataFrame(cols)


def main():
    PROC.mkdir(parents=True, exist_ok=True)
    (OUT / "c").mkdir(parents=True, exist_ok=True)
    meta = json.loads((RAW / "bapanas_meta.json").read_text(encoding="utf-8"))
    df = pd.read_csv(RAW / "bapanas_prices.csv", parse_dates=["date"])
    rain_raw = pd.read_csv(RAW / "rain.csv", parse_dates=["date"]) if (RAW / "rain.csv").exists() else None

    idx = pd.date_range(df.date.min(), df.date.max(), freq="D")
    provinces = {}
    for pid, p in meta["provinces"].items():
        lat, lon = [float(v) for v in p["latlong"].split(",")]
        provinces[int(pid)] = {"id": int(pid), "name": p["name"], "code": p["code"], "lat": round(lat, 4), "lon": round(lon, 4),
                               "island": island_of(p["name"])}
    if rain_raw is not None:
        rain = rain_raw.pivot_table(index="date", columns="province_id", values="rain_mm").reindex(idx)
    else:
        rain = pd.DataFrame(index=idx, columns=list(provinces), dtype=float)

    comm_meta = meta["commodities"]
    series = {}
    for cid, cm in comm_meta.items():
        sub = df[df.commodity_id == int(cid)]
        P = sub.pivot_table(index="date", columns="province_id", values="price").reindex(idx)
        series[int(cid)] = P

    # --- per seri: model + prediksi ---
    results = {}
    backtest_rows = []
    for cid, P_all in series.items():
        cm = comm_meta[str(cid)]
        nat = P_all.get(0)
        P = P_all.drop(columns=[0], errors="ignore")
        observed = P.notna()
        cov = observed.tail(60).mean()
        provs = [c for c in P.columns if cov.get(c, 0) >= 0.6]
        P = P[provs].interpolate(limit=3, limit_direction="forward").ffill(limit=3)
        if nat is None or nat.notna().sum() < 30:
            nat = P.median(axis=1)
        nat = nat.interpolate(limit_direction="both")
        f = features(P, nat, rain)
        L = np.log(P)

        # dataset (origin t, horizon h)
        def make(dates):
            base = stack(f, dates, provs)
            parts = []
            for h in range(1, H + 1):
                y = (L.shift(-h) - L).loc[dates, provs].stack(future_stack=True)
                d = base.copy(); d["h"] = h; d["y"] = y
                parts.append(d)
            return pd.concat(parts)

        dates = P.index[30:]
        data = make(dates).dropna(subset=["y", "r28", "ma28"])
        feat_cols = [c for c in data.columns if c != "y"]
        end = P.index[-1]
        origin = data.index.get_level_values(0)
        target_date = origin + pd.to_timedelta(data["h"], unit="D")
        cut_test = end - pd.Timedelta(days=TEST_DAYS)           # awal periode uji
        cut_val = cut_test - pd.Timedelta(days=VAL_DAYS)         # awal periode validasi

        def new_model():
            return HistGradientBoostingRegressor(max_iter=250, learning_rate=0.05, max_leaf_nodes=15,
                                                 min_samples_leaf=40, l2_regularization=1.0, random_state=7)

        def mape(act_ratio, pred_ratio):
            return float(np.mean(np.abs(pred_ratio - act_ratio) / act_ratio) * 100)

        # 1) VALIDASI: latih dgn target <= cut_val, pilih bobot alpha per horizon
        #    prediksi = alpha * model (alpha=0 -> baseline naif "harga tetap").
        alpha = {h: 0.5 for h in range(1, H + 1)}
        tr_v = data[target_date <= cut_val]
        va = data[(origin > cut_val) & (target_date <= cut_test)]
        if len(tr_v) > 300 and len(va) > 50:
            m = new_model().fit(tr_v[feat_cols], tr_v["y"])
            pv = va.assign(pred=m.predict(va[feat_cols]))
            for h in range(1, H + 1):
                vh = pv[pv.h == h]
                if len(vh) < 20:
                    continue
                act = np.exp(vh["y"].values)
                grid = np.linspace(0, 1, 11)
                scores = [mape(act, np.exp(g * vh["pred"].values)) for g in grid]
                alpha[h] = float(grid[int(np.argmin(scores))])
        # haluskan alpha antar-horizon agar tidak melompat
        al = pd.Series(alpha).rolling(3, center=True, min_periods=1).mean()
        alpha = {int(h): float(v) for h, v in al.items()}

        # 2) UJI: latih dgn target <= cut_test, evaluasi di periode uji yang tidak pernah dilihat
        metrics, q = {}, {}
        tr_t = data[target_date <= cut_test]
        te = data[(origin > cut_test) & (target_date <= end)]
        if len(tr_t) > 300 and len(te) > 50:
            m = new_model().fit(tr_t[feat_cols], tr_t["y"])
            pt = te.assign(raw=m.predict(te[feat_cols]))
            for h in range(1, H + 1):
                th = pt[pt.h == h]
                if len(th) == 0:
                    continue
                act = np.exp(th["y"].values)
                pred = alpha[h] * th["raw"].values
                err = th["y"].values - pred
                mape_b = mape(act, np.exp(pred))
                mape_raw = mape(act, np.exp(th["raw"].values))
                mape_n = mape(act, np.ones_like(act))
                q[h] = (float(np.quantile(err, 0.1)), float(np.quantile(err, 0.9)))
                metrics[h] = {"mape_model": round(mape_b, 2), "mape_naive": round(mape_n, 2), "mape_raw": round(mape_raw, 2),
                              "alpha": round(alpha[h], 2), "n": int(len(th))}
                backtest_rows.append([cm["slug"], cm["level"], h, mape_b, mape_raw, mape_n, alpha[h], len(th)])

        # 3) FINAL: latih dgn semua data, terapkan alpha
        model = new_model().fit(data[feat_cols], data["y"])
        last = stack(f, [end], provs)
        forecasts = {}
        for pid in provs:
            row = last.loc[(end, pid)] if (end, pid) in last.index else None
            if row is None or row.isna()[["r28", "ma28"]].any():
                continue
            X = pd.DataFrame([dict(row, h=h) for h in range(1, H + 1)])[feat_cols]
            yhat = np.clip(model.predict(X), -0.5, 0.5)
            p0 = float(P.loc[end, pid])
            out = []
            for i, h in enumerate(range(1, H + 1)):
                c = alpha[h] * yhat[i]
                lo, hi = q.get(h, (-0.05 * math.sqrt(h / 7), 0.05 * math.sqrt(h / 7)))
                out.append([int(round(p0 * math.exp(c))), int(round(p0 * math.exp(c + lo))), int(round(p0 * math.exp(c + hi)))])
            forecasts[pid] = out
        # forecast nasional = median forecast provinsi relatif
        results[cid] = {"P": P, "raw": P_all.drop(columns=[0], errors="ignore")[provs], "nat": nat, "observed": observed[provs],
                        "forecast": forecasts, "metrics": metrics, "provs": provs, "cov": {int(k): float(v) for k, v in cov.items()}}
        print(f"{cm['slug']:24s} {cm['level']:9s} provinsi={len(provs):2d} "
              f"MAPE7 model={metrics.get(7, {}).get('mape_model')} mentah={metrics.get(7, {}).get('mape_raw')} "
              f"naif={metrics.get(7, {}).get('mape_naive')} alpha={metrics.get(7, {}).get('alpha')}")

    pd.DataFrame(backtest_rows, columns=["slug", "level", "h", "mape_model", "mape_model_raw", "mape_naive", "alpha", "n"]).to_csv(PROC / "backtest.csv", index=False)

    # --- skor risiko & keluaran web ---
    end = idx[-1]
    win = idx[-min(WINDOW, len(idx)):]
    rain30 = rain.tail(30).sum(min_count=15)
    rain_mean30 = rain.rolling(30, min_periods=15).sum().mean()
    rain_p90 = rain.rolling(30, min_periods=15).sum().quantile(0.9)

    commodities_out, risk_table = [], []
    prod_by_slug = {comm_meta[str(c)]["slug"]: c for c in results if comm_meta[str(c)]["level"] == "produsen"}
    for cid, R in results.items():
        cm = comm_meta[str(cid)]
        if cm["level"] != "konsumen":
            continue
        P, nat = R["P"], R["nat"]
        hap_lo, hap_hi = parse_hap(cm.get("hap"))
        last_prices = P.loc[end]
        median_last = float(last_prices.median())
        prov_out = {}
        for pid in R["provs"]:
            s = P[pid]
            p0 = float(s.loc[end])
            fc = R["forecast"].get(pid)
            d7 = p0 / float(s.loc[end - pd.Timedelta(days=7)]) - 1
            d14 = p0 / float(s.loc[end - pd.Timedelta(days=14)]) - 1
            d30 = p0 / float(s.loc[end - pd.Timedelta(days=30)]) - 1
            tail30 = s.tail(30)
            cv30 = float(tail30.std() / tail30.mean())
            f7 = (fc[6][0] / p0 - 1) if fc else 0.0
            vs_hap = (p0 / hap_hi - 1) if hap_hi else None
            disp = p0 / median_last - 1
            factors = {
                "forecast": clip01(f7, 0, 0.15), "hap": clip01(vs_hap, 0, 0.40) if vs_hap is not None else 0.0,
                "momentum": clip01(d14, 0, 0.20), "volatility": clip01(cv30, 0.02, 0.12), "disparity": clip01(disp, 0, 0.5),
            }
            w = {"forecast": 0.30, "hap": 0.25, "momentum": 0.15, "volatility": 0.15, "disparity": 0.15}
            score = round(100 * sum(factors[k] * w[k] for k in w))
            level = "tinggi" if score >= 60 else "sedang" if score >= 35 else "rendah"
            # anomali: return harian dengan z>2.5 dibanding 30 hari sebelumnya (pada data teramati)
            rr = np.log(s).diff()
            z = (rr - rr.rolling(30).mean().shift(1)) / rr.rolling(30).std().shift(1)
            anom = [int(i) for i, d in enumerate(win) if d in z.index and z.loc[d] > 2.5 and rr.loc[d] > 0.03]
            r30 = rain30.get(pid); rmean = rain_mean30.get(pid); rp90 = rain_p90.get(pid)
            prod_series = None
            pcid = prod_by_slug.get(cm["slug"])
            if pcid and pid in results[pcid]["P"].columns:
                ps = results[pcid]["P"][pid].reindex(win)
                prod_series = [None if pd.isna(v) else int(round(v)) for v in ps]
            prov_out[pid] = {
                "prices": [None if pd.isna(v) else int(round(v)) for v in s.reindex(win)],
                "observed": [bool(v) for v in R["observed"][pid].reindex(win).fillna(False)],
                "forecast": fc,
                "producer": prod_series,
                "kpi": {"last": int(round(p0)), "d7": round(d7 * 100, 2), "d14": round(d14 * 100, 2), "d30": round(d30 * 100, 2),
                        "cv30": round(cv30 * 100, 2), "vsHap": None if vs_hap is None else round(vs_hap * 100, 1),
                        "disp": round(disp * 100, 1), "f7": round(f7 * 100, 2),
                        "f14": round((fc[13][0] / p0 - 1) * 100, 2) if fc else None,
                        "coverage": round(R["cov"].get(pid, 0) * 100)},
                "risk": {"score": score, "level": level, "factors": {k: round(v, 3) for k, v in factors.items()}},
                "rain": {"mm30": None if r30 is None or pd.isna(r30) else round(float(r30)),
                         "mean30": None if rmean is None or pd.isna(rmean) else round(float(rmean)),
                         "extreme": bool(r30 is not None and rp90 is not None and not pd.isna(r30) and r30 > rp90)},
                "anomalies": anom,
            }
            risk_table.append({"c": cm["slug"], "p": pid, "score": score, "level": level, "last": int(round(p0)),
                               "d7": round(d7 * 100, 2), "f7": round(f7 * 100, 2), "vsHap": prov_out[pid]["kpi"]["vsHap"],
                               "disp": round(disp * 100, 1)})
        nat_fc = None
        if R["forecast"]:
            ratios = np.array([[x[0] / float(P.loc[end, pid]) for x in fc] for pid, fc in R["forecast"].items()])
            med = np.median(ratios, axis=0)
            n0 = float(nat.loc[end])
            nat_fc = [int(round(n0 * m)) for m in med]
        out = {
            "id": cid, "slug": cm["slug"], "name": cm["name"], "unit": "Rp/kg" if "telur" not in cm["slug"] else "Rp/kg",
            "hap": {"lo": hap_lo, "hi": hap_hi, "text": cm.get("hap")},
            "dates": [d.strftime("%Y-%m-%d") for d in win],
            "national": [None if pd.isna(v) else int(round(v)) for v in nat.reindex(win)],
            "nationalForecast": nat_fc,
            "metrics": R["metrics"],
            "producerName": comm_meta[str(prod_by_slug[cm["slug"]])]["name"] + " (produsen)" if cm["slug"] in prod_by_slug else None,
            "provinces": {str(k): v for k, v in prov_out.items()},
        }
        (OUT / "c" / f"{cm['slug']}.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        levels = [v["risk"]["level"] for v in prov_out.values()]
        nat_last = float(nat.loc[end])
        commodities_out.append({
            "id": cid, "slug": cm["slug"], "name": cm["name"], "hap": out["hap"], "national": int(round(nat_last)),
            "nationalD7": round((nat_last / float(nat.loc[end - pd.Timedelta(days=7)]) - 1) * 100, 2),
            "nationalD30": round((nat_last / float(nat.loc[end - pd.Timedelta(days=30)]) - 1) * 100, 2),
            "nationalF7": round((nat_fc[6] / nat_last - 1) * 100, 2) if nat_fc else None,
            "spark": [None if pd.isna(v) else int(round(v)) for v in nat.reindex(idx[-60:])],
            "mape7": R["metrics"].get(7, {}).get("mape_model"), "mapeNaive7": R["metrics"].get(7, {}).get("mape_naive"),
            "provinceCount": len(prov_out), "high": levels.count("tinggi"), "medium": levels.count("sedang"),
            "hasProducer": cm["slug"] in prod_by_slug,
        })

    order = ["cabai-merah-keriting", "cabai-rawit-merah", "bawang-merah", "bawang-putih", "beras-medium", "beras-premium",
             "telur-ayam-ras", "daging-ayam-ras", "daging-sapi", "gula-konsumsi", "minyakita"]
    commodities_out.sort(key=lambda c: order.index(c["slug"]) if c["slug"] in order else 99)
    summary = {
        "generatedAt": pd.Timestamp.now(tz="Asia/Jakarta").isoformat(timespec="minutes"),
        "dataStart": idx[0].strftime("%Y-%m-%d"), "dataEnd": end.strftime("%Y-%m-%d"), "days": len(idx),
        "source": "Panel Harga Pangan, Badan Pangan Nasional (harga harian rata-rata geometrik per provinsi)",
        "commodities": commodities_out,
        "provinces": sorted(provinces.values(), key=lambda p: p["id"]),
        "risk": risk_table,
        "rows": int(len(df)),
    }
    (OUT / "summary.json").write_text(json.dumps(summary, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("selesai:", len(commodities_out), "komoditas,", len(risk_table), "baris risiko")


if __name__ == "__main__":
    main()
