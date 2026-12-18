"""Agentris standalone sales analytics dashboard for Streamlit."""
from hashlib import sha256

from datetime import date

import altair as alt
import pandas as pd
import streamlit as st

from forecast import day_name_id, load_evaluation_report, load_forecast_model, wib_tomorrow
from sales import DEMO, REQUIRED, filter_sales, read_sales, summarize

st.set_page_config(page_title="Dashboard Streamlit | Agentris Data Science", page_icon="📊", layout="wide")
# Keep long rupiah values and menu names readable in narrow columns.
st.html("""
<style>
[data-testid="stMetric"] { container-type: inline-size }
[data-testid="stMetricValue"] > div {
    font-size: clamp(1rem, 13cqw, 2rem);
    white-space: normal;
    overflow-wrap: anywhere;
}
</style>
""")
BLUE, TEAL = "#155DFC", "#007D61"
MONTHS = "Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember".split()
DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"]


def number(value):
    return f"{value:,}".replace(",", ".")


def rupiah(value):
    return "Rp" + number(value)


@st.cache_data(show_spinner=False)
def demo(data):
    return read_sales(data, DEMO.name)


@st.cache_resource(show_spinner=False)
def forecast_model():
    return load_forecast_model()


@st.cache_data(show_spinner=False)
def forecast_evaluation():
    return load_evaluation_report()


def format_decimal(value, digits=2):
    return f"{value:.{digits}f}".replace(".", ",")


def format_percent(value, digits=1):
    return f"{value * 100:.{digits}f}%".replace(".", ",")


