#!/usr/bin/env python3
"""
高中地理白底填图与高考打印素材包生成器 (26套高清纯白底矢量地图 + A4 一键打印手册 + ZIP)
全部地图均基于真实官方矢量边界 (world_110m / china_provinces / guangdong_cities / chongqing_districts)
采用真实地图学投影：Albers等积圆锥(中国)、Lambert方位等积(东西半球)、极地方位等距(南北半球)、等距圆柱(世界与海峡放大)。
"""

import json
import math
import shutil
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape

WORKBENCH_ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = WORKBENCH_ROOT / "data"
OUT_PACK_DIR = WORKBENCH_ROOT / "outputs" / "blank_atlas_pack"
WEB_ASSETS_DIR = WORKBENCH_ROOT / "assets" / "blank_maps"
ZIP_PATH = WORKBENCH_ROOT / "outputs" / "blank_atlas_pack.zip"

DEG2RAD = math.pi / 180.0


# ==============================================================================
# 1. PURE-PYTHON TOPOJSON -> GEOJSON DECODER
# ==============================================================================
def decode_topojson(topo: dict, obj_name: str):
    scale = topo.get("transform", {}).get("scale", [1.0, 1.0])
    trans = topo.get("transform", {}).get("translate", [0.0, 0.0])

    decoded_arcs = []
    for arc in topo["arcs"]:
        x = y = 0.0
        pts = []
        for dx, dy in arc:
            x += dx
            y += dy
            pts.append((x * scale[0] + trans[0], y * scale[1] + trans[1]))
        decoded_arcs.append(pts)

    def stitch_ring(arc_indices):
        ring = []
        for idx in arc_indices:
            if idx < 0:
                pts = list(reversed(decoded_arcs[~idx]))
            else:
                pts = decoded_arcs[idx]
            if ring and pts and ring[-1] == pts[0]:
                ring.extend(pts[1:])
            else:
                ring.extend(pts)
        return ring

    features = []
    for geom in topo["objects"][obj_name]["geometries"]:
        gtype = geom["type"]
        props = geom.get("properties", {})
        if gtype == "Polygon":
            rings = [stitch_ring(r) for r in geom["arcs"]]
            features.append({"properties": props, "polygons": [rings]})
        elif gtype == "MultiPolygon":
            polys = [[stitch_ring(r) for r in poly] for poly in geom["arcs"]]
            features.append({"properties": props, "polygons": polys})
    return features


def load_geojson_features(path: Path):
    data = json.loads(path.read_text(encoding="utf-8"))
    feats = []
    for f in data.get("features", []):
        g = f.get("geometry") or {}
        gt = g.get("type")
        props = f.get("properties", {})
        if gt == "Polygon":
            feats.append({"properties": props, "polygons": [g["coordinates"]]})
        elif gt == "MultiPolygon":
            feats.append({"properties": props, "polygons": g["coordinates"]})
    return feats


# ==============================================================================
# 2. CARTOGRAPHIC PROJECTIONS
# ==============================================================================
def make_equirect_proj(lon_min, lon_max, lat_min, lat_max, box, wrap_center=None):
    x0, y0, w, h = box
    # Aspect-ratio preserving fit inside box (using mid-latitude cos correction)
    mid_lat = (lat_min + lat_max) / 2.0
    cos_lat = max(0.35, math.cos(mid_lat * DEG2RAD))
    dlon = lon_max - lon_min
    dlat = lat_max - lat_min
    geo_aspect = (dlon * cos_lat) / max(1e-6, dlat)
    box_aspect = w / h

    if geo_aspect > box_aspect:
        draw_w = w
        draw_h = w / geo_aspect
    else:
        draw_h = h
        draw_w = h * geo_aspect

    ox = x0 + (w - draw_w) / 2.0
    oy = y0 + (h - draw_h) / 2.0

    def proj(lon, lat):
        if wrap_center is not None:
            # Shift longitudes into [wrap_center - 180, wrap_center + 180]
            lon = ((lon - wrap_center + 180.0) % 360.0) - 180.0 + wrap_center
        u = (lon - lon_min) / dlon
        v = (lat_max - lat) / dlat
        return ox + u * draw_w, oy + v * draw_h

    return proj, (ox, oy, draw_w, draw_h)


def make_albers_china_proj(lon_bounds, lat_bounds, box):
    """Official China Albers Equal-Area Conic Projection (lon0=105°E, phi1=25°N, phi2=47°N)"""
    phi1 = 25.0 * DEG2RAD
    phi2 = 47.0 * DEG2RAD
    lon0 = 105.0 * DEG2RAD
    n = 0.5 * (math.sin(phi1) + math.sin(phi2))
    C = math.cos(phi1) ** 2 + 2 * n * math.sin(phi1)

    def raw(lon, lat):
        phi = lat * DEG2RAD
        theta = n * (lon * DEG2RAD - lon0)
        rho = math.sqrt(max(1e-9, C - 2 * n * math.sin(phi))) / n
        return rho * math.sin(theta), -rho * math.cos(theta)

    # Sample bounding corners & edges to compute exact fit transform
    xs, ys = [], []
    lon_min, lon_max = lon_bounds
    lat_min, lat_max = lat_bounds
    for i in range(11):
        for j in range(11):
            lo = lon_min + (lon_max - lon_min) * i / 10.0
            la = lat_min + (lat_max - lat_min) * j / 10.0
            rx, ry = raw(lo, la)
            xs.append(rx)
            ys.append(ry)
    rx0, rx1 = min(xs), max(xs)
    ry0, ry1 = min(ys), max(ys)

    x0, y0, w, h = box
    scale = min(w / (rx1 - rx0), h / (ry1 - ry0))
    draw_w = (rx1 - rx0) * scale
    draw_h = (ry1 - ry0) * scale
    ox = x0 + (w - draw_w) / 2.0
    oy = y0 + (h - draw_h) / 2.0

    def proj(lon, lat):
        rx, ry = raw(lon, lat)
        return ox + (rx - rx0) * scale, oy + (ry1 - ry) * scale

    return proj, (ox, oy, draw_w, draw_h)


def make_hemisphere_proj(center_lon, center_lat, cx, cy, radius, polar=False):
    """Lambert Azimuthal Equal-Area (East/West Hemisphere) or Polar Azimuthal Equidistant (N/S Pole)"""
    lam0 = center_lon * DEG2RAD
    phi0 = center_lat * DEG2RAD

    def proj(lon, lat):
        lam = lon * DEG2RAD
        phi = lat * DEG2RAD
        # Angular distance cos(c) from hemisphere center
        cos_c = math.sin(phi0) * math.sin(phi) + math.cos(phi0) * math.cos(phi) * math.cos(lam - lam0)
        if cos_c < -0.02:
            return None  # Backside of hemisphere
        if polar:
            # Azimuthal equidistant from pole (90°N or 90°S) to equator (0°)
            dist = (90.0 - lat) / 90.0 if center_lat > 0 else (90.0 + lat) / 90.0
            if dist > 1.015:
                return None
            r = dist * radius
            if center_lat > 0:
                # 0° longitude at bottom (6 o'clock), 90°E at right (3 o'clock)
                x = cx + r * math.sin(lam)
                y = cy + r * math.cos(lam)
            else:
                # South Pole view: 0° at top, 90°E at right
                x = cx + r * math.sin(lam)
                y = cy - r * math.cos(lam)
            return x, y
        else:
            k = math.sqrt(2.0 / max(1e-6, 1.0 + cos_c))
            x_n = k * math.cos(phi) * math.sin(lam - lam0) / math.sqrt(2.0)
            y_n = k * (math.cos(phi0) * math.sin(phi) - math.sin(phi0) * math.cos(phi) * math.cos(lam - lam0)) / math.sqrt(2.0)
            return cx + x_n * radius, cy - y_n * radius

    return proj


# ==============================================================================
# 3. SVG PATH RENDERING HELPERS (Antimeridian-safe & Print-Crisp)
# ==============================================================================
def ring_to_svg_d(ring, proj, max_jump=140.0, stride=1):
    parts = []
    prev = None
    n = len(ring)
    for i in range(0, n, stride):
        lon, lat = ring[i]
        pt = proj(lon, lat)
        if pt is None:
            prev = None
            continue
        x, y = pt
        if prev is None or math.hypot(x - prev[0], y - prev[1]) > max_jump:
            parts.append(f"M{x:.1f},{y:.1f}")
        else:
            parts.append(f"L{x:.1f},{y:.1f}")
        prev = (x, y)
    # Close cleanly if endpoints match and no jump
    if n > 2:
        p0 = proj(ring[0][0], ring[0][1])
        p_last = proj(ring[-1][0], ring[-1][1])
        if p0 and p_last and prev and math.hypot(p0[0] - prev[0], p0[1] - prev[1]) < max_jump:
            parts.append(f"L{p0[0]:.1f},{p0[1]:.1f}")
    return " ".join(parts)


def polyline_to_svg_d(coords, proj, max_jump=260.0):
    parts = []
    prev = None
    for lon, lat in coords:
        pt = proj(lon, lat)
        if pt is None:
            prev = None
            continue
        x, y = pt
        if prev is None or math.hypot(x - prev[0], y - prev[1]) > max_jump:
            parts.append(f"M{x:.1f},{y:.1f}")
        else:
            parts.append(f"L{x:.1f},{y:.1f}")
        prev = (x, y)
    return " ".join(parts)