def render_forecast_tab():
    model = forecast_model()
    report = forecast_evaluation()
    tomorrow = wib_tomorrow()

    st.markdown("#### Saran persiapan porsi harian per menu")
    st.caption(
        f"Model aktif: {model.model_label} · Data latih: penjualan simulasi "
        f"hingga {model.last_observed_date} (bukan data transaksi nyata warung)."
    )

    col_date, col_horizon, col_cat = st.columns([2, 2, 3])
    with col_date:
        target_date = st.date_input(
            "Tanggal prediksi (WIB)",
            value=tomorrow,
            min_value=date(2026, 8, 8),
            max_value=date(2027, 12, 31),
            format="DD/MM/YYYY",
            key="forecast_target_date",
        )
    with col_horizon:
        horizon_label = st.radio(
            "Rentang prediksi",
            options=["1 hari", "7 hari"],
            horizontal=True,
            key="forecast_horizon",
        )
    categories = ["Semua"] + sorted({str(item["kategori"]) for item in model.menus})
    with col_cat:
        selected_cat = st.radio(
            "Kategori menu",
            options=categories,
            horizontal=True,
            key="forecast_category",
        )

    if horizon_label == "1 hari":
        preds = pd.DataFrame(model.predict(target_date))
        if selected_cat != "Semua":
            preds = preds[preds["kategori"] == selected_cat].copy()
        total_portions = int(preds["prediksi_porsi"].sum()) if not preds.empty else 0
        top_row = preds.iloc[0] if not preds.empty else None
        metrics = model.metrics or {}

        c1, c2, c3 = st.columns(3)
        c1.metric(
            f"Total saran porsi ({day_name_id(target_date)}, {target_date.strftime('%d/%m/%Y')})",
            f"{number(total_portions)} porsi",
            border=True,
        )
        if top_row is not None:
            c2.metric(
                "Menu prediksi tertinggi",
                f"{top_row['nama_menu']} ({int(top_row['prediksi_porsi'])} porsi)",
                border=True,
            )
        mae_val = metrics.get("test_mae_int")
        delta_pct = metrics.get("mae_improvement_vs_ma7_pct")
        if mae_val is not None:
            delta_text = f"-{format_decimal(delta_pct, 1)}% vs MA-7" if delta_pct is not None else None
            c3.metric(
                "MAE uji holdout (28 hari)",
                f"{format_decimal(mae_val, 4)} porsi",
                delta=delta_text,
                delta_color="normal",
                border=True,
            )

        if preds.empty:
            st.info("Tidak ada menu pada kategori ini.")
        else:
            left_f, right_f = st.columns([3, 2])
            with left_f, st.container(border=True):
                st.markdown("#### Distribusi saran porsi per menu")
                chart_df = preds[preds["prediksi_porsi"] > 0].copy()
                if chart_df.empty:
                    chart_df = preds.head(10).copy()
                bar = alt.Chart(chart_df).mark_bar(color=TEAL, cornerRadiusEnd=4).encode(
                    y=alt.Y(
                        "nama_menu:N",
                        title=None,
                        sort=chart_df["nama_menu"].tolist(),
                        axis=alt.Axis(labelLimit=150),
                    ),
                    x=alt.X("prediksi_porsi:Q", title="Saran porsi", axis=alt.Axis(tickMinStep=1)),
                    tooltip=[
                        alt.Tooltip("menu_id:N", title="Kode"),
                        alt.Tooltip("nama_menu:N", title="Menu"),
                        alt.Tooltip("kategori:N", title="Kategori"),
                        alt.Tooltip("prediksi_porsi:Q", title="Prediksi porsi"),
                    ],
                )
                st.altair_chart(bar.properties(height=max(240, 24 * len(chart_df))), width="stretch")
            with right_f, st.container(border=True):
                st.markdown("#### Rincian porsi per menu")
                table_df = preds.rename(
                    columns={
                        "menu_id": "Kode",
                        "nama_menu": "Menu",
                        "kategori": "Kategori",
                        "prediksi_porsi": "Prediksi porsi",
                    }
                )
                st.dataframe(table_df, hide_index=True, width="stretch")
                csv_bytes = table_df.to_csv(index=False).encode("utf-8")
                st.download_button(
                    "Unduh saran porsi (CSV)",
                    data=csv_bytes,
                    file_name=f"forecast_porsi_{target_date.isoformat()}.csv",
                    mime="text/csv",
                    key="download_forecast_csv",
                )
    else:
        horizon = model.predict_range(target_date, days=7)
        daily_rows = []
        detail_rows = []
        for day_item in horizon:
            items = day_item["predictions"]
            if selected_cat != "Semua":
                items = [row for row in items if row["kategori"] == selected_cat]
            daily_rows.append(
                {
                    "tanggal": day_item["tanggal"],
                    "label": f"{day_item['hari'][:3]} {day_item['tanggal'][8:10]}/{day_item['tanggal'][5:7]}",
                    "total_porsi": sum(int(row["prediksi_porsi"]) for row in items),
                }
            )
            for row in items:
                detail_rows.append(
                    {
                        "Kode": row["menu_id"],
                        "Menu": row["nama_menu"],
                        "Kategori": row["kategori"],
                        "Tanggal": f"{day_item['hari'][:3]} {day_item['tanggal'][8:10]}/{day_item['tanggal'][5:7]}",
                        "Porsi": int(row["prediksi_porsi"]),
                    }
                )
        daily_df = pd.DataFrame(daily_rows)
        st.markdown("#### Perkiraan total porsi 7 hari ke depan")
        trend_7d = alt.Chart(daily_df).mark_bar(color=BLUE, cornerRadiusTopLeft=4, cornerRadiusTopRight=4).encode(
            x=alt.X("label:N", title=None, sort=daily_df["label"].tolist()),
            y=alt.Y("total_porsi:Q", title="Total porsi", axis=alt.Axis(tickMinStep=1)),
            tooltip=[
                alt.Tooltip("tanggal:N", title="Tanggal"),
                alt.Tooltip("total_porsi:Q", title="Total saran porsi"),
            ],
        )
        st.altair_chart(trend_7d.properties(height=220), width="stretch")
        if detail_rows:
            pivot = (
                pd.DataFrame(detail_rows)
                .pivot(index=["Kode", "Menu", "Kategori"], columns="Tanggal", values="Porsi")
                .fillna(0)
                .astype(int)
            )
            ordered_cols = [row["label"] for row in daily_rows if row["label"] in pivot.columns]
            pivot = pivot[ordered_cols]
            pivot["Total 7 hari"] = pivot.sum(axis=1)
            pivot = pivot.sort_values(["Total 7 hari", "Kode"], ascending=[False, True]).reset_index()
            st.dataframe(pivot, hide_index=True, width="stretch")

    if report:
        with st.expander("Evaluasi model, uji ablasi fitur, dan keterbatasan"):
            ds = report["dataset"]
            sel = report["selection"]
            st.write(
                f"Pembagian berbasis waktu (tanpa kebocoran masa depan): "
                f"latih **{ds['train_date_range'][0]} s.d. {ds['train_date_range'][1]}** ({ds['train_rows']} baris) · "
                f"uji holdout **{ds['test_date_range'][0]} s.d. {ds['test_date_range'][1]}** "
                f"({ds['test_days']} hari / {ds['test_rows']} baris)."
            )
            st.info(sel["reason"])

            st.markdown("##### Perbandingan Baseline MA-7 vs Model ML")
            comp_df = pd.DataFrame(report["model_comparison"])[
                ["label", "cv_mae_int", "mae_int", "mae_raw", "rmse_raw", "wape", "within_1_portion", "within_2_portions"]
            ].rename(
                columns={
                    "label": "Model",
                    "cv_mae_int": "CV MAE (5-fold)",
                    "mae_int": "Test MAE (porsi)",
                    "mae_raw": "Test MAE (mentah)",
                    "rmse_raw": "RMSE",
                    "wape": "WAPE",
                    "within_1_portion": "Akurasi ±1 porsi",
                    "within_2_portions": "Akurasi ±2 porsi",
                }
            )
            comp_df["WAPE"] = comp_df["WAPE"].map(format_percent)
            comp_df["Akurasi ±1 porsi"] = comp_df["Akurasi ±1 porsi"].map(format_percent)
            comp_df["Akurasi ±2 porsi"] = comp_df["Akurasi ±2 porsi"].map(format_percent)
            st.dataframe(comp_df, hide_index=True, width="stretch")

            st.markdown(f"##### Pengaruh Feature Engineering (Ablasi pada {report['feature_ablation']['architecture']})")
            abl_df = pd.DataFrame(report["feature_ablation"]["stages"])[
                ["stage", "feature_count", "cv_mae_int", "mae_int", "rmse_raw", "within_2_portions"]
            ].rename(
                columns={
                    "stage": "Tahap Fitur",
                    "feature_count": "Jumlah Fitur",
                    "cv_mae_int": "CV MAE",
                    "mae_int": "Test MAE",
                    "rmse_raw": "RMSE",
                    "within_2_portions": "Akurasi ±2 porsi",
                }
            )
            abl_df["Akurasi ±2 porsi"] = abl_df["Akurasi ±2 porsi"].map(format_percent)
            st.dataframe(abl_df, hide_index=True, width="stretch")

            st.markdown("##### Keterbatasan dan jadwal latih ulang")
            for note in report.get("limitations", []):
                st.write(f"- {note}")


def portions(df, field, title):
    totals = df.groupby(field, as_index=False).subtotal.sum().sort_values("subtotal", ascending=False)
    totals["Porsi"] = totals.subtotal / totals.subtotal.sum()
    totals["Omzet"] = totals.subtotal.map(rupiah)
    st.markdown(f"#### {title}")
    st.dataframe(
        totals.rename(columns={field: "Kategori"})[["Kategori", "Porsi", "Omzet"]],
        column_config={"Porsi": st.column_config.ProgressColumn(
            "Porsi", min_value=0, max_value=1, format="percent"
        )}, hide_index=True, width="stretch",
    )


def charts(df, ranking):
    daily = df.groupby("tanggal", as_index=False).agg(
        omzet=("subtotal", "sum"), nota=("id_transaksi", "nunique")
    )
    daily["nilai"] = daily.omzet.map(rupiah)
    daily["hari"] = daily.tanggal.dt.strftime("%d/%m/%Y")
    daily["ribu"] = daily.omzet / 1_000
    left, right = st.columns([3, 2])
    with left, st.container(border=True):
        st.markdown("#### Omzet harian")
        points = daily.assign(tanggal=daily.tanggal.dt.strftime("%Y-%m-%dT00:00:00"))
        trend = alt.Chart(alt.Data(values=points.to_dict("records"))).mark_bar(color=BLUE, cornerRadiusTopLeft=3, cornerRadiusTopRight=3).encode(
            x=alt.X("tanggal:T", title=None, axis=alt.Axis(format="%d/%m", tickCount=5)),
            y=alt.Y("ribu:Q", title="Ribu rupiah"),
            tooltip=[alt.Tooltip("hari:N", title="Tanggal"), alt.Tooltip("nilai:N", title="Omzet"),
                     alt.Tooltip("nota:Q", title="Nota")],
        )
        st.altair_chart(trend.properties(height=225), width="stretch")
        st.caption(f"Nota terbanyak dalam sehari: {number(daily.nota.max())}. "
                   "Hari tanpa catatan tidak ikut dihitung.")
    with right, st.container(border=True):
        st.markdown("#### Menu terlaris")
        top = ranking.head(5).copy()
        top["nilai"] = top.omzet.map(rupiah)
        bars = alt.Chart(top).mark_bar(color=TEAL, cornerRadiusEnd=4).encode(
            y=alt.Y("jenis_makanan:N", title=None, sort=top.jenis_makanan.tolist(),
                    axis=alt.Axis(labelLimit=105)),
            x=alt.X("unit:Q", title="Unit terjual", axis=alt.Axis(tickMinStep=1)),
            tooltip=[alt.Tooltip("jenis_makanan:N", title="Menu"), alt.Tooltip("unit:Q", title="Unit"),
                     alt.Tooltip("nilai:N", title="Omzet")],
        )
        st.altair_chart(bars.properties(height=225), width="stretch")
        st.caption("Jika jumlah unit sama, omzet yang lebih tinggi didahulukan.")
    forecast_tab, channel, details = st.tabs(["Prediksi porsi (Forecast)", "Asal pesanan", "Rincian penjualan"])
    with forecast_tab:
        render_forecast_tab()
    with channel:
        portions(df, "kanal", "Omzet menurut asal pesanan")
        st.caption("Umum mencakup semua penanda pembeli selain GoFood dan ShopeeFood.")
        if "metode_bayar" in df:
            portions(df, "metode_bayar", "Porsi omzet per metode bayar")
        if "jam" in df:
            grid = df.groupby([df.tanggal.dt.day_of_week.rename("hari"), "jam"]).id_transaksi.nunique()
            grid = grid.rename("nota").reset_index()
            grid["hari"] = grid.hari.map(dict(enumerate(DAYS)))
            st.markdown("#### Jumlah nota menurut hari dan jam")
            heat = alt.Chart(grid).mark_rect().encode(
                x=alt.X("jam:O", title="Jam"), y=alt.Y("hari:N", title=None, sort=DAYS),
                color=alt.Color("nota:Q", title="Nota", scale=alt.Scale(scheme="blues")),
                tooltip=["hari", "jam", "nota"],
            )
            st.altair_chart(heat, width="stretch")
    with details:
        st.dataframe(daily[["hari", "nota", "nilai"]].rename(columns={
            "hari": "Tanggal", "nota": "Nota", "nilai": "Omzet"
        }), hide_index=True)
        st.dataframe(ranking.rename(columns={
            "jenis_makanan": "Menu", "unit": "Unit", "omzet": "Omzet (Rp)"
        }), hide_index=True)