def svg_shell(title, subtitle, tasks, body_svg, sheet_no):
    """A4 Landscape crisp pure-white print SVG frame (1200 x 850)"""
    task_lines = []
    for idx, t in enumerate(tasks[:4]):
        tx = 38 + (idx % 2) * 565
        ty = 796 + (idx // 2) * 24
        task_lines.append(
            f'<text x="{tx}" y="{ty}" font-size="13" fill="#1e293b">□ {escape(t)}</text>'
        )

    return f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 850" width="1200" height="850" font-family="Microsoft YaHei, PingFang SC, Noto Sans SC, sans-serif">
  <rect width="1200" height="850" fill="#ffffff"/>
  <!-- Outer Print Frame -->
  <rect x="20" y="18" width="1160" height="814" fill="#ffffff" stroke="#0f172a" stroke-width="1.6" rx="4"/>

  <!-- Top Exam Header -->
  <g class="print-header">
    <line x1="20" y1="74" x2="1180" y2="74" stroke="#0f172a" stroke-width="1.2"/>
    <rect x="34" y="30" width="44" height="30" rx="5" fill="#0f172a"/>
    <text x="56" y="50" text-anchor="middle" font-size="14" font-weight="700" fill="#ffffff">{escape(sheet_no)}</text>
    <text x="90" y="47" font-size="19" font-weight="700" fill="#0f172a">{escape(title)}</text>
    <text x="90" y="65" font-size="11.5" fill="#475569">{escape(subtitle)}</text>
    <text x="800" y="50" font-size="12.5" fill="#334155">班级：___________   姓名：___________   日期：______</text>
  </g>

  <!-- Main Map / Diagram Viewport -->
  {body_svg}

  <!-- Bottom Student Fill-in Checklist -->
  <g class="print-footer">
    <line x1="20" y1="772" x2="1180" y2="772" stroke="#0f172a" stroke-width="1.2"/>
    <text x="38" y="790" font-size="11" font-weight="700" fill="#64748b" opacity="0">填图任务</text>
    {''.join(task_lines)}
    <text x="1164" y="822" text-anchor="end" font-size="10.5" fill="#64748b">GeoLab 高中地理白底打印素材包 · 纯白省墨矢量线稿</text>
  </g>
</svg>'''


# ==============================================================================
# 4. REFERENCE RIVERS & KEY LINES FOR OPTIONAL HELPER TRACES
# ==============================================================================
CHINA_RIVERS = [
    # Yangtze & 7 major tributaries
    [(91.1, 33.4), (97.5, 31.0), (100.1, 27.2), (104.6, 28.8), (106.55, 29.56), (109.9, 31.0), (111.3, 30.7), (114.3, 30.6), (116.0, 29.7), (118.8, 32.0), (121.6, 31.5)],
    [(97.5, 33.5), (100.8, 31.0), (101.8, 26.6)],  # Yalong
    [(103.6, 32.9), (103.6, 31.0), (104.6, 28.8)],  # Minjiang
    [(106.0, 33.8), (106.0, 31.6), (106.55, 29.56)],  # Jialing
    [(107.0, 33.1), (111.5, 32.7), (114.3, 30.59)],  # Hanjiang
    [(111.2, 25.5), (112.94, 28.23), (113.0, 29.3)],  # Xiangjiang
    [(114.9, 25.8), (115.86, 28.68), (116.2, 29.5)],  # Ganjiang
    # Yellow River + Wei + Fen
    [(96.0, 35.0), (103.8, 36.0), (106.3, 38.5), (107.5, 40.7), (111.2, 40.2), (110.3, 34.6), (113.6, 34.9), (117.0, 36.7), (118.9, 37.75)],
    [(104.5, 34.6), (108.9, 34.35), (110.3, 34.6)],  # Weihe
    [(112.0, 38.8), (112.55, 37.87), (110.6, 35.6)],  # Fenhe
    # Pearl, Huaihe, Songhua, Heilongjiang, Yarlung Zangbo, Tarim
    [(104.0, 24.5), (109.2, 23.8), (111.3, 23.4), (112.9, 23.1), (113.6, 22.6)],
    [(113.4, 32.4), (116.5, 32.6), (118.8, 33.2), (120.2, 34.0)],
    [(127.8, 42.2), (126.64, 45.75), (132.5, 47.7)],
    [(121.5, 53.3), (126.8, 51.0), (134.8, 48.5)],
    [(84.0, 29.5), (91.0, 29.3), (95.0, 29.6), (95.2, 27.8)],
    [(79.0, 40.5), (82.8, 41.1), (86.2, 41.2), (88.2, 40.2)],
]

WORLD_RIVERS = [
    [(33.0, -1.5), (31.6, 4.8), (32.5, 15.6), (32.9, 24.1), (31.2, 31.2)],  # Nile
    [(-76.0, -10.0), (-70.0, -4.0), (-60.0, -3.1), (-50.0, 0.0)],  # Amazon
    [(-95.0, 47.0), (-90.2, 38.6), (-90.0, 35.0), (-89.2, 29.2)],  # Mississippi
    [(26.0, -9.0), (22.0, 2.0), (15.3, -4.3), (12.4, -6.0)],  # Congo
    [(9.5, 46.8), (8.4, 49.5), (6.7, 51.4), (4.1, 52.0)],  # Rhine
    [(8.5, 48.0), (16.4, 48.2), (20.5, 44.8), (29.6, 45.2)],  # Danube
    [(32.5, 57.2), (44.0, 56.3), (44.5, 48.7), (48.0, 46.0)],  # Volga
    [(79.0, 30.5), (80.5, 26.5), (86.0, 25.3), (89.5, 22.2)],  # Ganges
    [(100.8, 21.8), (102.6, 18.0), (105.0, 11.5), (106.5, 9.8)],  # Mekong
    [(39.0, 38.0), (42.5, 34.5), (44.4, 33.3), (48.4, 30.0)],  # Euphrates/Tigris
    [(72.0, 37.5), (62.5, 40.5), (59.5, 44.5)],  # Amu Darya
    [(149.0, -29.0), (142.0, -34.0), (139.0, -35.5)],  # Murray-Darling
]

CHINA_ANSWER_LABELS = [
    (116.4, 39.9, "北京(京)"), (117.2, 39.1, "津"), (121.5, 31.2, "上海"), (106.5, 29.6, "重庆"),
    (114.5, 38.0, "河北"), (112.5, 37.9, "山西"), (123.4, 41.8, "辽宁"), (125.3, 43.9, "吉林"),
    (126.6, 45.8, "黑龙江"), (118.8, 32.1, "江苏"), (120.2, 30.3, "浙江"), (117.2, 31.8, "安徽"),
    (119.3, 26.1, "福建"), (115.9, 28.7, "江西"), (117.1, 36.7, "山东"), (113.6, 34.8, "河南"),
    (114.3, 30.6, "湖北"), (112.9, 28.2, "湖南"), (113.3, 23.1, "广东"), (110.2, 20.0, "海南"),
    (104.1, 30.7, "四川"), (106.6, 26.7, "贵州"), (102.7, 25.0, "云南"), (108.9, 34.3, "陕西"),
    (103.8, 36.1, "甘肃"), (101.8, 36.6, "青海"), (121.6, 25.0, "台湾"), (111.8, 40.8, "内蒙古"),
    (108.4, 22.8, "广西"), (91.1, 29.7, "西藏"), (106.2, 38.5, "宁夏"), (87.6, 43.8, "新疆"),
    (114.2, 22.3, "港"), (113.5, 22.1, "澳"),
]

CHINA_PHYS_ANSWER_LABELS = [
    (83.0, 43.5, "天山"), (82.0, 36.2, "昆仑山"), (87.0, 28.0, "喜马拉雅"), (98.5, 38.6, "祁连山"),
    (99.8, 28.5, "横断山"), (108.0, 34.0, "秦岭"), (121.5, 48.0, "大兴安岭"), (114.0, 37.8, "太行山"),
    (109.9, 31.1, "巫山"), (110.3, 27.3, "雪峰山"), (117.7, 27.2, "武夷山"), (113.0, 25.2, "南岭"),
    (83.5, 39.8, "塔里木盆地"), (86.5, 45.2, "准噶尔盆地"), (94.0, 37.3, "柴达木"), (105.0, 30.5, "四川盆地"),
    (89.0, 32.5, "青藏高原"), (109.5, 36.5, "黄土高原"), (103.5, 25.8, "云贵高原"), (114.5, 43.0, "内蒙古高原"),
    (125.0, 45.5, "东北平原"), (116.0, 36.2, "华北平原"), (116.5, 30.8, "长江中下游"),
    (111.5, 30.6, "长江"), (110.3, 37.0, "黄河"), (109.2, 23.8, "珠江"), (91.0, 29.3, "雅鲁藏布江"),
]

WORLD_ANSWER_LABELS = [
    (104, 35, "中国"), (138, 36, "日本"), (79, 22, "印度"), (114, -2, "印尼"), (67, 48, "哈萨克斯坦"),
    (45, 24, "沙特"), (30, 27, "埃及"), (24, -30, "南非"), (95, 62, "俄罗斯"), (-2, 54, "英国"),
    (2, 47, "法国"), (10.5, 51, "德国"), (12.5, 42, "意大利"), (-98, 39, "美国"), (-106, 56, "加拿大"),
    (-53, -10, "巴西"), (-64, -36, "阿根廷"), (-75, -10, "秘鲁"), (134, -26, "澳大利亚"),
    (102.9, 1.4, "马六甲海峡"), (56.3, 26.5, "霍尔木兹海峡"), (32.3, 30.5, "苏伊士运河"),
    (-5.6, 35.9, "直布罗陀海峡"), (43.3, 12.6, "曼德海峡"), (29.0, 41.1, "土耳其海峡"),
    (-79.7, 9.1, "巴拿马运河"), (18.4, -34.3, "好望角"), (-70.9, -53.5, "麦哲伦海峡"),
    (-169.0, 65.8, "白令海峡"), (-1.5, 50.2, "英吉利海峡"), (41.0, -18.5, "莫桑比克海峡"),
    (-64.0, -58.5, "德雷克海峡"), (-42.0, 72.0, "格陵兰岛"), (46.8, -19.0, "马达加斯加"),
    (11.9, 78.9, "黄河站"), (-58.9, -62.2, "长城站"), (76.4, -69.4, "中山站"),
    (77.1, -80.4, "昆仑站"), (163.7, -74.9, "秦岭站"),
]

CHINA_STEPS = [
    [(77.0, 36.0), (82.0, 36.8), (88.0, 38.2), (95.0, 39.2), (100.5, 38.0), (103.0, 35.2), (102.5, 31.5), (100.5, 27.5), (99.0, 24.5)],
    [(123.5, 52.5), (120.5, 47.0), (117.5, 42.0), (114.5, 39.5), (113.5, 36.0), (112.5, 34.5), (109.9, 31.1), (110.5, 28.0), (110.2, 26.0)],
]


# ==============================================================================
# 5. MAP RENDERING BUILDERS
# ==============================================================================
def render_rect_map(features, proj, fit_box, lon_ticks, lat_ticks, special_lats=None,
                    clip_id="clipMap", border_w=0.95, extra_lines=None, labels=None,
                    wrap_center=None, stride=1, show_rivers_proj=None):
    ox, oy, dw, dh = fit_box
    out = [
        f'<defs><clipPath id="{clip_id}"><rect x="{ox:.1f}" y="{oy:.1f}" width="{dw:.1f}" height="{dh:.1f}"/></clipPath></defs>',
        f'<rect x="{ox:.1f}" y="{oy:.1f}" width="{dw:.1f}" height="{dh:.1f}" fill="#ffffff" stroke="#0f172a" stroke-width="1.3"/>',
    ]

    # Graticule inside clip
    grat = [f'<g class="layer-graticule" clip-path="url(#{clip_id})">']
    for lo in lon_ticks:
        pts = [(lo, lat_ticks[0] - 10 + (lat_ticks[-1] - lat_ticks[0] + 20) * k / 24.0) for k in range(25)]
        d = polyline_to_svg_d(pts, proj, max_jump=400)
        is_zero = (lo % 360 == 0)
        grat.append(f'<path d="{d}" fill="none" stroke="{"#334155" if is_zero else "#94a3b8"}" stroke-width="{"1.0" if is_zero else "0.6"}" stroke-dasharray="{"5 3" if is_zero else "3 3"}"/>')
    for la in lat_ticks:
        pts = [(lon_ticks[0] - 10 + (lon_ticks[-1] - lon_ticks[0] + 20) * k / 32.0, la) for k in range(33)]
        d = polyline_to_svg_d(pts, proj, max_jump=400)
        is_eq = (abs(la) < 1e-6)
        grat.append(f'<path d="{d}" fill="none" stroke="{"#0f172a" if is_eq else "#94a3b8"}" stroke-width="{"1.1" if is_eq else "0.6"}" stroke-dasharray="{"" if is_eq else "3 3"}"/>')
    if special_lats:
        for la, lbl in special_lats:
            pts = [(lon_ticks[0] - 10 + (lon_ticks[-1] - lon_ticks[0] + 20) * k / 32.0, la) for k in range(33)]
            d = polyline_to_svg_d(pts, proj, max_jump=400)
            grat.append(f'<path d="{d}" fill="none" stroke="#334155" stroke-width="0.95" stroke-dasharray="7 4"/>')
    grat.append("</g>")
    out.extend(grat)

    # Pure-white landmasses with crisp jet-black borders!
    land = [f'<g class="layer-borders" clip-path="url(#{clip_id})">']
    for f in features:
        for poly in f["polygons"]:
            d_all = []
            for ring in poly:
                d = ring_to_svg_d(ring, proj, max_jump=min(dw, dh) * 0.45, stride=stride)
                if d:
                    d_all.append(d)
            if d_all:
                land.append(f'<path d="{" ".join(d_all)}" fill="#ffffff" stroke="#0f172a" stroke-width="{border_w}" stroke-linejoin="round"/>')
    land.append("</g>")
    out.extend(land)

    # Optional faint river / step helper lines
    if show_rivers_proj:
        rv = [f'<g class="layer-rivers" clip-path="url(#{clip_id})">']
        for line in show_rivers_proj:
            d = polyline_to_svg_d(line, proj, max_jump=300)
            rv.append(f'<path d="{d}" fill="none" stroke="#64748b" stroke-width="1.25" stroke-dasharray="4 2"/>')
        rv.append("</g>")
        out.extend(rv)

    if extra_lines:
        ex = [f'<g class="layer-extra" clip-path="url(#{clip_id})">']
        for coords, style in extra_lines:
            d = polyline_to_svg_d(coords, proj, max_jump=350)
            ex.append(f'<path d="{d}" fill="none" {style}/>')
        ex.append("</g>")
        out.extend(ex)

    # Border degree tick labels (outside frame)
    lbls = ['<g class="layer-ticks" font-size="10.5" fill="#334155">']
    for lo in lon_ticks:
        pt_top = proj(lo, lat_ticks[-1])
        if pt_top and ox + 8 <= pt_top[0] <= ox + dw - 8:
            norm_lo = ((lo + 180) % 360) - 180
            txt = "0°" if abs(norm_lo) < 0.01 else ("180°" if abs(abs(norm_lo) - 180) < 0.01 else f"{int(abs(norm_lo))}°{'E' if norm_lo > 0 else 'W'}")
            lbls.append(f'<text x="{pt_top[0]:.1f}" y="{oy - 5:.1f}" text-anchor="middle">{txt}</text>')
    for la in lat_ticks:
        pt_l = proj(lon_ticks[0], la)
        if pt_l and oy + 8 <= pt_l[1] <= oy + dh - 8:
            txt = "0°" if abs(la) < 0.01 else f"{int(abs(la))}°{'N' if la > 0 else 'S'}"
            lbls.append(f'<text x="{ox - 6:.1f}" y="{pt_l[1] + 3.5:.1f}" text-anchor="end">{txt}</text>')
    if special_lats:
        for la, name in special_lats:
            pt_r = proj(lon_ticks[-1], la)
            if pt_r and oy + 8 <= pt_r[1] <= oy + dh - 8:
                lbls.append(f'<text x="{ox + dw + 6:.1f}" y="{pt_r[1] + 3.5:.1f}" font-size="10" font-weight="700" fill="#0f172a">{escape(name)}</text>')
    lbls.append("</g>")
    out.extend(lbls)

    if labels:
        out.append(f'<g class="layer-answer-labels" clip-path="url(#{clip_id})" style="display:none" font-size="10.5" font-weight="700" fill="#be123c">')
        for lo, la, txt in labels:
            pt = proj(lo, la)
            if pt and ox + 4 <= pt[0] <= ox + dw - 4 and oy + 4 <= pt[1] <= oy + dh - 4:
                out.append(f'<circle cx="{pt[0]:.1f}" cy="{pt[1]:.1f}" r="2.2" fill="#be123c"/>')
                out.append(f'<text x="{pt[0] + 4:.1f}" y="{pt[1] + 3.5:.1f}" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">{escape(txt)}</text>')
        out.append("</g>")

    return "\n".join(out)


def render_hemisphere_map(world_feats, center_lon, center_lat, cx, cy, R, polar=False,
                          clip_id="hemiClip", heading="", rot_note="", labels=None):
    proj = make_hemisphere_proj(center_lon, center_lat, cx, cy, R, polar=polar)
    out = [
        f'<defs><clipPath id="{clip_id}"><circle cx="{cx}" cy="{cy}" r="{R}"/></clipPath></defs>',
        f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>',
    ]

    # Graticule
    grat = [f'<g class="layer-graticule" clip-path="url(#{clip_id})">']
    if polar:
        # Concentric parallels: 0°, 23.43°, 30°, 60°, 66.56°
        for la, dash, sw in [(30, "3 3", 0.7), (60, "3 3", 0.7), (23.43, "7 4", 0.95), (66.56, "7 4", 0.95)]:
            lat_v = la if center_lat > 0 else -la
            rr = ((90.0 - abs(lat_v)) / 90.0) * R
            grat.append(f'<circle cx="{cx}" cy="{cy}" r="{rr:.1f}" fill="none" stroke="{"#334155" if dash == "7 4" else "#94a3b8"}" stroke-width="{sw}" stroke-dasharray="{dash}"/>')
        # Radiating meridians every 30°
        for deg in range(0, 360, 30):
            rad = deg * DEG2RAD
            x2 = cx + R * math.sin(rad)
            y2 = cy + (R * math.cos(rad) if center_lat > 0 else -R * math.cos(rad))
            is_prime = deg in (0, 180)
            grat.append(f'<line x1="{cx}" y1="{cy}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{"#0f172a" if is_prime else "#94a3b8"}" stroke-width="{"1.0" if is_prime else "0.65"}" stroke-dasharray="{"5 3" if is_prime else "3 3"}"/>')
    else:
        for lo in range(-180, 181, 20):
            pts = [(lo, la) for la in range(-84, 85, 4)]
            d = polyline_to_svg_d(pts, proj, max_jump=120)
            if d:
                grat.append(f'<path d="{d}" fill="none" stroke="#94a3b8" stroke-width="0.6" stroke-dasharray="3 3"/>')
        for la in (-66.56, -60, -30, -23.43, 0, 23.43, 30, 60, 66.56):
            pts = [(lo, la) for lo in range(-180, 181, 4)]
            d = polyline_to_svg_d(pts, proj, max_jump=120)
            if d:
                is_eq = abs(la) < 0.01
                is_sp = abs(abs(la) - 23.43) < 0.1 or abs(abs(la) - 66.56) < 0.1
                grat.append(f'<path d="{d}" fill="none" stroke="{"#0f172a" if is_eq else ("#334155" if is_sp else "#94a3b8")}" stroke-width="{"1.1" if is_eq else ("0.9" if is_sp else "0.6")}" stroke-dasharray="{"" if is_eq else ("6 4" if is_sp else "3 3")}"/>')
    grat.append("</g>")
    out.extend(grat)

    # Landmasses
    land = [f'<g class="layer-borders" clip-path="url(#{clip_id})">']
    for f in world_feats:
        for poly in f["polygons"]:
            d_all = []
            for ring in poly:
                d = ring_to_svg_d(ring, proj, max_jump=R * 0.45)
                if d:
                    d_all.append(d)
            if d_all:
                land.append(f'<path d="{" ".join(d_all)}" fill="#ffffff" stroke="#0f172a" stroke-width="0.95" stroke-linejoin="round"/>')
    land.append("</g>")
    out.extend(land)

    # Rim degree markers for polar maps
    if polar:
        rim = ['<g class="layer-ticks" font-size="11" font-weight="700" fill="#1e293b">']
        for deg in range(0, 360, 30):
            rad = deg * DEG2RAD
            rx = cx + (R + 22) * math.sin(rad)
            ry = cy + ((R + 18) * math.cos(rad) if center_lat > 0 else -(R + 18) * math.cos(rad))
            txt = "0°" if deg == 0 else ("180°" if deg == 180 else (f"{deg}°E" if deg < 180 else f"{360 - deg}°W"))
            rim.append(f'<text x="{rx:.1f}" y="{ry + 4:.1f}" text-anchor="middle">{txt}</text>')
        rim.append(f'<circle cx="{cx}" cy="{cy}" r="3.5" fill="#0f172a"/>')
        rim.append(f'<text x="{cx + 8}" y="{cy - 8}" font-size="12" fill="#0f172a">{"N (90°N)" if center_lat > 0 else "S (90°S)"}</text>')
        rim.append("</g>")
        out.extend(rim)

    if labels:
        out.append(f'<g class="layer-answer-labels" clip-path="url(#{clip_id})" style="display:none" font-size="10.5" font-weight="700" fill="#be123c">')
        for lo, la, txt in labels:
            pt = proj(lo, la)
            if pt and math.hypot(pt[0] - cx, pt[1] - cy) <= R - 8:
                out.append(f'<circle cx="{pt[0]:.1f}" cy="{pt[1]:.1f}" r="2.2" fill="#be123c"/>')
                out.append(f'<text x="{pt[0] + 4:.1f}" y="{pt[1] + 3.5:.1f}" paint-order="stroke" stroke="#ffffff" stroke-width="2.5">{escape(txt)}</text>')
        out.append("</g>")

    if heading:
        out.append(f'<text x="{cx}" y="{cy - R - 28}" text-anchor="middle" font-size="14" font-weight="700" fill="#0f172a">{escape(heading)}</text>')
    if rot_note:
        out.append(f'<text x="{cx}" y="{cy + R + 34}" text-anchor="middle" font-size="12" fill="#334155">{escape(rot_note)}</text>')

    return "\n".join(out)


# ==============================================================================
# 6. EXAM PRINCIPLE BLANK WORKSHEET TEMPLATES (Category 5 — 4 Sheets)
# ==============================================================================
def build_template_earth_motion():
    return '''
  <!-- 1. Side-view Sunlight Diagram -->
  <g transform="translate(55, 105)">
    <text x="155" y="16" text-anchor="middle" font-size="14" font-weight="700" fill="#0f172a">① 地球侧视光照与晨昏线绘制区</text>
    <circle cx="155" cy="175" r="115" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>
    <line x1="155" y1="32" x2="155" y2="318" stroke="#0f172a" stroke-width="1.2" stroke-dasharray="6 4"/>
    <line x1="25" y1="175" x2="285" y2="175" stroke="#0f172a" stroke-width="1.2"/>
    <line x1="48" y1="128" x2="262" y2="128" stroke="#64748b" stroke-width="0.9" stroke-dasharray="5 3"/>
    <line x1="48" y1="222" x2="262" y2="222" stroke="#64748b" stroke-width="0.9" stroke-dasharray="5 3"/>
    <line x1="108" y1="70" x2="202" y2="70" stroke="#64748b" stroke-width="0.9" stroke-dasharray="5 3"/>
    <line x1="108" y1="280" x2="202" y2="280" stroke="#64748b" stroke-width="0.9" stroke-dasharray="5 3"/>
    <text x="163" y="44" font-size="12" font-weight="700">N</text>
    <text x="163" y="314" font-size="12" font-weight="700">S</text>
    <text x="290" y="179" font-size="11">0°</text>
    <text x="267" y="132" font-size="10">23°26′N</text>
    <text x="267" y="226" font-size="10">23°26′S</text>
    <text x="315" y="128" font-size="11" fill="#334155">← 太阳平行光线</text>
    <line x1="315" y1="145" x2="385" y2="145" stroke="#0f172a" stroke-width="1.1"/>
    <line x1="315" y1="175" x2="385" y2="175" stroke="#0f172a" stroke-width="1.4"/>
    <line x1="315" y1="205" x2="385" y2="205" stroke="#0f172a" stroke-width="1.1"/>
  </g>

  <!-- 2. Polar Top-Down View -->
  <g transform="translate(495, 105)">
    <text x="145" y="16" text-anchor="middle" font-size="14" font-weight="700" fill="#0f172a">② 极点俯视昼夜半球与地方时圆盘</text>
    <circle cx="145" cy="175" r="115" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>
    <circle cx="145" cy="175" r="76" fill="none" stroke="#64748b" stroke-width="0.8" stroke-dasharray="4 3"/>
    <circle cx="145" cy="175" r="38" fill="none" stroke="#334155" stroke-width="1.0" stroke-dasharray="6 4"/>
    <line x1="30" y1="175" x2="260" y2="175" stroke="#64748b" stroke-width="0.8"/>
    <line x1="145" y1="60" x2="145" y2="290" stroke="#64748b" stroke-width="0.8"/>
    <line x1="63" y1="93" x2="227" y2="257" stroke="#94a3b8" stroke-width="0.7" stroke-dasharray="3 3"/>
    <line x1="227" y1="93" x2="63" y2="257" stroke="#94a3b8" stroke-width="0.7" stroke-dasharray="3 3"/>
    <circle cx="145" cy="175" r="3" fill="#0f172a"/>
    <text x="145" y="310" text-anchor="middle" font-size="11" fill="#475569">标注：N/S极点、自转方向、0°/180°经线、晨线/昏线、6时/12时/18时/0时</text>
  </g>

  <!-- 3. Earth Orbit Four Solstices/Equinoxes -->
  <g transform="translate(830, 105)">
    <text x="160" y="16" text-anchor="middle" font-size="14" font-weight="700" fill="#0f172a">③ 二分二至公转轨道默写区</text>
    <ellipse cx="160" cy="175" rx="135" ry="92" fill="none" stroke="#0f172a" stroke-width="1.4" stroke-dasharray="6 4"/>
    <circle cx="142" cy="175" r="20" fill="#ffffff" stroke="#0f172a" stroke-width="1.6"/>
    <text x="142" y="179" text-anchor="middle" font-size="12" font-weight="700">太阳</text>
    <circle cx="25" cy="175" r="18" fill="#ffffff" stroke="#0f172a" stroke-width="1.4"/>
    <circle cx="295" cy="175" r="18" fill="#ffffff" stroke="#0f172a" stroke-width="1.4"/>
    <circle cx="160" cy="83" r="18" fill="#ffffff" stroke="#0f172a" stroke-width="1.4"/>
    <circle cx="160" cy="267" r="18" fill="#ffffff" stroke="#0f172a" stroke-width="1.4"/>
    <text x="160" y="310" text-anchor="middle" font-size="11" fill="#475569">画地轴倾角、公转方向、近日点(1月初)/远日点(7月初)</text>
  </g>

  <!-- 4. 24 Timezones Number Line -->
  <g transform="translate(55, 470)">
    <text x="545" y="20" text-anchor="middle" font-size="14" font-weight="700" fill="#0f172a">④ 全球 24 时区与区时/日期变更线计算数轴（每格 15° = 1 小时）</text>
    <line x1="30" y1="95" x2="1060" y2="95" stroke="#0f172a" stroke-width="1.8"/>
    ''' + "".join(
        f'<line x1="{30 + i * (1030/24):.1f}" y1="84" x2="{30 + i * (1030/24):.1f}" y2="106" stroke="#0f172a" stroke-width="{"1.8" if i in (0, 12, 20, 24) else "1.0"}"/>'
        f'<text x="{30 + i * (1030/24):.1f}" y="124" text-anchor="middle" font-size="10.5">{"中" if i == 12 else (f"西{12-i}" if i < 12 else f"东{i-12}")}</text>'
        f'<text x="{30 + i * (1030/24):.1f}" y="74" text-anchor="middle" font-size="9.5" fill="#475569">{(i-12)*15}°</text>'
        for i in range(25)
    ) + '''
    <rect x="30" y="150" width="1030" height="110" rx="6" fill="#ffffff" stroke="#64748b" stroke-width="1" stroke-dasharray="4 3"/>
    <text x="48" y="176" font-size="12.5" font-weight="700" fill="#0f172a">核心计算草稿与公式默写区：</text>
    <text x="48" y="204" font-size="12" fill="#475569">1. 正午太阳高度公式：H = ____________________________________　　2. 昼长与日出/日落换算：____________________________________</text>
    <text x="48" y="234" font-size="12" fill="#475569">3. 新一天占全球比例公式：_____________________________________　　4. 太阳视运动方位规律：______________________________________</text>
  </g>'''


def build_template_circulation():
    return '''
  <!-- Left: Global 3-Cell Circulation Blank Globe -->
  <g transform="translate(65, 100)">
    <text x="230" y="20" text-anchor="middle" font-size="15" font-weight="700" fill="#0f172a">① 全球三圈环流与七气压带六风带空白填绘</text>
    <circle cx="230" cy="345" r="245" fill="#ffffff" stroke="#0f172a" stroke-width="2.0"/>
    <!-- Latitude lines: 0, ±30, ±60 -->
    <line x1="-15" y1="345" x2="475" y2="345" stroke="#0f172a" stroke-width="1.4"/>
    <line x1="18" y1="222" x2="442" y2="222" stroke="#334155" stroke-width="1.1" stroke-dasharray="6 4"/>
    <line x1="18" y1="468" x2="442" y2="468" stroke="#334155" stroke-width="1.1" stroke-dasharray="6 4"/>
    <line x1="108" y1="133" x2="352" y2="133" stroke="#334155" stroke-width="1.1" stroke-dasharray="6 4"/>
    <line x1="108" y1="557" x2="352" y2="557" stroke="#334155" stroke-width="1.1" stroke-dasharray="6 4"/>
    <text x="482" y="349" font-size="12" font-weight="700">0°</text>
    <text x="450" y="226" font-size="11.5" font-weight="700">30°N</text>
    <text x="450" y="472" font-size="11.5" font-weight="700">30°S</text>
    <text x="360" y="137" font-size="11.5" font-weight="700">60°N</text>
    <text x="360" y="561" font-size="11.5" font-weight="700">60°S</text>
    <text x="230" y="90" text-anchor="middle" font-size="12" font-weight="700">90°N</text>
    <text x="230" y="610" text-anchor="middle" font-size="12" font-weight="700">90°S</text>
    <text x="230" y="638" text-anchor="middle" font-size="11.5" fill="#475569">任务：在球面画六风带偏转箭头，在右侧弧外画低纬/中纬/高纬三圈垂直环流箭头</text>
  </g>

  <!-- Right Top: Thermal Circulation & Isobars Blank -->
  <g transform="translate(640, 100)">
    <text x="250" y="20" text-anchor="middle" font-size="15" font-weight="700" fill="#0f172a">② 热力环流与等压面弯曲默写框</text>
    <rect x="10" y="40" width="480" height="240" rx="6" fill="#ffffff" stroke="#0f172a" stroke-width="1.4"/>
    <line x1="10" y1="230" x2="490" y2="230" stroke="#0f172a" stroke-width="1.6"/>
    <line x1="30" y1="88" x2="470" y2="88" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 4"/>
    <line x1="30" y1="205" x2="470" y2="205" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 4"/>
    <text x="130" y="258" text-anchor="middle" font-size="13" font-weight="700">A地（受热 / 冷却）</text>
    <text x="370" y="258" text-anchor="middle" font-size="13" font-weight="700">B地（受热 / 冷却）</text>
    <text x="25" y="78" font-size="10.5" fill="#64748b">高空等压面参考线</text>
    <text x="25" y="196" font-size="10.5" fill="#64748b">近地面等压面参考线</text>
  </g>

  <!-- Right Bottom: Jan vs Jul Monsoon Comparison Box -->
  <g transform="translate(640, 410)">
    <text x="250" y="20" text-anchor="middle" font-size="15" font-weight="700" fill="#0f172a">③ 1月 vs 7月 亚欧气压中心与季风对比表</text>
    <rect x="10" y="38" width="480" height="295" rx="6" fill="#ffffff" stroke="#0f172a" stroke-width="1.4"/>
    <line x1="10" y1="84" x2="490" y2="84" stroke="#0f172a" stroke-width="1.2"/>
    <line x1="10" y1="154" x2="490" y2="154" stroke="#64748b" stroke-width="0.9"/>
    <line x1="10" y1="224" x2="490" y2="224" stroke="#64748b" stroke-width="0.9"/>
    <line x1="10" y1="280" x2="490" y2="280" stroke="#64748b" stroke-width="0.9"/>
    <line x1="125" y1="38" x2="125" y2="333" stroke="#0f172a" stroke-width="1.2"/>
    <line x1="308" y1="38" x2="308" y2="333" stroke="#0f172a" stroke-width="1.2"/>
    <text x="68" y="66" text-anchor="middle" font-size="12.5" font-weight="700">比较项</text>
    <text x="216" y="66" text-anchor="middle" font-size="12.5" font-weight="700">1 月（北冬）</text>
    <text x="400" y="66" text-anchor="middle" font-size="12.5" font-weight="700">7 月（北夏）</text>
    <text x="68" y="124" text-anchor="middle" font-size="12">亚欧/太平洋气压</text>
    <text x="68" y="194" text-anchor="middle" font-size="12">东亚风向与成因</text>
    <text x="68" y="256" text-anchor="middle" font-size="12">南亚风向与成因</text>
    <text x="68" y="311" text-anchor="middle" font-size="12">北印度洋洋流</text>
  </g>'''


def build_template_contour_climo():
    # Contour ellipses + Elevation Cross-section millimeter grid + Blank 12-Month Climograph!
    grid_lines = []
    # Cross-section grid (left bottom)
    for r in range(11):
        y = 485 + r * 22
        grid_lines.append(f'<line x1="90" y1="{y}" x2="550" y2="{y}" stroke="{"#334155" if r % 2 == 0 else "#cbd5e1"}" stroke-width="{"1.0" if r % 2 == 0 else "0.6"}"/>')
        if r % 2 == 0:
            grid_lines.append(f'<text x="82" y="{y + 4}" text-anchor="end" font-size="10.5">{600 - r * 50}m</text>')
    for c in range(13):
        x = 90 + c * (460 / 12)
        grid_lines.append(f'<line x1="{x:.1f}" y1="485" x2="{x:.1f}" y2="705" stroke="#cbd5e1" stroke-width="0.6"/>')

    # Climograph grid (right)
    climo = []
    for r in range(11):
        y = 145 + r * 48
        climo.append(f'<line x1="680" y1="{y}" x2="1100" y2="{y}" stroke="{"#334155" if r % 2 == 0 else "#cbd5e1"}" stroke-width="{"1.0" if r % 2 == 0 else "0.6"}"/>')
        if r % 2 == 0:
            climo.append(f'<text x="672" y="{y + 4}" text-anchor="end" font-size="10.5">{40 - r * 6}°C</text>')
            climo.append(f'<text x="1108" y="{y + 4}" font-size="10.5">{500 - r * 50}mm</text>')
    for m in range(13):
        x = 680 + m * (420 / 12)
        climo.append(f'<line x1="{x:.1f}" y1="145" x2="{x:.1f}" y2="625" stroke="#cbd5e1" stroke-width="0.7"/>')
        if m < 12:
            climo.append(f'<text x="{x + 17.5:.1f}" y="644" text-anchor="middle" font-size="11">{m + 1}月</text>')

    return f'''
  <!-- Left Top: Blank Topographic Contour Map for Practice -->
  <g transform="translate(55, 92)">
    <text x="255" y="18" text-anchor="middle" font-size="14" font-weight="700" fill="#0f172a">① 等高线地形判读与剖面切线练习图（等高距 100m）</text>
    <rect x="20" y="30" width="490" height="315" fill="#ffffff" stroke="#0f172a" stroke-width="1.4"/>
    <!-- Left peak (500m) + Saddle + Right peak (400m) + Cliff + Valley -->
    <ellipse cx="165" cy="185" rx="115" ry="92" fill="none" stroke="#0f172a" stroke-width="1.0"/>
    <ellipse cx="165" cy="185" rx="82" ry="64" fill="none" stroke="#0f172a" stroke-width="1.0"/>
    <ellipse cx="165" cy="185" rx="50" ry="38" fill="none" stroke="#0f172a" stroke-width="1.1"/>
    <ellipse cx="165" cy="185" rx="22" ry="16" fill="none" stroke="#0f172a" stroke-width="1.2"/>
    <ellipse cx="380" cy="185" rx="95" ry="80" fill="none" stroke="#0f172a" stroke-width="1.0"/>
    <ellipse cx="380" cy="185" rx="60" ry="48" fill="none" stroke="#0f172a" stroke-width="1.1"/>
    <ellipse cx="380" cy="185" rx="26" ry="20" fill="none" stroke="#0f172a" stroke-width="1.2"/>
    <line x1="35" y1="185" x2="495" y2="185" stroke="#0f172a" stroke-width="1.5" stroke-dasharray="8 4"/>
    <text x="40" y="177" font-size="13" font-weight="700">A</text>
    <text x="482" y="177" font-size="13" font-weight="700">B</text>
    <text x="165" y="189" text-anchor="middle" font-size="10">▲ 540</text>
    <text x="380" y="189" text-anchor="middle" font-size="10">▲ 430</text>
    <text x="275" y="177" text-anchor="middle" font-size="10.5" fill="#475569">鞍部</text>
    <text x="58" y="330" font-size="11" fill="#475569">比例尺 1:50,000 · 请在下方网格手绘沿 A→B 线的地形剖面图并判断能否通视</text>
  </g>

  <!-- Left Bottom: Elevation Cross-Section Grid -->
  <g>
    <text x="320" y="472" text-anchor="middle" font-size="13.5" font-weight="700" fill="#0f172a">② 地形剖面图标准坐标网格（A ──────── B）</text>
    <rect x="90" y="485" width="460" height="220" fill="#ffffff" stroke="#0f172a" stroke-width="1.4"/>
    {''.join(grid_lines)}
    <text x="90" y="724" font-size="12" font-weight="700">A</text>
    <text x="544" y="724" font-size="12" font-weight="700">B</text>
  </g>

  <!-- Right: Blank 12-Month Climograph Sheet -->
  <g>
    <text x="890" y="112" text-anchor="middle" font-size="14.5" font-weight="700" fill="#0f172a">③ 12个月气温曲线与降水量柱状图空白答题纸</text>
    <text x="890" y="132" text-anchor="middle" font-size="11" fill="#475569">气候类型名称：________________　　半球：北 / 南　　代表城市：__________</text>
    <rect x="680" y="145" width="420" height="480" fill="#ffffff" stroke="#0f172a" stroke-width="1.5"/>
    {''.join(climo)}
    <text x="680" y="676" font-size="11.5" fill="#334155">判读依据：① 以温定带（最冷月 ___°C）：___________________________</text>
    <text x="680" y="700" font-size="11.5" fill="#334155">② 以水定型（雨型与年降水）：_____________________________________</text>
    <text x="680" y="724" font-size="11.5" fill="#334155">③ 成因与对应陆地自然带：_________________________________________</text>
  </g>'''


def build_template_ideal_continent_soil():
    # Left: Classic Gaokao Ideal Continent (0°–90°N climate & natural zone grid)
    # Right Top: Blank Fold/Fault Geological Cross-Section
    # Right Bottom: Blank O/A/E/B/C/R Soil Profile Column
    lat_rows = [
        (0, 10, "0°–10°N"),
        (10, 20, "10°–20°N"),
        (20, 30, "20°–30°N"),
        (30, 40, "30°–40°N"),
        (40, 60, "40°–60°N"),
        (60, 70, "60°–70°N"),
        (70, 90, "70°–90°N"),
    ]
    rows_svg = []
    y_bot = 685
    y_top = 145
    h_tot = y_bot - y_top
    for la0, la1, lbl in lat_rows:
        y1 = y_bot - (la1 / 90.0) * h_tot
        y0 = y_bot - (la0 / 90.0) * h_tot
        rows_svg.append(f'<line x1="95" y1="{y1:.1f}" x2="565" y2="{y1:.1f}" stroke="#0f172a" stroke-width="1.0"/>')
        rows_svg.append(f'<text x="86" y="{(y0+y1)/2 + 4:.1f}" text-anchor="end" font-size="10.5" font-weight="700">{lbl}</text>')
    # Vertical West / Interior / East columns
    rows_svg.append('<line x1="252" y1="145" x2="252" y2="685" stroke="#0f172a" stroke-width="1.1" stroke-dasharray="5 3"/>')
    rows_svg.append('<line x1="408" y1="145" x2="408" y2="685" stroke="#0f172a" stroke-width="1.1" stroke-dasharray="5 3"/>')

    return f'''
  <!-- Left: Classic Gaokao Ideal Continent (0°–90°N) -->
  <g>
    <text x="330" y="114" text-anchor="middle" font-size="15" font-weight="700" fill="#0f172a">① 北半球「理想大陆」气候与自然带分布模式默写图</text>
    <text x="174" y="136" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">大陆西岸</text>
    <text x="330" y="136" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">大陆内部</text>
    <text x="486" y="136" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">大陆东岸</text>
    <rect x="95" y="145" width="470" height="540" fill="#ffffff" stroke="#0f172a" stroke-width="1.8"/>
    {''.join(rows_svg)}
    <text x="330" y="712" text-anchor="middle" font-size="11.5" fill="#475569">填写：气候类型 + 陆地自然带 + 气压带风带/洋流影响（左侧画寒暖流箭头）</text>
  </g>

  <!-- Right Top: Blank Geological Fold & Fault Drawing Box -->
  <g transform="translate(620, 96)">
    <text x="260" y="18" text-anchor="middle" font-size="14.5" font-weight="700" fill="#0f172a">② 地质构造（背斜谷/向斜山 & 地垒/地堑）手绘框</text>
    <rect x="10" y="32" width="500" height="240" rx="6" fill="#ffffff" stroke="#0f172a" stroke-width="1.5"/>
    <line x1="260" y1="32" x2="260" y2="272" stroke="#64748b" stroke-width="1" stroke-dasharray="5 4"/>
    <text x="135" y="54" text-anchor="middle" font-size="12" font-weight="700">褶皱与地形倒置（标新老与油气/水）</text>
    <text x="385" y="54" text-anchor="middle" font-size="12" font-weight="700">断层地垒与地堑（标华山/渭河）</text>
  </g>

  <!-- Right Bottom: Blank O/A/E/B/C/R Soil Profile Monolith -->
  <g transform="translate(620, 405)">
    <text x="260" y="18" text-anchor="middle" font-size="14.5" font-weight="700" fill="#0f172a">③ 理想土壤剖面（O/A/E/B/C/R）空白默写柱</text>
    <rect x="25" y="36" width="170" height="288" fill="#ffffff" stroke="#0f172a" stroke-width="1.6"/>
    ''' + "".join(
        f'<line x1="25" y1="{36 + i * 48}" x2="195" y2="{36 + i * 48}" stroke="#0f172a" stroke-width="1.0" stroke-dasharray="4 2"/>'
        f'<text x="215" y="{36 + i * 48 + 29}" font-size="12" fill="#0f172a">{code} 层：____________（特征：_________________）</text>'
        for i, code in enumerate(["O", "A", "E", "B", "C", "R"])
    ) + '''
  </g>'''


# ==============================================================================
# 7. MAIN GENERATOR PIPELINE (ALL 26 SHEETS + BOOKLET + GUIDE + ZIP)
# ==============================================================================
def main():
    world_topo = json.loads((DATA_DIR / "world_110m.json").read_text(encoding="utf-8"))
    world_feats = decode_topojson(world_topo, "countries")
    china_feats = load_geojson_features(DATA_DIR / "china_provinces.json")
    gd_feats = load_geojson_features(DATA_DIR / "guangdong_cities.json")
    cq_feats = load_geojson_features(DATA_DIR / "chongqing_districts.json")

    if OUT_PACK_DIR.exists():
        shutil.rmtree(OUT_PACK_DIR)
    OUT_PACK_DIR.mkdir(parents=True, exist_ok=True)
    WEB_ASSETS_DIR.mkdir(parents=True, exist_ok=True)

    # Filter regional China subsets by province name
    NORTH_PROVS = {"北京市", "天津市", "河北省", "山西省", "内蒙古自治区", "辽宁省", "吉林省", "黑龙江省", "山东省", "河南省", "陕西省"}
    SOUTH_PROVS = {"上海市", "江苏省", "浙江省", "安徽省", "福建省", "江西省", "湖北省", "湖南省", "广东省", "广西壮族自治区", "海南省", "重庆市", "四川省", "贵州省", "云南省", "香港特别行政区", "澳门特别行政区", "台湾省"}
    WEST_PROVS = {"新疆维吾尔自治区", "甘肃省", "宁夏回族自治区", "青海省", "西藏自治区", "内蒙古自治区"}
    JJJ_PROVS = {"北京市", "天津市", "河北省"}
    YRD_PROVS = {"上海市", "江苏省", "浙江省", "安徽省"}

    china_north = [f for f in china_feats if f["properties"].get("name") in NORTH_PROVS]
    china_south = [f for f in china_feats if f["properties"].get("name") in SOUTH_PROVS]
    china_west = [f for f in china_feats if f["properties"].get("name") in WEST_PROVS]
    china_jjj = [f for f in china_feats if f["properties"].get("name") in JJJ_PROVS]
    china_yrd = [f for f in china_feats if f["properties"].get("name") in YRD_PROVS]

    # Build China outer-border-only simplified view (same polygons with very light inner borders for tracing)
    sheets = []

    def add_sheet(cat_dir, cat_label, filename, sheet_no, title, subtitle, tasks, body_svg):
        svg_str = svg_shell(title, subtitle, tasks, body_svg, sheet_no)
        out_dir = OUT_PACK_DIR / cat_dir
        out_dir.mkdir(parents=True, exist_ok=True)
        (out_dir / filename).write_text(svg_str, encoding="utf-8")
        (WEB_ASSETS_DIR / filename).write_text(svg_str, encoding="utf-8")
        sheets.append({
            "id": filename.replace(".svg", ""),
            "no": sheet_no,
            "category": cat_label,
            "cat_dir": cat_dir,
            "filename": filename,
            "title": title,
            "subtitle": subtitle,
            "tasks": tasks,
        })

    # Build centroid answer labels for Guangdong 21 cities & Chongqing 38 districts
    gd_labels = []
    for f in gd_feats:
        p = f["properties"]
        c = p.get("centroid") or p.get("center")
        if c and p.get("name"):
            gd_labels.append((c[0], c[1], p["name"].replace("市", "")))
    cq_labels = []
    for f in cq_feats:
        p = f["properties"]
        c = p.get("centroid") or p.get("center")
        if c and p.get("name"):
            cq_labels.append((c[0], c[1], p["name"].replace("区", "").replace("县", "").replace("土家族苗族自治", "")))

    # === CATEGORY 1: 世界宏观与多投影半球 (01 - 06) ===
    c1 = "01_世界宏观与多投影半球白底图"
    p_w, b_w = make_equirect_proj(-180, 180, -65, 82, (82, 108, 1020, 635))
    add_sheet(
        c1, "世界与半球", "01_世界政区空白轮廓图_本初子午线中心.svg", "01",
        "世界政区空白轮廓图（本初子午线中心 · 含经纬网与五带线）",
        "标准 177 国真实矢量边界 · 0°赤道 / ±23°26′回归线 / ±66°34′极圈 / 30°经纬网",
        ["描出七大洲四大洋及洲界线", "用红蓝笔绘制世界主要暖流/寒流与四大渔场", "标出 11 种世界主要气候类型分布区", "勾画六大板块生长/消亡边界"],
        render_rect_map(world_feats, p_w, b_w, list(range(-180, 181, 30)), [-60, -30, 0, 30, 60],
                        [(23.43, "北回归线"), (-23.43, "南回归线"), (66.56, "北极圈")], "clipW1", 0.75,
                        show_rivers_proj=WORLD_RIVERS, labels=WORLD_ANSWER_LABELS)
    )

    # 02 East Hemisphere (20°W - 160°E, center 70°E)
    add_sheet(
        c1, "世界与半球", "02_东半球白底填图_20W至160E.svg", "02",
        "东半球空白填图（20°W — 160°E · 兰伯特方位等积投影）",
        "真实等比例球面投影 · 完整涵盖亚、欧、非、大洋洲与印度洋",
        ["描出 20°W 与 160°E 东西半球分界经线", "标注苏伊士运河、马六甲海峡、霍尔木兹海峡", "绘制东亚/南亚季风与北印度洋冬逆夏顺洋流", "标出撒哈拉、青藏高原、东非大裂谷、大分水岭"],
        render_hemisphere_map(world_feats, 70, 0, 600, 424, 305, polar=False, clip_id="hemiE",
                              heading="东半球（中央经线 70°E · 20°W → 160°E）",
                              rot_note="提示：亚欧非大洋洲主体位于东半球，南极洲跨东西两半球",
                              labels=WORLD_ANSWER_LABELS)
    )

    # 03 West Hemisphere (160°E - 20°W, center 110°W)
    add_sheet(
        c1, "世界与半球", "03_西半球白底填图_160E至20W.svg", "03",
        "西半球空白填图（160°E — 20°W · 兰伯特方位等积投影）",
        "真实等比例球面投影 · 完整涵盖北美洲、南美洲与太平洋主体",
        ["标注巴拿马运河、白令海峡、麦哲伦/德雷克海峡", "绘出科迪勒拉山系（落基山/安第斯山）阻挡西风格局", "画出秘鲁寒流、墨西哥湾暖流与纽芬兰/秘鲁渔场", "标出亚马孙平原、巴塔哥尼亚荒漠与美国五大湖"],
        render_hemisphere_map(world_feats, -110, 0, 600, 424, 305, polar=False, clip_id="hemiW",
                              heading="西半球（中央经线 110°W · 160°E → 20°W）",
                              rot_note="提示：美洲大陆主体位于西半球，180°日界线纵贯太平洋",
                              labels=WORLD_ANSWER_LABELS)
    )

    # 04 North Hemisphere Polar View
    add_sheet(
        c1, "世界与半球", "04_北半球极地俯视白底图_北极中心.svg", "04",
        "北半球极地俯视空白填图（北极中心 · 逆时针自转）",
        "真实极地方位等距投影 · 0°/23°26′N/30°N/60°N/66°34′N 同心纬圈 + 30° 放射经线",
        ["在图外标注地球自转方向（北逆）", "练习绘制夏至/冬至晨昏线与北极圈极昼极夜区", "标出北冰洋东北航道、白令海峡、格陵兰岛与黄河站", "画出亚洲高压(1036hPa)、阿留申低压与冰岛低压"],
        render_hemisphere_map(world_feats, 0, 90, 600, 424, 290, polar=True, clip_id="hemiN",
                              heading="北半球俯视图（N 极点为中心）",
                              rot_note="北极俯视：地球呈【逆时针 ↺】自转 · 越靠近圆心纬度越高（东经度逆时针递增）",
                              labels=WORLD_ANSWER_LABELS)
    )

    # 05 South Hemisphere Polar View
    add_sheet(
        c1, "世界与半球", "05_南半球极地俯视白底图_南极中心.svg", "05",
        "南半球极地俯视空白填图（南极中心 · 顺时针自转）",
        "真实极地方位等距投影 · 含南极圈 66°34′S 与绕极西风漂流区域",
        ["在图外标注地球自转方向（南顺）", "标出中国南极五大科考站（长城/中山/昆仑/泰山/秦岭）", "绘出南半球西风漂流（顺时针）与极地东风（逆时针）", "区分南极洲面向的太平洋、大西洋与印度洋方位"],
        render_hemisphere_map(world_feats, 0, -90, 600, 424, 290, polar=True, clip_id="hemiS",
                              heading="南半球俯视图（S 极点为中心）",
                              rot_note="南极俯视：地球呈【顺时针 ↻】自转 · 12月22日冬至日南极圈内极昼",
                              labels=WORLD_ANSWER_LABELS)
    )

    # 06 Pacific-Centered World Map (Standard Chinese World Atlas View! center=150°E)
    p_pac, b_pac = make_equirect_proj(-30, 330, -65, 82, (82, 108, 1020, 635), wrap_center=150.0)
    add_sheet(
        c1, "世界与半球", "06_太平洋中心世界白底图_中国教材标准版.svg", "06",
        "太平洋中心世界政区空白填图（中国教材标准视角 · 150°E居中）",
        "太平洋完整居中不割裂 · 最适合画环太平洋地震带、厄尔尼诺沃克环流与跨洋航线",
        ["完整画出环太平洋火山地震带与太平洋大洋环流", "标注太平洋东/西岸厄尔尼诺海温距平与渔场变化", "描出中国—马六甲—波斯湾及巴拿马跨洋航运干线", "标注全球 6 大非地带性反常特例位置"],
        render_rect_map(world_feats, p_pac, b_pac, list(range(-30, 331, 30)), [-60, -30, 0, 30, 60],
                        [(23.43, "北回归线"), (-23.43, "南回归线")], "clipPac", 0.75, wrap_center=150.0,
                        show_rivers_proj=WORLD_RIVERS, labels=WORLD_ANSWER_LABELS)
    )

    # === CATEGORY 2: 世界重点海峡、运河与热点放大图 (07 - 12) ===
    c2 = "02_世界重点海峡运河与热点放大白底图"
    straits_specs = [
        ("07_马六甲海峡与东南亚十字路口白底图.svg", "07", "马六甲海峡与东南亚“十字路口”放大白底图",
         "92°E–128°E · 12°S–24°N · 含中南半岛、马来群岛与南海周边",
         (92, 128, -12, 24), list(range(95, 126, 5)), list(range(-10, 25, 5)), [(0, "赤道"), (23.43, "北回归线")],
         ["标注马六甲海峡、克拉地峡、巽他海峡、新加坡", "画出中南半岛“山河相间”主要河流（湄公河/洞里萨湖）", "区分热带雨林气候区与热带季风气候区", "标出印尼火山带与水稻/橡胶/棕榈油主产区"]),
        ("08_中东波斯湾_霍尔木兹_苏伊士_曼德海峡白底图.svg", "08", "西亚北非“五海三洲”与石油海峡咽喉放大白底图",
         "24°E–64°E · 10°N–44°N · 含波斯湾、红海、地中海东、黑海、里海",
         (24, 64, 10, 44), list(range(25, 65, 5)), list(range(10, 45, 5)), [(23.43, "北回归线")],
         ["标注五海（地中海/黑海/里海/红海/阿拉伯海）", "精准标出霍尔木兹海峡、曼德海峡、苏伊士运河、土耳其海峡", "画出波斯湾石油外运东西两条主航线", "标注尼罗河三角洲与两河流域绿洲农业区"]),
        ("09_欧洲西部_地中海_直布罗陀与英吉利海峡白底图.svg", "09", "欧洲西部与地中海海峡群放大白底图",
         "12°W–40°E · 30°N–62°N · 含直布罗陀、英吉利、土耳其海峡与北海",
         (-12, 40, 30, 62), list(range(-10, 41, 10)), list(range(30, 61, 5)), [],
         ["标出直布罗陀海峡（标明表层/底层密度流方向！）", "标出英吉利海峡、北海油田/渔场与斯堪的纳维亚峡湾", "画出阿尔卑斯山东西走向与莱茵河航运干线", "区分温带海洋性气候（乳畜业）与地中海气候（葡萄/油橄榄）"]),
        ("10_巴拿马运河与中美洲加勒比海白底图.svg", "10", "巴拿马运河与中美洲加勒比海放大白底图",
         "105°W–58°W · 2°N–30°N · 含墨西哥湾、加勒比海与巴拿马地峡",
         (-105, -58, 2, 30), list(range(-100, -59, 10)), list(range(5, 30, 5)), [(23.43, "北回归线")],
         ["精准标出巴拿马运河（沟通太平洋与大西洋）与船闸水源加通湖", "画出墨西哥湾暖流起源与东北信风带路径", "标注墨西哥高原与中美洲火山链", "分析巴拿马运河通航对美国东西海岸航程的缩短效应"]),
        ("11_白令海峡与北极东北航道要冲白底图.svg", "11", "白令海峡与北太平洋高纬航道放大白底图",
         "140°E–225°E(135°W) · 50°N–76°N · 跨180°国际日界线无割裂视图",
         (140, 225, 50, 76), [150, 165, 180, 195, 210], [55, 60, 65, 70, 75], [(66.56, "北极圈")],
         ["标出白令海峡（亚美分界线 + 国际日界线穿过）", "标注北极圈与楚科奇海/白令海及阿拉斯加半岛", "画出北极东北航道经白令海峡南下东亚路线", "对比千岛寒流与阿拉斯加暖流对两岸气候影响"]),
    ]
    for fn, no, title, sub, bnds, lons, lats, spl, tasks in straits_specs:
        wrap_c = 180.0 if bnds[1] > 180 else None
        pr, fb = make_equirect_proj(bnds[0], bnds[1], bnds[2], bnds[3], (85, 110, 1015, 632), wrap_center=wrap_c)
        add_sheet(c2, "世界海峡与热点", fn, no, title, sub, tasks,
                  render_rect_map(world_feats, pr, fb, lons, lats, spl, f"clipS{no}", 1.05, wrap_center=wrap_c,
                                  show_rivers_proj=WORLD_RIVERS, labels=WORLD_ANSWER_LABELS))

    # 12 Dual Inset: Cape of Good Hope + South America Strait of Magellan / Drake Passage
    p_cgh, b_cgh = make_equirect_proj(10, 42, -38, -14, (75, 128, 495, 600))
    p_mag, b_mag = make_equirect_proj(-82, -52, -62, -36, (635, 128, 495, 600))
    dual_12 = (
        '<text x="322" y="110" text-anchor="middle" font-size="14" font-weight="700" fill="#0f172a">左图：非洲南端好望角 &amp; 莫桑比克海峡</text>'
        + render_rect_map(world_feats, p_cgh, b_cgh, [15, 20, 25, 30, 35, 40], [-35, -30, -25, -20, -15], [(-23.43, "南回归线")], "clipCGH", 1.1, labels=WORLD_ANSWER_LABELS)
        + '<text x="882" y="110" text-anchor="middle" font-size="14" font-weight="700" fill="#0f172a">右图：南美南端麦哲伦海峡 &amp; 德雷克海峡</text>'
        + render_rect_map(world_feats, p_mag, b_mag, [-80, -75, -70, -65, -60, -55], [-60, -55, -50, -45, -40], [], "clipMAG", 1.1, labels=WORLD_ANSWER_LABELS)
    )
    add_sheet(c2, "世界海峡与热点", "12_好望角与麦哲伦_德雷克海峡双联白底图.svg", "12",
              "南半球两大绕角航线：好望角 & 麦哲伦/德雷克海峡双联白底图",
              "对比南半球西风带控制区、本格拉/秘鲁寒流与巴塔哥尼亚背风荒漠",
              ["左图标出好望角、开普敦(7月多雨)、本格拉寒流与厄加勒斯暖流", "左图在马达加斯加东侧标出非地带性热带雨林成因", "右图标出麦哲伦海峡、德雷克海峡与安第斯山脉", "右图标出巴塔哥尼亚温带荒漠（西风背风坡焚风效应）"],
              dual_12)

    # === CATEGORY 3: 中国宏观、阶梯水系与四大区域白底图 (13 - 18) ===
    c3 = "03_中国宏观与四大区域白底填图"
    p_cn, b_cn = make_albers_china_proj((73.0, 136.0), (17.5, 54.0), (85, 108, 1020, 635))
    # South China Sea Inset Box
    p_scs, b_scs = make_equirect_proj(105, 122, 3, 24, (975, 550, 125, 185))
    scs_inset = (
        '<rect x="970" y="544" width="135" height="196" fill="#ffffff" stroke="#0f172a" stroke-width="1.2"/>'
        + render_rect_map(china_feats, p_scs, b_scs, [110, 120], [10, 20], [], "clipSCS", 0.75, stride=2)
        + '<text x="1038" y="732" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0f172a">南海诸岛</text>'
    )

    add_sheet(
        c3, "中国地理全图", "13_中国34省政区空白填图_含5度经纬网.svg", "13",
        "中国 34 个省级行政区空白填图（Albers 等积投影 · 含 5° 精确经纬网）",
        "真实官方 34 省标准边界 · 标注 20°N–50°N 与 80°E–130°E 核心定位经纬线",
        ["默写 34 个省级行政区全称、简称及行政中心", "用红笔连出黑河(127.5°E,50.2°N)—腾冲(98.5°E,25.0°N)胡焕庸线", "标出北回归线自西向东穿过的 4 个省区（滇/桂/粤/台）", "标注 2020 年主要省际人口净迁入省（粤/浙/沪/苏/京）"],
        render_rect_map(china_feats, p_cn, b_cn, list(range(80, 136, 5)), list(range(20, 55, 5)),
                        [(23.43, "北回归线"), (34.0, "34°N 秦岭-淮河")], "clipCN13", 0.95, stride=2,
                        show_rivers_proj=CHINA_RIVERS, labels=CHINA_ANSWER_LABELS) + scs_inset
    )

    add_sheet(
        c3, "中国地理全图", "14_中国地形气候水系默写图_淡省界含河流底.svg", "14",
        "中国自然地理综合默写图（淡省界 + 三大河虚线底 + 经纬网）",
        "专供手绘三大阶梯山脉、800/400/200mm 等降水量线、五大气候带与资源调配工程",
        ["沿虚线描粗长江/黄河/珠江并标出虎跳峡/三峡/利津/崇明岛", "手绘 1600/800/400/200mm 四条等降水量线及季风区界线", "标出四大高原、四大盆地、三大平原与秦岭/天山/武夷山/南岭", "绘出西气东输、西电东送、南水北调东中线大动脉"],
        render_rect_map(china_feats, p_cn, b_cn, list(range(80, 136, 10)), list(range(20, 55, 10)),
                        [(23.43, "北回归线"), (34.0, "34°N")], "clipCN14", 0.42, stride=2,
                        show_rivers_proj=CHINA_RIVERS, labels=CHINA_PHYS_ANSWER_LABELS) + scs_inset
    )

    add_sheet(
        c3, "中国地理全图", "15_中国三级阶梯与四大地理区域专项填图.svg", "15",
        "中国三级阶梯、水系与四大地理区域专项白底图",
        "附带真实经纬度阶梯界线参考虚线，方便练习自然/人文要素叠加推理",
        ["在两道阶梯虚线上标注各段山脉名称（昆仑-祁连-横断；大兴安岭-太行-巫山-雪峰）", "划出北方/南方/西北/青藏四大地理区域界线并写主导分界因素", "标出华北平原地下水漏斗与三大粮食主产区（18亿亩红线）", "标出辽中南、京津唐、长三角、珠三角四大工业基地"],
        render_rect_map(china_feats, p_cn, b_cn, list(range(80, 136, 10)), list(range(20, 55, 10)),
                        [(23.43, "北回归线")], "clipCN15", 0.65, stride=2, show_rivers_proj=CHINA_RIVERS,
                        extra_lines=[(CHINA_STEPS[0], 'stroke="#0f172a" stroke-width="1.8" stroke-dasharray="8 4"'),
                                     (CHINA_STEPS[1], 'stroke="#0f172a" stroke-width="1.6" stroke-dasharray="6 4"')],
                        labels=CHINA_PHYS_ANSWER_LABELS) + scs_inset
    )

    # 16 North China & Northeast
    p_n, b_n = make_albers_china_proj((103.5, 135.5), (31.5, 53.8), (85, 110, 1015, 632))
    add_sheet(c3, "中国地理分区", "16_北方地区_东北华北黄土高原放大白底图.svg", "16",
              "中国北方地区放大白底填图（东北平原 · 华北平原 · 黄土高原）",
              "真实省级矢量边界 · 含 34°N 秦岭—淮河与 40°N 京津核心纬线",
              ["标出大兴安岭、小兴安岭、长白山、太行山、秦岭", "标出东北黑土商品粮区、大庆油田、松花江双汛期", "标出华北春旱漏斗区、长芦盐场、首钢迁河北曹妃甸、北京通州副中心", "标出晋陕蒙煤炭基地与黄土高原水土保持措施"],
              render_rect_map(china_north, p_n, b_n, list(range(105, 136, 5)), list(range(35, 55, 5)),
                              [(34.0, "34°N 秦岭-淮河"), (40.0, "40°N")], "clipCNN", 1.05, stride=2,
                              show_rivers_proj=CHINA_RIVERS, labels=CHINA_ANSWER_LABELS + CHINA_PHYS_ANSWER_LABELS))

    # 17 South China & Yangtze Belt
    p_s, b_s = make_albers_china_proj((97.0, 123.5), (18.0, 35.2), (85, 110, 1015, 632))
    add_sheet(c3, "中国地理分区", "17_南方地区与长江经济带放大白底图.svg", "17",
              "中国南方地区与长江经济带放大白底填图",
              "覆盖长江上中下游、珠江流域、东南丘陵与台湾/海南岛 · 含 30°N 与北回归线",
              ["描出长江黄金水道与“一轴两翼三极多点”（长三角/长江中游/成渝重庆）", "标出武夷山（福建迎风坡多雨反常）、南岭、雪峰山、巫山、横断山", "标出顺德家具五镇、江西上高制鞋转移、江苏盐城海水稻、长江口崇明岛", "标出长江沿江 1km 生态红线与三沙永兴岛方向"],
              render_rect_map(china_south, p_s, b_s, list(range(100, 125, 5)), [20, 25, 30, 35],
                              [(23.43, "北回归线"), (30.0, "30°N")], "clipCNS", 1.05, stride=2,
                              show_rivers_proj=CHINA_RIVERS, labels=CHINA_ANSWER_LABELS + CHINA_PHYS_ANSWER_LABELS))

    # 18 Northwest & Tibetan Plateau
    p_wcn, b_wcn = make_albers_china_proj((73.0, 112.0), (26.5, 49.5), (85, 110, 1015, 632))
    add_sheet(c3, "中国地理分区", "18_西北地区与青藏地区放大白底图.svg", "18",
              "中国西北干旱区与青藏高寒区放大白底填图",
              "涵盖“三山夹两盆”、河西走廊、青藏高原与喜马拉雅山脉",
              ["标注阿尔泰山、天山（北坡云杉林！）、昆仑山、祁连山、喜马拉雅山", "在塔里木盆地边缘画绿洲串珠分布、阿克苏河与西气东输轮南起点", "标注青藏高原河谷农业（雅鲁藏布江/湟水谷地）与三江源生态红线", "对比喜马拉雅南坡（500m常绿林基带）与北坡（4000m无林带）"],
              render_rect_map(china_west, p_wcn, b_wcn, list(range(75, 111, 5)), list(range(30, 50, 5)),
                              [(30.0, "30°N"), (40.0, "40°N")], "clipCNW", 1.05, stride=2,
                              show_rivers_proj=CHINA_RIVERS, labels=CHINA_ANSWER_LABELS + CHINA_PHYS_ANSWER_LABELS))

    # === CATEGORY 4: 广东专版 & 重点省市精细白底图 (19 - 22) ===
    c4 = "04_广东专版与重点省市精细白底图"
    p_gd, b_gd = make_equirect_proj(109.4, 117.6, 20.0, 25.8, (88, 108, 1010, 635))
    add_sheet(c4, "省市专版", "19_广东省21地市空白填图_广东新高考专版.svg", "19",
              "广东省 21 地市空白填图（广东新高考乡土地理专版）",
              "真实官方 21 地市矢量边界 · 精确标出 23°26′N 北回归线与 1° 经纬网",
              ["默写珠三角 9 市（广深佛莞珠中惠江肇）与粤东西北 12 市名称", "描出北回归线穿过的汕头/河源/广州从化/肇庆封开等节点", "画出北部南岭山地屏障与西江、北江、东江三江汇流珠江口", "标出珠三角向粤东西北及江西上高的产业梯度转移方向"],
              render_rect_map(gd_feats, p_gd, b_gd, list(range(110, 118, 1)), list(range(21, 26, 1)),
                              [(23.43, "23°26′N 北回归线")], "clipGD", 1.15, show_rivers_proj=[CHINA_RIVERS[10]], labels=gd_labels))

    p_gba, b_gba = make_equirect_proj(111.8, 115.6, 21.7, 24.1, (88, 108, 1010, 635))
    add_sheet(c4, "省市专版", "20_粤港澳大湾区核心区放大白底图.svg", "20",
              "粤港澳大湾区核心区放大白底填图（珠江口城市与产业专题）",
              "高精度珠江口轮廓 · 适合填写顺德家具五镇、港珠澳大桥、深中通道与赤鱲角机场",
              ["精准标出广州、深圳、佛山(顺德)、东莞、珠海、中山、香港、澳门", "标出顺德家具五镇协作圈（龙江/乐从/伦教/勒流/容桂）", "绘出港珠澳大桥、深中通道、虎门大桥跨珠江口通道网", "标出香港太平山半山高级住宅区与赤鱲角人工填海机场"],
              render_rect_map(gd_feats, p_gba, b_gba, [112, 113, 114, 115], [22, 23, 24],
                              [(23.43, "北回归线")], "clipGBA", 1.25, show_rivers_proj=[CHINA_RIVERS[10]], labels=gd_labels))

    p_cq, b_cq = make_equirect_proj(105.1, 110.3, 28.0, 32.3, (88, 108, 1010, 635))
    add_sheet(c4, "省市专版", "21_重庆市38区县空白填图_人口与工业叠加专版.svg", "21",
              "重庆市 38 区县空白填图（山地河谷 · 人口分布 × 工业布局专题）",
              "真实官方 38 区县边界 · 含 30°N / 106°E–110°E 经纬网与长江/嘉陵江底线",
              ["标出主城核心区（渝中/江北/南岸/沙坪坝/九龙坡/渝北两江新区）", "用不同阴影叠绘重庆人口稠密区与汽车/电子制造工业走廊", "描出长江与嘉陵江在朝天门(106.55°E,29.56°N)交汇及三峡巫山段", "分析平行岭谷山地地形如何塑造重庆“多中心组团式”空间结构"],
              render_rect_map(cq_feats, p_cq, b_cq, [106, 107, 108, 109, 110], [29, 30, 31, 32],
                              [(30.0, "30°N")], "clipCQ", 1.15, show_rivers_proj=[CHINA_RIVERS[0], CHINA_RIVERS[3]], labels=cq_labels))

    p_jjj, b_jjj = make_albers_china_proj((113.0, 120.2), (35.8, 42.8), (75, 128, 495, 600))
    p_yrd, b_yrd = make_albers_china_proj((114.8, 123.0), (27.0, 35.3), (635, 128, 495, 600))
    dual_22 = (
        '<text x="322" y="110" text-anchor="middle" font-size="14" font-weight="700" fill="#0f172a">左图：京津冀城市群与渤海湾</text>'
        + render_rect_map(china_jjj, p_jjj, b_jjj, [114, 116, 118, 120], [36, 38, 40, 42], [(40.0, "40°N")], "clipJJJ", 1.2, labels=CHINA_ANSWER_LABELS)
        + '<text x="882" y="110" text-anchor="middle" font-size="14" font-weight="700" fill="#0f172a">右图：长三角城市群（沪苏浙皖）</text>'
        + render_rect_map(china_yrd, p_yrd, b_yrd, [116, 118, 120, 122], [28, 30, 32, 34], [(30.0, "30°N")], "clipYRD", 1.2, show_rivers_proj=[CHINA_RIVERS[0]], labels=CHINA_ANSWER_LABELS)
    )
    add_sheet(c4, "省市专版", "22_京津冀与长三角城市群双联白底图.svg", "22",
              "中国两大核心城市群：京津冀 & 长三角双联空白填图",
              "对比首都副中心疏解/曹妃甸海港转型 vs 长江口崇明岛/陆家嘴/兰溪诸葛村",
              ["左图标出北京(通州副中心)、雄安新区、天津(长芦盐场)、曹妃甸(首钢)", "左图画出南水北调中线进京路径与太行山/燕山屏障", "右图标出上海(陆家嘴/崇明岛)、南京、杭州、苏州、合肥与盐城海水稻", "右图对比 1985–2020 长三角城镇化空间连绵扩张特征"],
              dual_22)

    # === CATEGORY 5: 高考高频地理原理空白示意图与答题模板 (23 - 26) ===
    c5 = "05_高考高频原理空白图与标准答题纸"
    add_sheet(c5, "原理与模板", "23_地球运动光照_极地俯视_轨道_24时区空白模板.svg", "23",
              "地球运动光照判读 × 公转轨道 × 24时区数轴 4合1 空白默写卷",
              "覆盖侧视光照、极点俯视、二分二至公转轨道与区时换算全部高频作图题",
              ["在图①绘制夏至/冬至晨昏线并斜线涂黑夜半球", "在图②标出自转方向、0°/180°经线与地方时 6/12/18/0 时", "在图③标出春分/夏至/秋分/冬至与近日点/远日点公转速度", "在图④用数轴演练北京(东8区)与纽约(西5区)/伦敦区时换算"],
              build_template_earth_motion())

    add_sheet(c5, "原理与模板", "24_全球三圈环流_热力环流等压面_冬夏季风空白模板.svg", "24",
              "三圈环流七带六风 × 热力环流等压面 × 冬夏季风 3合1 空白模板",
              "专供反复手绘大气环流箭头的无底色省墨默写纸",
              ["在图①标出七大气压带（标注高/低压及热力/动力成因）与六风带", "在图②画出海陆风/城市热岛环流箭头及“高压上凸低压下凹”等压面", "在图③默写 1月亚洲高压(1036hPa)/7月印度低压(996hPa)及风向成因", "默写北印度洋“冬逆夏顺”季风洋流规律"],
              build_template_circulation())

    add_sheet(c5, "原理与模板", "25_等高线地形剖面网格与12个月气候柱折图空白答题纸.svg", "25",
              "等高线剖面练习 × 标准剖面网格 × 气温降水柱折图 3合1 答题纸",
              "可直接剪裁或整页打印练习手绘地形剖面图与气候统计图",
              ["在图①判读山顶、鞍部、山脊、山谷、陡崖并计算 AB 相对高差", "在图②精确投影描点画出 A→B 地形剖面曲线并做通视判读", "在图③自选1种典型气候（如罗马/开普敦/孟买）手绘温降柱折图", "填写“以温定带 → 以水定型”三步判读结论"],
              build_template_contour_climo())

    add_sheet(c5, "原理与模板", "26_理想大陆气候模式图_地质构造_土壤剖面空白默写单.svg", "26",
              "北半球理想大陆模式图 × 地质构造手绘框 × 土壤剖面 3合1 默写单",
              "打通气候带、自然带、褶皱断层与 O/A/E/B/C/R 六层土壤核心默写",
              ["在图①完整填出北半球 0°–90°N 大陆西岸/内部/东岸气候与自然带", "在图①左侧画出中低纬/中高纬寒暖流并说明对气候的增减温湿作用", "在图②手绘“背斜成谷、向斜成山”及“地垒断块山/地堑谷地”", "在图③填出 O/A/E/B/C/R 名称并对比东北黑土与广东红壤差异"],
              build_template_ideal_continent_soil())

    # === CATEGORY 6: 跨洲专题与多图同页对比白底包 (27 - 32) ===
    c6 = "06_跨洲专题与多图同页对比白底包"
    WORLD_MTN_LINES = [
        ([(79, 31.5), (86.9, 28.0), (95.2, 29.0)], 'stroke="#0f172a" stroke-width="2.2"'),
        ([(74, 42.2), (85, 43.5), (94, 43.0)], 'stroke="#0f172a" stroke-width="2.0"'),
        ([(77, 36.0), (84, 36.8), (95, 36.2)], 'stroke="#0f172a" stroke-width="2.0"'),
        ([(65, 67), (60, 60), (58, 52)], 'stroke="#0f172a" stroke-width="1.9"'),
        ([(123.5, 52.5), (120.5, 47.5), (118, 43.5)], 'stroke="#0f172a" stroke-width="1.9"'),
        ([(6.5, 44.5), (10, 46.5), (15, 47.2)], 'stroke="#0f172a" stroke-width="2.2"'),
        ([(19, 69), (13, 64), (7.5, 59.5)], 'stroke="#0f172a" stroke-width="2.0"'),
        ([(-1.5, 43.0), (3.0, 42.4)], 'stroke="#0f172a" stroke-width="1.8"'),
        ([(-7.5, 31.5), (-2.0, 34.5), (6.5, 36.5)], 'stroke="#0f172a" stroke-width="2.0"'),
        ([(40, 9), (36, 0), (34, -8), (35, -15)], 'stroke="#0f172a" stroke-width="2.0" stroke-dasharray="5 3"'),
        ([(30.5, -26.5), (29.2, -29.5), (27.5, -32.0)], 'stroke="#0f172a" stroke-width="1.9"'),
        ([(-128, 60), (-116, 51), (-109, 42), (-106, 35)], 'stroke="#0f172a" stroke-width="2.2"'),
        ([(-71, 44), (-78, 39), (-84, 34.5)], 'stroke="#0f172a" stroke-width="1.9"'),
        ([(-75, 8), (-78.5, -2), (-70, -16), (-70, -33), (-73, -50)], 'stroke="#0f172a" stroke-width="2.3"'),
        ([(145, -16), (151, -26), (148.5, -36)], 'stroke="#0f172a" stroke-width="2.1"'),
    ]

    def build_grid_body(cells, cols, rows):
        left_x, top_y, area_w, area_h = 46, 98, 1118, 658
        cw = area_w / cols
        ch = area_h / rows
        parts = []
        for idx, cell in enumerate(cells):
            r = idx // cols
            c = idx % cols
            bx = left_x + c * cw
            by = top_y + r * ch
            title_c, feats_c, bnds, lons, lats, wrap_c, rivs, ex_lines, lbls_c = cell
            pr, fb = make_equirect_proj(bnds[0], bnds[1], bnds[2], bnds[3], (bx + 28, by + 36, cw - 36, ch - 44), wrap_center=wrap_c)
            ox, oy, dw, dh = fb
            parts.append(f'<text x="{ox + dw/2:.1f}" y="{oy - 20:.1f}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">{escape(title_c)}</text>')
            parts.append(render_rect_map(feats_c, pr, fb, lons, lats, [], f"clipG_{idx}_{int(bx)}", 0.85,
                                         extra_lines=ex_lines, labels=lbls_c, wrap_center=wrap_c, stride=2 if feats_c is china_feats else 1,
                                         show_rivers_proj=rivs))
        return "\n".join(parts)

    # 27 Six Continents Major Mountains Thematic Comparison (2x3)
    add_sheet(c6, "跨洲专题对比", "27_世界六大洲核心山脉专题对比白底图_六宫格.svg", "27",
              "世界六大洲核心山脉专题对比白底图（六宫格同页总览）",
              "按大洲截块并附真实山脉走势线，对比山脉走向、板块成因与地形雨影效应",
              ["在各洲填出山脉名称及板块碰撞/张裂成因", "对比欧洲东西向阿尔卑斯 vs 北美南北向落基山对西风的阻挡差异", "标出喜马拉雅(亚)、安第斯(南美)与大分水岭(大洋洲)迎/背风坡降水反差", "标出非洲东非大裂谷生长边界雏形与阿特拉斯山"],
              build_grid_body([
                  ("① 亚洲（喜马拉雅/天山/昆仑/乌拉尔）", world_feats, (26, 154, -10, 75), [40, 80, 120], [0, 30, 60], None, WORLD_RIVERS, WORLD_MTN_LINES, WORLD_ANSWER_LABELS),
                  ("② 欧洲（阿尔卑斯/斯堪的纳维亚/比利牛斯）", world_feats, (-12, 62, 34, 72), [0, 20, 40], [40, 55, 70], None, WORLD_RIVERS, WORLD_MTN_LINES, WORLD_ANSWER_LABELS),
                  ("③ 非洲（阿特拉斯/东非裂谷/德拉肯斯）", world_feats, (-20, 54, -36, 38), [0, 20, 40], [-30, 0, 30], None, WORLD_RIVERS, WORLD_MTN_LINES, WORLD_ANSWER_LABELS),
                  ("④ 北美洲（落基山/海岸山/阿巴拉契亚）", world_feats, (-165, -52, 10, 74), [-140, -100, -60], [20, 40, 60], None, WORLD_RIVERS, WORLD_MTN_LINES, WORLD_ANSWER_LABELS),
                  ("⑤ 南美洲（世界最长安第斯山/巴西高原）", world_feats, (-84, -34, -56, 14), [-80, -60, -40], [-45, -15, 0], None, WORLD_RIVERS, WORLD_MTN_LINES, WORLD_ANSWER_LABELS),
                  ("⑥ 大洋洲（大分水岭/新西兰南阿尔卑斯）", world_feats, (110, 180, -48, -8), [120, 140, 160], [-40, -25, -15], None, WORLD_RIVERS, WORLD_MTN_LINES, WORLD_ANSWER_LABELS),
              ], 3, 2))

    # 28 Six World Strategic Straits One-Page Grid (2x3)
    add_sheet(c6, "跨洲专题对比", "28_世界六大战略海峡与运河一页对比图_六宫格.svg", "28",
              "世界六大战略咽喉海峡与运河一页速查对比图（六宫格）",
              "马六甲 · 霍尔木兹 · 苏伊士/曼德 · 直布罗陀 · 巴拿马 · 白令海峡 一页对比",
              ["圈出六大海峡/运河精确位置并标注沟通的两大海域", "标出直布罗陀海峡表层流入、底层流出密度流方向", "串联波斯湾→霍尔木兹→曼德→苏伊士石油海运生命线", "标注白令海峡的亚美分界线与 180° 国际日界线"],
              build_grid_body([
                  ("① 马六甲海峡（太平洋↔印度洋）", world_feats, (93, 126, -10, 22), [100, 110, 120], [0, 10, 20], None, WORLD_RIVERS, None, WORLD_ANSWER_LABELS),
                  ("② 霍尔木兹海峡（世界油阀）", world_feats, (44, 64, 18, 34), [45, 55, 60], [20, 25, 30], None, WORLD_RIVERS, None, WORLD_ANSWER_LABELS),
                  ("③ 苏伊士运河 & 曼德海峡", world_feats, (28, 52, 10, 36), [30, 40, 50], [15, 25, 35], None, WORLD_RIVERS, None, WORLD_ANSWER_LABELS),
                  ("④ 直布罗陀海峡（经典密度流）", world_feats, (-12, 22, 30, 48), [-10, 0, 10, 20], [35, 40, 45], None, None, None, WORLD_ANSWER_LABELS),
                  ("⑤ 巴拿马运河（南北美分界）", world_feats, (-100, -64, 4, 26), [-90, -80, -70], [10, 20], None, None, None, WORLD_ANSWER_LABELS),
                  ("⑥ 白令海峡（180°日界线）", world_feats, (148, 222, 52, 74), [160, 180, 200], [55, 65], 180.0, None, None, WORLD_ANSWER_LABELS),
              ], 3, 2))

    # 29 Four Great World Rivers Comparison (2x2)
    add_sheet(c6, "跨洲专题对比", "29_世界四大母亲河流域水文对比图_四宫格.svg", "29",
              "世界四大母亲河流域水文与农业专题对比图（四宫格）",
              "尼罗河 · 亚马孙河 · 密西西比河 · 莱茵-多瑙河 同页对比径流/航运/农业",
              ["描粗四大河干支流并标注入海域与流经核心气候区", "对比尼罗河定期泛滥(热草) vs 莱茵河全年稳定(温海)", "标出密西西比商品谷物带与莱茵河鲁尔工业区", "简析亚马孙河流量世界最大但航运价值偏低的原因"],
              build_grid_body([
                  ("① 尼罗河流域（6670km · 绿洲长绒棉）", world_feats, (-16, 44, -4, 36), [0, 20, 40], [0, 15, 30], None, WORLD_RIVERS, None, WORLD_ANSWER_LABELS),
                  ("② 亚马孙河流域（径流量世界最大）", world_feats, (-80, -34, -26, 8), [-70, -50], [-20, -10, 0], None, WORLD_RIVERS, WORLD_MTN_LINES, WORLD_ANSWER_LABELS),
                  ("③ 密西西比河与五大湖黄金航运", world_feats, (-125, -66, 24, 51), [-110, -90, -70], [30, 40, 50], None, WORLD_RIVERS, WORLD_MTN_LINES, WORLD_ANSWER_LABELS),
                  ("④ 莱茵河·多瑙河（西欧/中欧水道）", world_feats, (0, 32, 42, 56), [5, 15, 25], [45, 50, 55], None, WORLD_RIVERS, WORLD_MTN_LINES, WORLD_ANSWER_LABELS),
              ], 2, 2))

    # 30 China Four Industrial Bases Comparison (2x2)
    add_sheet(c6, "跨洲专题对比", "30_中国四大工业基地同页对比白底图_四宫格.svg", "30",
              "中国四大工业基地同页精细对比白底图（四宫格）",
              "辽中南 · 京津唐 · 长三角 · 珠三角（粤港澳大湾区）真实省市矢量对比",
              ["标出四大工业基地核心城市、海港及矿产/能源依托", "对比辽中南传统重工业转型 vs 珠三角外向轻型科创升级", "标出曹妃甸首钢、顺德家具五镇、上海陆家嘴/崇明岛", "对比各基地面临的水资源/能源瓶颈与国家跨区调配工程"],
              build_grid_body([
                  ("① 辽中南重工业基地（鞍本铁/大庆油）", china_feats, (116, 136, 38, 54), [120, 125, 130], [40, 45, 50], None, CHINA_RIVERS, None, CHINA_ANSWER_LABELS),
                  ("② 京津唐工业基地（曹妃甸/雄安/长芦）", china_feats, (112, 122, 35, 43), [114, 116, 118, 120], [36, 38, 40, 42], None, CHINA_RIVERS, None, CHINA_ANSWER_LABELS),
                  ("③ 长三角综合基地（沪苏浙皖/盐城）", china_feats, (114, 123.5, 27, 35.5), [116, 118, 120, 122], [28, 30, 32, 34], None, CHINA_RIVERS, None, CHINA_ANSWER_LABELS),
                  ("④ 珠三角与大湾区（广深佛莞港澳）", gd_feats, (111.6, 115.6, 21.6, 24.3), [112, 113, 114, 115], [22, 23, 24], None, [CHINA_RIVERS[10]], None, gd_labels),
              ], 2, 2))

    # 31 23.5°N Contrast: Sahara Desert vs South China Oasis (1x2)
    add_sheet(c6, "跨洲专题对比", "31_北回归线同纬度反差_撒哈拉vs华南对比图.svg", "31",
              "北回归线同纬度反差专题：撒哈拉荒漠 vs 中国华南绿洲（左右对比）",
              "23°26′N 同纬度海陆热力性质差异 × 副高下沉与季风润泽经典对比页",
              ["在左右两图中用红笔描粗 23°26′N 北回归线", "左图标出北副热带高压、东北信风与加那利寒流", "右图标出东南/西南夏季风与回归线穿过的滇桂粤台四省", "写出“同处北回归线、自然带截然相反”的高考四步因果链"],
              build_grid_body([
                  ("左图：北非撒哈拉热带沙漠（副高+信风）", world_feats, (-16, 44, 4, 36), [-10, 0, 10, 20, 30, 40], [10, 20, 30], None, WORLD_RIVERS, None, WORLD_ANSWER_LABELS),
                  ("右图：中国华南回归线绿洲（夏季风润泽）", china_feats, (98, 124, 18, 29), [100, 105, 110, 115, 120], [20, 25], None, CHINA_RIVERS, None, CHINA_ANSWER_LABELS),
              ], 2, 1))

    # 32 Four World Fisheries Comparison (2x2)
    add_sheet(c6, "跨洲专题对比", "32_世界四大渔场形成机理同页对比图_四宫格.svg", "32",
              "世界四大渔场形成机理同页对比白底图（四宫格）",
              "北海道 · 北海 · 纽芬兰（寒暖流交汇） vs 秘鲁（离岸信风上升补偿流）",
              ["用红蓝双色笔在四格内分别画出暖流与寒流方向箭头", "重点标注秘鲁渔场“东南信风离岸风 → 冷水上泛”独特成因", "在纽芬兰格内标注拉布拉多寒流携带冰山南下与多海雾", "简述厄尔尼诺年份右下角秘鲁渔场的生态连锁反应"],
              build_grid_body([
                  ("① 北海道渔场（日本暖流 × 千岛寒流）", world_feats, (124, 152, 30, 48), [130, 140, 150], [35, 40, 45], None, None, None, WORLD_ANSWER_LABELS),
                  ("② 北海渔场（北大西洋暖流 × 极地冷水）", world_feats, (-11, 14, 46, 62), [-10, 0, 10], [50, 55, 60], None, WORLD_RIVERS, None, WORLD_ANSWER_LABELS),
                  ("③ 纽芬兰渔场（墨西哥湾暖流 × 拉布拉多寒流）", world_feats, (-74, -44, 38, 56), [-70, -60, -50], [40, 45, 50], None, None, None, WORLD_ANSWER_LABELS),
                  ("④ 秘鲁渔场（离岸信风上升补偿流）", world_feats, (-86, -64, -30, 4), [-80, -70], [-25, -15, -5], None, None, WORLD_MTN_LINES, WORLD_ANSWER_LABELS),
              ], 2, 2))

    # Save manifest JSON for GeoLab web module!
    (WEB_ASSETS_DIR / "manifest.json").write_text(json.dumps(sheets, ensure_ascii=False, indent=2), encoding="utf-8")

    # Build All-in-One A4 Printable Booklet HTML (00_一键打印A4全套白底填图手册.html)
    pages_html = []
    for s in sheets:
        rel_svg = f"./{s['cat_dir']}/{s['filename']}"
        svg_inline = (OUT_PACK_DIR / s["cat_dir"] / s["filename"]).read_text(encoding="utf-8")
        pages_html.append(f'''
  <section class="print-page" data-cat="{escape(s['category'])}">
    {svg_inline}
  </section>''')

    booklet_html = f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8"/>
  <title>高中地理白底填图与高考打印素材包（26套A4全集）</title>
  <style>
    @page {{ size: A4 landscape; margin: 6mm; }}
    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    body {{ font-family: "Microsoft YaHei", "PingFang SC", sans-serif; background: #e2e8f0; color: #0f172a; }}
    .toolbar {{
      position: sticky; top: 0; z-index: 100; background: #0f172a; color: #f8fafc;
      padding: 12px 20px; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
      box-shadow: 0 4px 16px rgba(0,0,0,0.2);
    }}
    .toolbar h1 {{ font-size: 16px; }}
    .btns {{ display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }}
    .btn {{
      border: 1px solid #475569; background: #1e293b; color: #f8fafc; padding: 6px 12px; border-radius: 8px;
      cursor: pointer; font-size: 12.5px; font-weight: 600;
    }}
    .btn.active, .btn.primary {{ background: #0284c7; border-color: #38bdf8; }}
    .pages {{ padding: 18px; display: flex; flex-direction: column; align-items: center; gap: 18px; }}
    .print-page {{
      width: 285mm; background: #ffffff; box-shadow: 0 6px 24px rgba(15,23,42,0.14);
      page-break-after: always; break-after: page;
    }}
    .print-page svg {{ width: 100%; height: auto; display: block; }}
    body.hide-grat .layer-graticule, body.hide-grat .layer-ticks {{ display: none; }}
    body.hide-rivers .layer-rivers {{ display: none; }}
    body.hide-footer .print-footer {{ display: none; }}
    body.asset-mode .print-header, body.asset-mode .print-footer {{ display: none; }}
    body.show-answers .layer-answer-labels {{ display: inline !important; }}
    @media print {{
      body {{ background: #ffffff; }}
      .toolbar {{ display: none !important; }}
      .pages {{ padding: 0; gap: 0; }}
      .print-page {{ width: 100%; box-shadow: none; margin: 0; }}
    }}
  </style>
</head>
<body>
  <div class="toolbar">
    <h1>🖨️ 高中地理白底填图与高考打印素材包（全 {len(sheets)} 套 A4 横版省墨线稿）</h1>
    <div class="btns">
      <button class="btn active" onclick="filterCat('ALL', this)">全部 {len(sheets)} 套</button>
      <button class="btn" onclick="filterCat('跨洲专题对比', this)">跨洲专题对比 (6)</button>
      <button class="btn" onclick="filterCat('世界与半球', this)">世界与半球 (6)</button>
      <button class="btn" onclick="filterCat('世界海峡与热点', this)">世界海峡 (6)</button>
      <button class="btn" onclick="filterCat('中国地理全图', this)">中国全图 (3)</button>
      <button class="btn" onclick="filterCat('中国地理分区', this)">中国分区 (3)</button>
      <button class="btn" onclick="filterCat('省市专版', this)">广东/重庆/城市群 (4)</button>
      <button class="btn" onclick="filterCat('原理与模板', this)">原理答题纸 (4)</button>
      <label style="font-size:12px;margin-left:8px"><input type="checkbox" checked onchange="document.body.classList.toggle('hide-grat', !this.checked)"/> 经纬网</label>
      <label style="font-size:12px"><input type="checkbox" checked onchange="document.body.classList.toggle('hide-rivers', !this.checked)"/> 精细河网</label>
      <label style="font-size:12px"><input type="checkbox" onchange="document.body.classList.toggle('asset-mode', this.checked)"/> 纯净素材模式(去抬头页脚)</label>
      <label style="font-size:12px"><input type="checkbox" onchange="document.body.classList.toggle('show-answers', this.checked)"/> 显示参考地名(教师答案卷)</label>
      <button class="btn primary" onclick="window.print()">🖨️ 一键打印 / 导出 PDF</button>
    </div>
  </div>
  <div class="pages">
    {''.join(pages_html)}
  </div>
  <script>
    function filterCat(cat, btn) {{
      document.querySelectorAll('.toolbar .btn:not(.primary)').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.print-page').forEach(el => {{
        el.style.display = (cat === 'ALL' || el.dataset.cat === cat) ? 'block' : 'none';
      }});
    }}
  </script>
</body>
</html>'''
    (OUT_PACK_DIR / "00_一键打印A4全套白底填图手册.html").write_text(booklet_html, encoding="utf-8")

    # Build Student Worksheet Directory & Quick-Check Guide Markdown
    md_lines = [
        "# 🖨️ 高中地理白底填图与高考打印素材包（26套全集使用指南）",
        "",
        "> **适用人群**：高中地理（尤其广东新高考）学生日常默写刷图、教师课堂印发小测、iPad GoodNotes/Notability 手写填图。",
        "> **核心特性**：100% 真实官方地理投影与国界/省界/地市/区县矢量线稿（非粗糙几何块），纯白底黑线极度省墨，无限放大不失真。",
        "",
        "## 一、怎么用最方便？",
        "1. **整本或按分类一键打印 / 存 PDF（支持学生空白卷 ↔ 教师答案卷一键切换！）**：直接双击打开 `00_一键打印A4全套白底填图手册.html` → 顶部筛选分类（可自由勾选经纬网、16条中国/12条世界精细河网、或开启 **「显示参考地名(教师答案卷)」**）→ 点 **「🖨️ 一键打印 / 导出 PDF」**（A4 横版自动分页！）。",
        "2. **插入 Word 试卷 / PPT 课件 / iPad 手写**：直接从下方 5 个分类文件夹里拖出对应的 `.svg` 矢量图（Word/PowerPoint 均原生支持无损插入 SVG），或在 GeoLab 工作台「🖨️ 白底地图打印包」中自由开关经纬网/河网/参考地名并一键导出 300-DPI 高清白底 PNG。",
        "",
        "## 二、全套 26 张素材总目录与默写清单",
        "",
        "| 编号 | 分类 | 素材名称 | 核心高考填图任务 |",
        "| :---: | :--- | :--- | :--- |",
    ]
    for s in sheets:
        md_lines.append(f"| **{s['no']}** | {s['category']} | `{s['cat_dir']}/{s['filename']}` | {'；'.join(s['tasks'][:2])} |")
    (OUT_PACK_DIR / "00_使用说明与26套填图清单.md").write_text("\n".join(md_lines), encoding="utf-8")

    # Pack into ZIP archive for one-click sharing!
    if ZIP_PATH.exists():
        ZIP_PATH.unlink()
    with zipfile.ZipFile(ZIP_PATH, "w", zipfile.ZIP_DEFLATED) as zf:
        for file_path in sorted(OUT_PACK_DIR.rglob("*")):
            if file_path.is_file():
                zf.write(file_path, arcname=file_path.relative_to(OUT_PACK_DIR.parent))

    print(f"SUCCESS: Generated {len(sheets)} blank white SVG maps -> {OUT_PACK_DIR}")
    print(f"BOOKLET: {OUT_PACK_DIR / '00_一键打印A4全套白底填图手册.html'}")
    print(f"ZIP:     {ZIP_PATH} ({ZIP_PATH.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