def main():
    # Reserve the final position for optional tools, even when a file is invalid.
    report = st.container()
    with st.expander("Unggah atau ganti data penjualan (CSV / Excel)"):
        st.caption("Gunakan data anonim. Berkas diproses terpisah di dasbor Streamlit ini tanpa menyentuh database aplikasi web Agentris.")
        upload = st.file_uploader("Pilih CSV atau Excel", type=["csv", "xlsx"], max_upload_size=5)
        st.write("Kolom wajib: " + ", ".join(REQUIRED) + ".")
        st.write("Opsional: sumber_data, metode_bayar, jam. Gunakan rupiah bulat dan tanggal YYYY-MM-DD.")
        st.download_button("Unduh contoh penjualan", DEMO.read_bytes(), file_name=DEMO.name)
    with report:
        show_report(upload)


def month_name(value):
    if value == "all":
        return "Semua bulan"
    if value == "custom":
        return "Pilih tanggal"
    if isinstance(value, str):
        value = pd.Period(value, freq="M")
    return f"{MONTHS[value.month - 1]} {value.year}"


def show_report(upload):
    try:
        if upload is None:
            df = demo(DEMO.read_bytes())
            key, source = "demo", "Data simulasi"
        else:
            data = upload.getvalue()
            key = sha256(data).hexdigest()
            df = read_sales(data, upload.name)
            source = "Berkas unggahan"
            if "sumber_data" in df:
                source += " • " + df.sumber_data.iloc[0].capitalize()
    except ValueError as exc:
        st.error(str(exc))
        st.info("Perbaiki berkas atau hapus unggahan untuk kembali ke simulasi.")
        return

    st.badge(f"Streamlit Dashboard · {source}", icon=":material/analytics:")
    st.title("Analisis Penjualan Agentris", anchor=False)
    first, last = df.tanggal.min().date(), df.tanggal.max().date()
    interval = (first, last)
    with st.sidebar:
        st.markdown("### Agentris · Data Science")
        st.caption("Dasbor analisis penjualan berbasis Streamlit untuk Soto Batok & Penyetan Pak Tris.")
        st.divider()
        st.header("Filter penjualan")
        months = sorted(df.tanggal.dt.strftime("%Y-%m").unique(), reverse=True)
        period = st.selectbox("Periode penjualan", ["all", *months, "custom"],
                              format_func=month_name, key=key + "period")
        if period == "custom":
            interval = st.date_input("Rentang tanggal", interval, min_value=first,
                                     max_value=last, format="DD/MM/YYYY", key=key + "date")
        elif period != "all":
            period = pd.Period(period, freq="M")
            interval = (max(first, period.start_time.date()), min(last, period.end_time.date()))
        channels = st.multiselect("Asal pesanan", sorted(df.kanal.unique()),
                                          key=key + "channel", placeholder="Semua sumber")
        menus = st.multiselect("Menu", sorted(df.jenis_makanan.unique()),
                                       key=key + "menu", placeholder="Semua menu")
        payments = []
        if "metode_bayar" in df:
            payments = st.multiselect("Cara bayar", sorted(df.metode_bayar.unique()),
                                               key=key + "pay", placeholder="Semua cara bayar")
        if channels or menus or payments:
            def reset():
                for suffix in ("channel", "menu", "pay"):
                    st.session_state.pop(key + suffix, None)
            st.button("Hapus filter", on_click=reset)

    if len(interval) != 2:
        st.info("Pilih tanggal akhir untuk melengkapi periode.")
        return
    start, end = interval
    period_text = f"{start.day} {month_name(start)} sampai {end.day} {month_name(end)}"
    if upload is None:
        period_text += " · Contoh perhitungan, bukan hasil penjualan warung."
    st.caption(period_text)
    selected = filter_sales(df, start, end, channels, menus, payments)
    if selected.empty:
        st.info("Tidak ada data untuk filter ini")
        return
    revenue, count, average, ranking = summarize(selected)
    if menus:
        st.info("Omzet dan rata-rata hanya mencakup menu terpilih. Setiap nota dihitung sekali.")
    best = ranking.iloc[0]
    cards = st.columns(4)
    for card, label, value in zip(cards, ["Omzet", "Jumlah nota", "Rata-rata per nota", "Menu terlaris"],
                                  [rupiah(revenue), number(count), rupiah(average), best.jenis_makanan]):
        card.metric(label, value, border=True)
    charts(selected, ranking)


main()
