from pathlib import Path
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

# Brand Palette (Busa Gonofaa / Gadaa)
EMERALD = RGBColor(0x0D, 0x6B, 0x3E)
DARK_GREEN = RGBColor(0x06, 0x4E, 0x3B)
GADAA_RED = RGBColor(0xDC, 0x26, 0x26)
CHARCOAL = RGBColor(0x11, 0x18, 0x27)
SLATE_DARK = RGBColor(0x1E, 0x29, 0x3B)
SLATE_TEXT = RGBColor(0x33, 0x41, 0x55)
SLATE_MUTED = RGBColor(0x64, 0x74, 0x8B)
BG_LIGHT = RGBColor(0xF8, 0xFA, 0xFC)
CARD_BORDER = RGBColor(0xCB, 0xD5, 0xE1)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
GOLD = RGBColor(0xD9, 0x77, 0x06)
PURPLE = RGBColor(0x6D, 0x28, 0xD9)

TOTAL_SLIDES = 30

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
BLANK_LAYOUT = prs.slide_layouts[6]


def set_bg(slide, color):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_header(slide, title, subtitle, page_num):
    for i, col in enumerate([EMERALD, GADAA_RED, CHARCOAL]):
        bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(i * 4.444), Inches(0), Inches(4.445), Inches(0.1))
        bar.fill.solid()
        bar.fill.fore_color.rgb = col
        bar.line.fill.background()

    tb = slide.shapes.add_textbox(Inches(0.6), Inches(0.26), Inches(11.6), Inches(0.5))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(23)
    p.font.bold = True
    p.font.color.rgb = CHARCOAL

    sb = slide.shapes.add_textbox(Inches(0.6), Inches(0.78), Inches(11.6), Inches(0.32))
    sf = sb.text_frame
    sf.word_wrap = True
    sp = sf.paragraphs[0]
    sp.text = subtitle
    sp.font.size = Pt(11.5)
    sp.font.color.rgb = SLATE_MUTED

    line = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.6), Inches(1.14), Inches(12.133), Inches(0.02))
    line.fill.solid()
    line.fill.fore_color.rgb = CARD_BORDER
    line.line.fill.background()

    ft = slide.shapes.add_textbox(Inches(0.6), Inches(7.12), Inches(10.5), Inches(0.25))
    fp = ft.text_frame.paragraphs[0]
    fp.text = "Buusaa Gonofaa Oromiyaa · 6-Cluster DRM, Sovereign Food Reserves & Mutual Solidarity Platform"
    fp.font.size = Pt(9)
    fp.font.color.rgb = SLATE_MUTED

    pg = slide.shapes.add_textbox(Inches(11.8), Inches(7.12), Inches(0.933), Inches(0.25))
    pp = pg.text_frame.paragraphs[0]
    pp.text = f"{page_num} / {TOTAL_SLIDES}"
    pp.alignment = PP_ALIGN.RIGHT
    pp.font.size = Pt(9)
    pp.font.bold = True
    pp.font.color.rgb = EMERALD


def add_card(slide, left, top, width, height, title, bullets, accent=EMERALD, bg_color=WHITE):
    box = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height))
    box.fill.solid()
    box.fill.fore_color.rgb = bg_color
    box.line.color.rgb = CARD_BORDER
    box.line.width = Pt(1)
    box.adjustments[0] = 0.03

    strip = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(left + 0.15), Inches(top + 0.12), Inches(0.55), Inches(0.06))
    strip.fill.solid()
    strip.fill.fore_color.rgb = accent
    strip.line.fill.background()

    tb = slide.shapes.add_textbox(Inches(left + 0.15), Inches(top + 0.22), Inches(width - 0.3), Inches(height - 0.3))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(12.5)
    p.font.bold = True
    p.font.color.rgb = CHARCOAL
    p.space_after = Pt(5)

    for b in bullets:
        bp = tf.add_paragraph()
        bp.text = f"• {b}"
        bp.font.size = Pt(10.2)
        bp.font.color.rgb = SLATE_TEXT
        bp.space_after = Pt(3)


def add_table(slide, left, top, width, height, headers, rows, col_widths=None, header_bg=EMERALD):
    table_shape = slide.shapes.add_table(len(rows) + 1, len(headers), Inches(left), Inches(top), Inches(width), Inches(height))
    table = table_shape.table
    if col_widths:
        for idx, cw in enumerate(col_widths):
            table.columns[idx].width = Inches(cw)

    for c_idx, h in enumerate(headers):
        cell = table.cell(0, c_idx)
        cell.fill.solid()
        cell.fill.fore_color.rgb = header_bg
        cell.vertical_anchor = MSO_ANCHOR.MIDDLE
        p = cell.text_frame.paragraphs[0]
        p.text = h
        p.font.size = Pt(10)
        p.font.bold = True
        p.font.color.rgb = WHITE

    for r_idx, row in enumerate(rows):
        row_bg = WHITE if r_idx % 2 == 0 else RGBColor(0xF1, 0xF5, 0xF9)
        for c_idx, val in enumerate(row):
            cell = table.cell(r_idx + 1, c_idx)
            cell.fill.solid()
            cell.fill.fore_color.rgb = row_bg
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE
            p = cell.text_frame.paragraphs[0]
            p.text = val
            p.font.size = Pt(9.2)
            p.font.color.rgb = CHARCOAL if c_idx == 0 else SLATE_TEXT
            if c_idx == 0:
                p.font.bold = True


def add_notes(slide, text):
    slide.notes_slide.notes_text_frame.text = text


def new_std_slide(title, subtitle, page_num, notes):
    s = prs.slides.add_slide(BLANK_LAYOUT)
    set_bg(s, BG_LIGHT)
    add_header(s, title, subtitle, page_num)
    add_notes(s, notes)
    return s


# ==============================================================================
# SLIDE 1: TITLE SLIDE
# ==============================================================================
s1 = prs.slides.add_slide(BLANK_LAYOUT)
set_bg(s1, CHARCOAL)
for idx, col in enumerate([EMERALD, GADAA_RED, GOLD]):
    band = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.45 + idx * 0.16), Inches(0.8), Inches(0.1), Inches(5.9))
    band.fill.solid()
    band.fill.fore_color.rgb = col
    band.line.fill.background()

tb1 = s1.shapes.add_textbox(Inches(1.15), Inches(1.25), Inches(11.3), Inches(1.8))
tf1 = tb1.text_frame
tf1.word_wrap = True
p = tf1.paragraphs[0]
p.text = "BUUSAA GONOFAA OROMIYAA"
p.font.size = Pt(42)
p.font.bold = True
p.font.color.rgb = WHITE

p2 = tf1.add_paragraph()
p2.text = "6-Cluster Disaster Risk Management, Sovereign Food Reserves & Mutual Solidarity Platform"
p2.font.size = Pt(20)
p2.font.bold = True
p2.font.color.rgb = RGBColor(0x34, 0xD3, 0x99)
p2.space_before = Pt(12)

tb2 = s1.shapes.add_textbox(Inches(1.15), Inches(3.55), Inches(11.2), Inches(1.6))
tf2 = tb2.text_frame
tf2.word_wrap = True
p3 = tf2.paragraphs[0]
p3.text = "Comprehensive 30-Slide System Blueprint: Every Module, Action, Activity & Security Control"
p3.font.size = Pt(16)
p3.font.color.rgb = RGBColor(0xE2, 0xE8, 0xF0)

p4 = tf2.add_paragraph()
p4.text = (
    "Proclamation 244/2014 · Regulation 235/2015 · September 2026 Caffee Restructuring\n"
    "Full-Stack Coverage: Citizen PWA · Offline IndexedDB · 9 Vercel Serverless APIs · Supabase PostGIS"
)
p4.font.size = Pt(12.5)
p4.font.color.rgb = RGBColor(0x94, 0xA3, 0xB8)
p4.space_before = Pt(10)

for i, (k, v) in enumerate([
    ("6 Clusters", "CL-01 to CL-06"),
    ("21 Legacy Zones", "GIS Dual-Tagging"),
    ("6 Mana Kuusaa", "1.795M Qtl Grain"),
    ("3 Languages", "om / en / am"),
    ("Zero-Vuln API", "CSP & HMAC Auth"),
]):
    cx = 1.15 + i * 2.25
    card = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(cx), Inches(5.6), Inches(2.08), Inches(1.05))
    card.fill.solid()
    card.fill.fore_color.rgb = SLATE_DARK
    card.line.color.rgb = EMERALD
    card.line.width = Pt(1.2)
    ctf = card.text_frame
    ctf.word_wrap = True
    cp1 = ctf.paragraphs[0]
    cp1.text = k
    cp1.font.size = Pt(13)
    cp1.font.bold = True
    cp1.font.color.rgb = WHITE
    cp1.alignment = PP_ALIGN.CENTER
    cp2 = ctf.add_paragraph()
    cp2.text = v
    cp2.font.size = Pt(9.5)
    cp2.font.color.rgb = RGBColor(0x34, 0xD3, 0x99)
    cp2.alignment = PP_ALIGN.CENTER
add_notes(s1, "Title slide for the 30-slide comprehensive presentation of Buusaa Gonofaa Oromiyaa.")


# ==============================================================================
# SLIDE 2: PRESENTATION ROADMAP (TABLE OF CONTENTS)
# ==============================================================================
s2 = new_std_slide(
    "Presentation Roadmap (30-Slide Master Index)",
    "Structured end-to-end walkthrough of governance, engineering, user actions, staff workflows, and cybersecurity",
    2,
    "Provides an overview of the 6 sections across 30 slides.",
)
add_card(s2, 0.6, 1.4, 3.85, 2.55, "Part I: Mandate & Clusters (Slides 3–9)", [
    "Proclamation 244/2014 & Reg. 235/2015",
    "Platform KPIs & 6-Cluster Map Overview",
    "Deep-Dives: CL-01 to CL-06 & 4 Sectors",
], accent=EMERALD)
add_card(s2, 4.74, 1.4, 3.85, 2.55, "Part II: Architecture & Offline (Slides 10–12)", [
    "Full-Stack 4-Layer Architecture",
    "Trilingual PWA (om / en / am)",
    "IndexedDB Persistence & Offline Sync",
], accent=PURPLE)
add_card(s2, 8.88, 1.4, 3.85, 2.55, "Part III: Public & Early Warning (Slides 13–19)", [
    "Home Hero, Oromo Culture & Clearinghouse",
    "Audio/Push Early Warning & SMS Broadcast",
    "Interactive Leaflet GIS & Capital Asset Map",
], accent=GOLD)
add_card(s2, 0.6, 4.2, 3.85, 2.6, "Part IV: Crisis, AI & USSD (Slides 20–22)", [
    "8-Category Field Incident Intake",
    "AI Triage Copilot (/api/ai/triage)",
    "USSD *8181# Simulator & Two-Way Sync",
], accent=GADAA_RED)
add_card(s2, 4.74, 4.2, 3.85, 2.6, "Part V: Gumaata, Hubs & Volunteers (23–28)", [
    "Multi-Currency Gumaata & Chapa/Telebirr",
    "Admin Paid/Not Paid Confirmation & Webhook",
    "Mana Kuusaa Warehouses & Volunteer Registry",
], accent=EMERALD)
add_card(s2, 8.88, 4.2, 3.85, 2.6, "Part VI: RBAC & Security (Slides 29–30)", [
    "5-Tier RBAC Command Center & Audit Trail",
    "Auth, Rate Limiting, CSP & RLS Hardening",
    "9 Serverless APIs & Deployment Runbook",
], accent=CHARCOAL)


# ==============================================================================
# SLIDE 3: LEGAL & STATUTORY FOUNDATION
# ==============================================================================
s3 = new_std_slide(
    "1. Legal & Statutory Foundation",
    "Institutional mandate grounding digital disaster risk management in Oromia regional law",
    3,
    "Explains Proclamation 244/2014, Regulation 235/2015, and the September 2026 Caffee Restructuring.",
)
add_card(s3, 0.6, 1.4, 3.85, 5.4, "Proclamation No. 244/2014", [
    "Establishes Buusaa Gonofaa Oromiyaa as the statutory regional humanitarian & food reserve body.",
    "Codifies indigenous Oromo solidarity (Buusaa Gonofaa, Hirpha, Daboo) into formal law.",
    "Mandates transparent Gumaata resource mobilization and sovereign grain reserves.",
], accent=EMERALD)
add_card(s3, 4.74, 1.4, 3.85, 5.4, "Regulation No. 235/2015", [
    "Defines operational governance, accounting standards, and accountability for cash & in-kind aid.",
    "Establishes quality assurance grading (Grade A) and warehouse ingestion verification rules.",
    "Requires verifiable receipts (QR & SMS) and periodic oversight reporting.",
], accent=GOLD)
add_card(s3, 8.88, 1.4, 3.85, 5.4, "Sept 2026 Caffee Restructuring", [
    "Reorganizes regional administration into 6 Direction-Based Administrative Clusters (CL-01 to CL-06).",
    "Appoints Regional Vice Presidents as Cluster Chief Administrators with 4 unified sector groupings.",
    "Preserves all 21 historical Legacy Zones (legacy_zone_id) for uninterrupted weather & GIS continuity.",
], accent=GADAA_RED)


# ==============================================================================
# SLIDE 4: EXECUTIVE KPIs & PLATFORM SCOPE
# ==============================================================================
s4 = new_std_slide(
    "2. Executive KPIs & System Scope",
    "Scale of regional coverage, logistics capacity, and technical capability across Oromia",
    4,
    "Key quantitative metrics across clusters, warehouses, zones, and serverless endpoints.",
)
add_table(
    s4, 0.6, 1.4, 12.13, 3.5,
    ["Dimension", "Scale / Metric", "Operational Significance"],
    [
        ["Administrative Clusters", "6 Clusters (CL-01 to CL-06)", "Primary routing, RBAC scoping, and regional executive command layer"],
        ["Legacy Zones Preserved", "21 Historical Zones", "Dual-tagged via legacy_zone_id for seamless GIS & census continuity"],
        ["Strategic Food Reserves", "6 Mana Kuusaa Hubs (1,795,000 Qtl)", "Regional grain, medical kits, shelter kits, and livestock holding depots"],
        ["Woredas & Kebeles", "310+ Woredas · 6,500+ Kebeles", "Targeted early warning alerts, offline tablet intake, and field volunteers"],
        ["Languages Supported", "3 Languages (om, en, am)", "Full runtime localization across UI, documents, audio, and SMS alerts"],
        ["Serverless Endpoints", "9 Vercel API Functions", "Auth, AI Triage, SMS Dispatch, Payments (Init/Verify/Confirm/Webhook), USSD, Health"],
    ],
    col_widths=[2.6, 3.1, 6.43],
)
add_card(s4, 0.6, 5.15, 12.13, 1.7, "Core Design Principles", [
    "Zero-Single-Point-of-Failure: Works online via Supabase PostgreSQL/PostGIS and offline via IndexedDB + USSD *8181#.",
    "Radical Financial Transparency: Public ledger visibility paired with strict RBAC admin Paid/Not Paid confirmation and immutable audit trails.",
], accent=EMERALD)


# ==============================================================================
# SLIDE 5: 2026 6-CLUSTER MASTER TABLE
# ==============================================================================
s5 = new_std_slide(
    "3. 2026 6-Cluster Administrative Matrix",
    "Complete operational parameters for CL-01 through CL-06 from clustersData.ts",
    5,
    "Complete table of all 6 clusters, hubs, sub-centers, reserves, and risk statuses.",
)
add_table(
    s5, 0.6, 1.4, 12.13, 5.3,
    ["Code", "Cluster Name (EN)", "Primary Hubs", "Sub-Centers", "Grain (Qtl)", "Risk Level", "Pop. at Risk"],
    [
        ["CL-01", "Central Oromia Cluster", "Shaggar, Adama", "Waliso, Fitche, Ambo", "485,000", "SEVERE", "465,000"],
        ["CL-02", "Southwest Oromia Cluster", "Jimma, Bedele", "Mattu, Agaro", "215,000", "NORMAL", "125,000"],
        ["CL-03", "West Oromia Cluster", "Nekemte, Gimbi", "Dambi Dolo, Shambu", "265,000", "WATCH", "240,000"],
        ["CL-04", "East Oromia Cluster", "Harar, Chiro", "Babile, Mieso", "210,000", "SEVERE", "380,000"],
        ["CL-05", "Southeast Oromia Cluster", "Robe, Shashemene", "Asella, Ginir", "380,000", "WATCH", "210,000"],
        ["CL-06", "South Oromia Cluster", "Yabelo, Nageelle", "Bule Hora, Moyale", "240,000", "CRITICAL", "540,000"],
    ],
    col_widths=[0.85, 2.5, 2.1, 2.35, 1.35, 1.25, 1.73],
)


# ==============================================================================
# SLIDE 6: DEEP DIVE CL-01 & CL-02
# ==============================================================================
s6 = new_std_slide(
    "4. Cluster Deep Dive: CL-01 Central & CL-02 Southwest",
    "Administrative leadership, legacy zones, hubs, and primary hazard profiles",
    6,
    "Detailed breakdown of Central Oromia (CL-01) and Southwest Oromia (CL-02).",
)
add_card(s6, 0.6, 1.4, 5.95, 5.4, "CL-01 · Central Oromia (Giddugaleessa)", [
    "Chief Administrator: Obbo Tasfaayee Tulluu (Regional Deputy President).",
    "Deputies: Dr. Tigist Bacha (Development) & Obbo Dawit Lemma (Peace & Justice).",
    "Primary Hubs: Shaggar & Adama | Sub-Centers: Waliso, Fitche, Ambo.",
    "Legacy Zones: East Shewa, North Shewa, South West Shewa, West Shewa, Finfinnee Special.",
    "Scope: 58 Woredas, 9 City Admins, 1,180 Kebeles, 42,000 mechanized hectares.",
    "Primary Hazard & Assets: Awash River flood defense; 485,000 Qtl grain reserve; 37 active dispatches.",
], accent=EMERALD)
add_card(s6, 6.78, 1.4, 5.95, 5.4, "CL-02 · Southwest Oromia (Kibba-Dhihaa)", [
    "Primary Hubs: Jimma & Bedele | Sub-Centers: Mattu, Agaro.",
    "Legacy Zones: Jimma, Buno Bedele, Ilu Abba Bora.",
    "Hub Warehouse: hub-jimma (32,000 tons capacity, 215,000 Qtl grain, 7,400 medical kits).",
    "Risk Status: NORMAL — preventive monitoring for heavy rainfall, landslides & coffee-belt resilience.",
    "Operations Focus: Agricultural corridor preservation, feeder road stability, and community preparedness.",
], accent=PURPLE)


# ==============================================================================
# SLIDE 7: DEEP DIVE CL-03 & CL-04
# ==============================================================================
s7 = new_std_slide(
    "5. Cluster Deep Dive: CL-03 West & CL-04 East",
    "Rehabilitation, IDP support, and drought/crop-pest defense corridors",
    7,
    "Detailed breakdown of West Oromia (CL-03) and East Oromia (CL-04).",
)
add_card(s7, 0.6, 1.4, 5.95, 5.4, "CL-03 · West Oromia (Dhihaa)", [
    "Primary Hubs: Nekemte & Gimbi | Sub-Centers: Dambi Dolo, Shambu.",
    "Legacy Zones: East Wollega, West Wollega, Kellem Wollega, Horo Guduru Wollega.",
    "Hub Warehouse: hub-nekemte (38,000 tons capacity, 265,000 Qtl grain, 15,400 shelter kits).",
    "Risk Status: WATCH — focused on rehabilitation, IDP shelter support, and livelihood recovery.",
    "Operations Focus: Medical kit delivery (9,100 kits) and 315 Kebele distribution points.",
], accent=GOLD)
add_card(s7, 6.78, 1.4, 5.95, 5.4, "CL-04 · East Oromia (Bahaa)", [
    "Primary Hubs: Harar & Chiro | Sub-Centers: Babile, Mieso.",
    "Legacy Zones: East Hararghe, West Hararghe.",
    "Hub Warehouse: hub-chiro (34,000 tons capacity, 210,000 Qtl grain, 8,200 medical kits).",
    "Risk Status: SEVERE — responding to moisture stress, drought pockets, and crop pest outbreaks.",
    "Operations Focus: Rapid food aid dispatch, pest-control coordination, and water trucking.",
], accent=GADAA_RED)


# ==============================================================================
# SLIDE 8: DEEP DIVE CL-05 & CL-06
# ==============================================================================
s8 = new_std_slide(
    "6. Cluster Deep Dive: CL-05 Southeast & CL-06 South",
    "Mechanized wheat agro-hubs and Borena pastoralist drought defense",
    8,
    "Detailed breakdown of Southeast Oromia (CL-05) and South Oromia (CL-06).",
)
add_card(s8, 0.6, 1.4, 5.95, 5.4, "CL-05 · Southeast Oromia (Kibba-Bahaa)", [
    "Primary Hubs: Robe & Shashemene | Sub-Centers: Asella, Ginir.",
    "Legacy Zones: Arsi, West Arsi, Bale, East Bale.",
    "Hub Warehouse: hub-robe (52,000 tons capacity, 380,000 Qtl grain, 11,500 medical kits).",
    "Risk Status: WATCH — regional breadbasket & Bale relief hub.",
    "Strategic Role: Supplies surplus mechanized wheat reserves to drought-affected South & East clusters.",
], accent=EMERALD)
add_card(s8, 6.78, 1.4, 5.95, 5.4, "CL-06 · South Oromia (Kibbaa)", [
    "Primary Hubs: Yabelo & Nageelle | Sub-Centers: Bule Hora, Moyale.",
    "Legacy Zones: Borena, Guji, West Guji.",
    "Hub Warehouse: hub-yabelo (40,000 tons capacity, 240,000 Qtl grain, 18,500 shelter kits).",
    "Risk Status: CRITICAL — severe pastoralist drought emergency; 72-vehicle rapid response fleet.",
    "Operations Focus: Livestock fodder bales, water tankers, veterinary clinics, and emergency nutrition.",
], accent=GADAA_RED)


# ==============================================================================
# SLIDE 9: 4 SECTOR GROUPINGS & GAADDISA OVERSIGHT
# ==============================================================================
s9 = new_std_slide(
    "7. Unified 4 Sector Groupings & Gaaddisa Council Oversight",
    "Statutory coordination model inside every cluster plus quarterly parliamentary/council accountability",
    9,
    "Explains the 4 sector groupings and Gaaddisa oversight sessions.",
)
sectors = [
    ("1. Administration, Finance & Investment", ["Manages Gumaata funds, CBE/Telebirr/Chapa reconciliation, and procurement budgets."], EMERALD),
    ("2. Rural & Urban Development", ["Oversees mechanized agro-hubs, water pipelines, grain silos, and feeder corridors."], GOLD),
    ("3. Social, Education & Health", ["Coordinates medical kits, IDP shelters, nutrition, and volunteer medical deployments."], PURPLE),
    ("4. Justice & Security", ["Ensures humanitarian corridor protection, anti-diversion enforcement, and RBAC compliance."], CHARCOAL),
]
for idx, (st, sb, acc) in enumerate(sectors):
    add_card(s9, 0.6 + (idx % 2) * 6.2, 1.4 + (idx // 2) * 1.9, 5.93, 1.7, st, sb, accent=acc)

add_card(s9, 0.6, 5.25, 12.13, 1.6, "Gaaddisa Oversight Council (Quarterly Statutory Audits)", [
    "Independent gadisa_auditor role inspects every Gumaata receipt, Mana Kuusaa stock release, and audit_logs record.",
    "Tracks scheduled Gaaddisa sessions per cluster (gadisaNextSession) and issues public compliance sign-offs.",
], accent=GADAA_RED)


# ==============================================================================
# SLIDE 10: FULL-STACK SYSTEM ARCHITECTURE
# ==============================================================================
s10 = new_std_slide(
    "8. Full-Stack Technical Architecture",
    "Modern decoupled web application built with React 18, TypeScript, Tailwind CSS, Vercel Serverless, and Supabase",
    10,
    "Maps out frontend stack, state management, serverless backend, and database schema.",
)
add_card(s10, 0.6, 1.4, 5.95, 2.6, "Frontend Layer (React 18 + Vite 6 + TypeScript)", [
    "Code-split lazy routes for fast first paint on low-bandwidth mobile connections.",
    "Leaflet 1.9 for interactive GIS mapping; Recharts 3.10 for cluster analytics & stock charts.",
    "Custom SVG/Canvas QR matrix generator (RealQRCode) for receipts & warehouse manifests.",
], accent=EMERALD)
add_card(s10, 6.78, 1.4, 5.95, 2.6, "State & Persistence Layer", [
    "AppStateContext centralizes incidents, donations, manifests, volunteers, alerts, and auditLog.",
    "backendService.ts abstracts REST/RPC sync with Supabase and Vercel /api/* endpoints.",
    "Gracefully degrades to local IndexedDB/demo mode if cloud keys are absent.",
], accent=PURPLE)
add_card(s10, 0.6, 4.2, 5.95, 2.65, "Vercel Serverless Layer (/api/*)", [
    "9 stateless TypeScript functions handling auth, AI triage, SMS alerts, payments, and USSD.",
    "Shared _security.ts module enforces rate limiting, input sanitization, and HMAC verification.",
], accent=GOLD)
add_card(s10, 6.78, 4.2, 5.95, 2.65, "Supabase PostgreSQL + PostGIS Layer", [
    "9 relational/spatial tables defined in supabase/schema.sql with idempotent migrations.",
    "Row-Level Security (RLS) policies isolate public submissions from privileged staff updates.",
], accent=CHARCOAL)


# ==============================================================================
# SLIDE 11: TRILINGUAL UX, DARK MODE & PWA CAPABILITIES
# ==============================================================================
s11 = new_std_slide(
    "9. Trilingual Accessibility, Theme & PWA Installation",
    "Inclusive citizen experience across Afaan Oromoo, English, and Amharic on desktop and mobile",
    11,
    "Covers LanguageContext, dark mode, PWA install prompt, and iOS/Android support.",
)
add_card(s11, 0.6, 1.4, 3.85, 5.4, "Trilingual Engine (LanguageContext)", [
    "Supports Afaan Oromoo ('om'), English ('en'), and Amharic ('am') via getLocalized() helper.",
    "Selector dropdown in Navbar updates every label, cluster name, and alert template instantly.",
    "Saves chosen language in localStorage ('bg_language').",
], accent=EMERALD)
add_card(s11, 4.74, 1.4, 3.85, 5.4, "Adaptive Theme & Typography", [
    "System-aware Dark/Light mode toggle stored in localStorage ('bg_theme').",
    "Uses Google Fonts Inter + Noto Sans Ethiopic for crisp Latin and Ge'ez/Ethiopic rendering.",
    "Gadaa-inspired color tokens and AnimatedCulturalBackdrop for institutional identity.",
], accent=GOLD)
add_card(s11, 8.88, 1.4, 3.85, 5.4, "Progressive Web App (PWA)", [
    "manifest.json + /sw.js service worker with no-cache headers for instant updates.",
    "Captures beforeinstallprompt for 1-click Android/Desktop app installation.",
    "Includes guided iOS Safari 'Add to Home Screen' modal in Navbar.tsx.",
], accent=PURPLE)


# ==============================================================================
# SLIDE 12: OFFLINE-FIRST PERSISTENCE & SYNC ENGINE
# ==============================================================================
s12 = new_std_slide(
    "10. Offline-First Persistence & Sync Engine",
    "Ensuring zero data loss for Aanaa and Kebele field operators working in disconnected environments",
    12,
    "Details statePersistence.ts, offlineQueue.ts, and Navbar offline drill controls.",
)
add_card(s12, 0.6, 1.4, 5.95, 2.65, "Full State Snapshot Persistence (statePersistence.ts)", [
    "Primary storage: IndexedDB object store for large offline datasets (incidents, manifests, volunteers).",
    "Secondary mirror: localStorage fallback ensures synchronous hydration on boot.",
    "Action: resetDemoState() allows operators/trainers to cleanly reset local cache when needed.",
], accent=EMERALD)
add_card(s12, 6.78, 1.4, 5.95, 2.65, "Offline Queue & Auto-Reconciliation (offlineQueue.ts)", [
    "Queues new IncidentReports, InKindManifests, and Volunteers created while offline.",
    "Navbar tracks offlinePendingCount badge and listens to window 'online' events.",
    "Action: syncOfflineQueue() automatically flushes queued records to Supabase/API on reconnect.",
], accent=GADAA_RED)
add_card(s12, 0.6, 4.25, 12.13, 2.6, "Simulated Offline Mode & Cloud Sync Diagnostics", [
    "Training Toggle: Staff can toggle isOfflineSimulated in Navbar to test field offline resilience without disconnecting Wi-Fi.",
    "Cloud Sync Indicator: Displays 'Cloud Synced', 'Syncing', or 'Local Sync' plus manual refreshFromCloud() button.",
], accent=CHARCOAL)


# ==============================================================================
# SLIDE 13: PUBLIC PORTAL — HOME HERO & LIVE TICKER
# ==============================================================================
s13 = new_std_slide(
    "11. Public Portal: Home Hero & Live Emergency Ticker",
    "First-screen situational dashboard and immediate citizen action routing",
    13,
    "Covers HeroSection actions and the global live ticker bar.",
)
add_card(s13, 0.6, 1.4, 5.95, 5.4, "HeroSection Actions & Live Metrics", [
    "Displays high-visibility regional headline, Proclamation 244/2014 mandate, and 6-Cluster readiness summary.",
    "Action 1 (Report Hazard): Routes directly to Crisis Center intake form & USSD *8181# simulator.",
    "Action 2 (Contribute Gumaata): Routes directly to multi-gateway donation & in-kind pledge portal.",
    "Action 3 (Explore 6-Cluster Map): Opens interactive GIS map and strategic warehouse reserves.",
], accent=EMERALD)
add_card(s13, 6.78, 1.4, 5.95, 5.4, "Live Emergency Broadcast Ticker", [
    "Top-of-screen dynamic ticker displaying active regional alerts (e.g., Borena drought & Awash flood bulletins).",
    "Controlled in real time by super_admin / cluster_vp via setTickerActive() and setTickerMessage().",
    "Remains visible across all navigation tabs when active so urgent warnings are never missed.",
], accent=GADAA_RED)


# ==============================================================================
# SLIDE 14: PUBLIC PORTAL — OROMO CULTURE & SOCIAL SHARING
# ==============================================================================
s14 = new_std_slide(
    "12. Public Portal: Oromo Cultural Solidarity Heritage",
    "Connecting Gadaa mutual-aid traditions to modern sovereign disaster resilience",
    14,
    "Details OromoCultureSection and SocialShareBar.",
)
add_card(s14, 0.6, 1.4, 5.95, 5.4, "OromoCultureSection Activities", [
    "Documents foundational institutions: Buusaa Gonofaa (mutual relief), Daboo (communal labor), Hirpha (restorative aid), and Qaalluu moral accountability.",
    "Interactive trilingual cultural cards explaining how ancestral solidarity scales into 6-Cluster modern governance.",
    "Inspires diaspora and domestic Gumaata participation rooted in cultural pride.",
], accent=GOLD)
add_card(s14, 6.78, 1.4, 5.95, 5.4, "Viral Social Mobilization (SocialShareBar.tsx)", [
    "One-click share actions for WhatsApp (wa.me) and Telegram (t.me/share/url) with localized messages.",
    "Uses safe window.open(..., '_blank', 'noopener,noreferrer') and canonical VITE_PUBLIC_PORTAL_URL.",
    "Enables citizens to amplify emergency appeals and donation drives across community groups.",
], accent=EMERALD)


# ==============================================================================
# SLIDE 15: PUBLIC PORTAL — CLEARINGHOUSE & CAREERS
# ==============================================================================
s15 = new_std_slide(
    "13. Public Portal: Law, SitReps Clearinghouse & Careers",
    "Statutory document archive, Situation Reports (SitReps), and regional job postings",
    15,
    "Covers ClearinghouseSection, SitRepModal, and Vacancies/Careers.",
)
add_card(s15, 0.6, 1.4, 5.95, 5.4, "Legal & SitReps Clearinghouse (ClearinghouseSection)", [
    "Browse statutory documents (documentsData.ts): Proclamation 244/2014, Reg. 235/2015, and 2026 Caffee decrees.",
    "Inspect live humanitarian Situation Reports (SitReps) per cluster via SitRepModal.",
    "Filter by document category, cluster, and publication date for full public transparency.",
], accent=PURPLE)
add_card(s15, 6.78, 1.4, 5.95, 5.4, "Careers & Humanitarian Vacancies (vacanciesData.ts)", [
    "Displays open technical, logistics, hydrology, medical, and data roles across the 6 hubs.",
    "Filter vacancies by cluster duty station, contract type, and closing date.",
    "Supports transparent regional staffing for the 2026 6-Cluster structure.",
], accent=EMERALD)


# ==============================================================================
# SLIDE 16: EARLY WARNING — CITIZEN CONSUMPTION & AUDIO ALERTS
# ==============================================================================
s16 = new_std_slide(
    "14. Early Warning: Citizen Advisories, Audio & Push Alerts",
    "Accessible multi-modal hazard notifications built for urban and rural communities",
    16,
    "Explains citizen actions in EarlyWarningSection, AudioAlertPlayer, and push notification opt-in.",
)
add_card(s16, 0.6, 1.4, 3.85, 5.4, "Cluster & Severity Filtering", [
    "Citizens filter active warnings by cluster (CL-01..CL-06) via selectedClusterFilter.",
    "Cards show hazardType, severity color badge, target Aanaalee list, and recipients reached.",
], accent=EMERALD)
add_card(s16, 4.74, 1.4, 3.85, 5.4, "AudioAlertPlayer Accessibility", [
    "Synthesizes/plays audible hazard advisories in local context directly inside the browser.",
    "Ensures warnings reach citizens with low literacy or visual impairments.",
], accent=GOLD)
add_card(s16, 8.88, 1.4, 3.85, 5.4, "Web Push Notifications", [
    "Navbar/EarlyWarning button triggers Notification.requestPermission() via enablePushAlerts().",
    "Dispatched alerts immediately trigger local system notifications when granted.",
], accent=GADAA_RED)


# ==============================================================================
# SLIDE 17: EARLY WARNING — EXECUTIVE DISPATCH & SMS GATEWAY
# ==============================================================================
s17 = new_std_slide(
    "15. Early Warning: Executive Broadcast & Africa's Talking SMS",
    "End-to-end alert authoring and authenticated telecom delivery pipeline",
    17,
    "Details executive alert dispatch and /api/alerts/dispatch security.",
)
add_card(s17, 0.6, 1.4, 5.95, 5.4, "Executive Alert Composer Workflow", [
    "1. Authorized staff (super_admin / cluster_vp) select target clusterId and affected Aanaalee.",
    "2. Choose hazardType, severity, and channel (Push + SMS, USSD *8181#, Radio).",
    "3. Author trilingual alert text (Afaan Oromoo, English, Amharic).",
    "4. Trigger dispatchEarlyWarningAlert() → updates UI state + inserts into Supabase early_warning_alerts + logs auditLog.",
], accent=EMERALD)
add_card(s17, 6.78, 1.4, 5.95, 5.4, "Serverless SMS Webhook (/api/alerts/dispatch)", [
    "Enforces 20 req/min per-IP rate limiting and verifies ALERT_DISPATCH_SECRET Bearer/API-key.",
    "Validates clusterId against the 6 allowed clusters and sanitizes alert text (max 480 chars).",
    "Calls https://api.africastalking.com/version1/messaging when live credentials are configured; safely runs in sandbox mode otherwise.",
], accent=CHARCOAL)


# ==============================================================================
# SLIDE 18: INTERACTIVE 6-CLUSTER GIS MAP
# ==============================================================================
s18 = new_std_slide(
    "16. Interactive 6-Cluster GIS & Legacy Zone Map",
    "Spatial situational awareness uniting 2026 administrative clusters with 21 legacy zones",
    18,
    "Covers InteractiveGISMap.tsx layers, markers, and popups.",
)
add_card(s18, 0.6, 1.4, 5.95, 5.4, "Leaflet Mapping & Tile Layers", [
    "Powered by Leaflet 1.9 with instant switcher between OpenStreetMap Street Map and Esri World Imagery Satellite.",
    "Plots 6 Cluster Command Centers with risk-level color coding and proportional risk indicators.",
    "Plots 21 Legacy Zones (zonesData.ts) and 6 Mana Kuusaa warehouse hubs with real coordinates.",
], accent=EMERALD)
add_card(s18, 6.78, 1.4, 5.95, 5.4, "Interactive Inspection & Filtering Actions", [
    "Clicking any cluster marker displays Chief Administrator, hubs, sub-centers, active dispatches, and grain Qtl.",
    "Cluster filter bar synchronizes map zoom/highlights across AssetMapSection and dashboards.",
    "CSP in vercel.json explicitly whitelists *.tile.openstreetmap.org and server.arcgisonline.com.",
], accent=PURPLE)


# ==============================================================================
# SLIDE 19: CAPITAL INFRASTRUCTURE ASSET TRACKER
# ==============================================================================
s19 = new_std_slide(
    "17. Capital Infrastructure & Resilience Asset Tracker",
    "Monitoring physical disaster-prevention investments across all 6 clusters",
    19,
    "Explains infrastructureProjects.ts tracking inside AssetMapSection.",
)
add_table(
    s19, 0.6, 1.4, 12.13, 3.6,
    ["Asset Category Key", "Infrastructure Type", "Cluster Impact & Tracking Fields"],
    [
        ["water_pipeline", "Boreholes & Strategic Water Pipelines", "Drought resilience in South/East Oromia; tracks ETB budget & completion %"],
        ["storage_grain", "Mechanized Grain Storage Silos", "Expands Mana Kuusaa holding capacity; tracks tonnage & clusterId"],
        ["livestock_clinic", "Pastoralist Veterinary Clinics", "Protects Borena & Guji herds against livestock disease and drought loss"],
        ["idp_shelter", "Resilient IDP Shelters & Relief Camps", "Supports displaced families in West/Central Oromia with WASH facilities"],
        ["food_complex", "Agro-Processing & Food Complexes", "Links Southeast mechanized wheat belt to rapid regional relief supply"],
    ],
    col_widths=[2.3, 3.3, 6.53],
)
add_card(s19, 0.6, 5.2, 12.13, 1.65, "Asset Accountability Actions", [
    "Filter infrastructure projects by clusterId, legacy_zone_id, or category to audit capital delivery.",
    "Monitors budgetETB allocation vs physical progress directly alongside warehouse stock levels.",
], accent=GOLD)


# ==============================================================================
# SLIDE 20: CRISIS CENTER — FIELD INCIDENT INTAKE
# ==============================================================================
s20 = new_std_slide(
    "18. Crisis Center: Web & Offline Field Hazard Intake",
    "Structured multi-tier administrative tagging from Cluster down to Kebele and Gare",
    20,
    "Details incident submission in CrisisCenterSection.tsx.",
)
add_card(s20, 0.6, 1.4, 5.95, 5.4, "Incident Submission Workflow (addIncident)", [
    "8 Categories: drought, flood, landslide, fire, displacement, crop_pest, livestock_disease, other.",
    "Location Hierarchy: Cluster (CL-01..CL-06) → Legacy Zone → Woreda → Kebele → Gare → Specific Location.",
    "Captures affectedPeopleEstimated, urgentNeeds tags, description, reporterName, phone, and role.",
    "Generates ticket BG-2026-XXXX and forces initial status = 'pending'.",
], accent=GADAA_RED)
add_card(s20, 6.78, 1.4, 5.95, 5.4, "Resilient Persistence & Public Transparency", [
    "Online: Writes immediately to Supabase public.incidents (enforced by RLS insert policy status = 'pending').",
    "Offline: Automatically saves to IndexedDB offlineQueue (saveOfflineIncident) and increments pending counter.",
    "Public Incident Feed allows communities to track ticket status (pending → verified → dispatched → resolved).",
], accent=EMERALD)


# ==============================================================================
# SLIDE 21: CRISIS CENTER — AI TRIAGE COPILOT
# ==============================================================================
s21 = new_std_slide(
    "19. Crisis Center: AI Triage Copilot (/api/ai/triage)",
    "Intelligent disaster severity scoring and automated hub resource dispatch recommendations",
    21,
    "Details AI Triage Copilot logic, OpenAI/Vercel AI Gateway integration, and deterministic fallback.",
)
add_card(s21, 0.6, 1.4, 5.95, 5.4, "Dual-Mode AI & Deterministic Engine", [
    "Live AI Mode: Uses AI_GATEWAY_API_KEY (Vercel AI Gateway) or OPENAI_API_KEY (gpt-4o-mini) with strict JSON schema.",
    "Offline/Deterministic Fallback: Keyword + affected-population heuristics guarantee instant triage even with zero API keys.",
    "Rate-limited at 30 req/min; sanitizes description (max 1,500 chars) and woreda to block prompt injection.",
], accent=PURPLE)
add_card(s21, 6.78, 1.4, 5.95, 5.4, "Actionable Triage Outputs", [
    "Maps clusterId directly to its primary Mana Kuusaa hub (e.g., south_oromia → Yabelo & Nageelle South Hub).",
    "Computes recommendedSeverity (low/medium/high/critical), riskScore (1–99), and etaHours (4h critical / 8h standard).",
    "Generates exact dispatchPlan quantities: grainQuintals, waterTankers, medicalKits, shelterKits, and fodderBales.",
], accent=EMERALD)


# ==============================================================================
# SLIDE 22: CRISIS CENTER — USSD *8181# & TWO-WAY SYNC
# ==============================================================================
s22 = new_std_slide(
    "20. Crisis Center: USSD *8181# & Two-Way Incident Sync",
    "Zero-internet feature-phone hazard reporting synchronized directly with the Crisis Center",
    22,
    "Explains USSDSimulatorModal and /api/ussd Supabase incident persistence.",
)
add_card(s22, 0.6, 1.4, 5.95, 5.4, "Interactive USSD *8181# Menu Tree", [
    "Root Menu (CON): 1. Gabaasa Balaa (Report Hazard) · 2. Haala Kilaastaroota 6 · 3. Mana Kuusaa Hubs · 4. Gumaata.",
    "Branch 1 (Hazard Intake): Select 1. Drought, 2. Flood, 3. Landslide/Fire → Enter Cluster & Woreda.",
    "USSDSimulatorModal lets operators and citizens test the full *8181# telecom menu inside the web app.",
], accent=GOLD)
add_card(s22, 6.78, 1.4, 5.95, 5.4, "Two-Way Sync & Security (/api/ussd)", [
    "Completed hazard reports (1*<type>*<location>) generate ticket BG-USSD-XXXX.",
    "When VITE_SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY are set, automatically POSTs a pending incident into public.incidents.",
    "Enforces 120 req/min rate limit, 4 KB max body, input sanitization, and optional USSD_WEBHOOK_SECRET check.",
], accent=EMERALD)


# ==============================================================================
# SLIDE 23: GUMAATA — MULTI-CURRENCY & PAYMENT RAILS
# ==============================================================================
s23 = new_std_slide(
    "21. Gumaata Mobilization: Multi-Currency & Payment Rails",
    "Domestic mobile money, Ethiopian banks, and global diaspora card/wire support",
    23,
    "Covers all supported currencies and payment rails in MobilizationSection.",
)
add_card(s23, 0.6, 1.4, 5.95, 5.4, "Supported Currencies & Official Accounts", [
    "Currencies: ETB (local), USD, EUR, and GBP with automatic conversion tracking.",
    "Official CBE Account: 1000309599164 (SWIFT: CBETETAA).",
    "Official Telebirr Merchant/Account: 0919639519 (+251919639519).",
    "Supports anonymous pledges, membership tiers, and campaign/cluster allocation.",
], accent=EMERALD)
add_card(s23, 6.78, 1.4, 5.95, 5.4, "8 Integrated Payment Gateways", [
    "Card & International: Chapa Checkout, Visa (card_visa), Mastercard (card_mastercard), International Wire.",
    "Domestic Mobile & Bank Rails: Telebirr, CBE Birr, Sinqee Bank, CoopPay, and Awash Birr.",
    "Bank/mobile transfers accept externalReference (transaction ID) and bank slip filename for audit.",
], accent=GOLD)


# ==============================================================================
# SLIDE 24: GUMAATA — INITIATION, VERIFICATION & QR RECEIPTS
# ==============================================================================
s24 = new_std_slide(
    "22. Gumaata: Payment Initiation, Verification & QR Receipts",
    "Seamless donor checkout, cryptographic receipts, and downloadable certificates",
    24,
    "Details /api/payments/initiate, /api/payments/verify, RealQRCode, and DonationCertificateModal.",
)
add_card(s24, 0.6, 1.4, 3.85, 5.4, "1. Initiation (/api/payments/initiate)", [
    "Validates amountETB (10 to 100,000,000) and currency allowlist.",
    "Sanitizes donorName, campaignTitle, and externalReference.",
    "If CHAPA_SECRET_KEY is configured for Chapa/Card, returns live checkoutUrl.",
], accent=EMERALD)
add_card(s24, 4.74, 1.4, 3.85, 5.4, "2. Verification (/api/payments/verify)", [
    "Live Chapa queries api.chapa.co/v1/transaction/verify/<txRef>.",
    "Direct CBE/Telebirr reconciles reference format and target official account.",
    "Returns verified status and audit timestamp.",
], accent=PURPLE)
add_card(s24, 8.88, 1.4, 3.85, 5.4, "3. QR & Certificate Receipt", [
    "Generates transactionHash, smsReceiptCode, and cryptographic QR hash.",
    "RealQRCode renders scannable vector QR matrix client-side.",
    "DonationCertificateModal provides printable/shareable solidarity recognition.",
], accent=GOLD)


# ==============================================================================
# SLIDE 25: GUMAATA — CHAPA WEBHOOK & ADMIN CONFIRMATION
# ==============================================================================
s25 = new_std_slide(
    "23. Gumaata: Chapa Webhook & Admin Paid Confirmation",
    "Cryptographic webhook settlement paired with strict RBAC financial reconciliation",
    25,
    "Details /api/payments/webhook and /api/payments/confirm.",
)
add_card(s25, 0.6, 1.4, 5.95, 5.4, "Chapa Webhook Callback (/api/payments/webhook)", [
    "Listens for asynchronous Chapa settlement callbacks (60 req/min, 32 KB max payload).",
    "Verifies chapa-signature / x-chapa-signature header via HMAC-SHA256 + timingSafeEqual against CHAPA_WEBHOOK_SECRET.",
    "Rejects invalid signatures with HTTP 401; marks valid transactions verified_by_gateway = true and status = 'settled'.",
], accent=CHARCOAL)
add_card(s25, 6.78, 1.4, 5.95, 5.4, "Authenticated Admin Confirmation (/api/payments/confirm)", [
    "Frontend backendService.confirmMonetaryDonation() attaches the HMAC Bearer session token.",
    "Server verifies token signature, expiration, and role (super_admin, gadisa_auditor, cluster_vp, zonal_manager).",
    "Updates gumaata_donations via SUPABASE_SERVICE_ROLE_KEY to confirmed_paid or not_paid with confirmed_by & timestamp.",
], accent=GADAA_RED)


# ==============================================================================
# SLIDE 26: MANA KUUSAA MIDHAANII — 6 STRATEGIC HUBS
# ==============================================================================
s26 = new_std_slide(
    "24. Mana Kuusaa Midhaanii: 6 Strategic Reserve Hubs",
    "Regional food, medical, shelter, and livestock inventory distribution across Oromia",
    26,
    "Complete table of all 6 strategic warehouse hubs from warehouseHubs.ts.",
)
add_table(
    s26, 0.6, 1.4, 12.13, 3.6,
    ["Hub ID", "Warehouse Name", "Capacity (Tons)", "Current (Tons)", "Grain (Qtl)", "Med / Shelter Kits", "Livestock Head"],
    [
        ["hub-adama", "Shaggar & Adama Reserve", "65,000", "51,400", "485,000", "14,200 / 19,800", "3,500"],
        ["hub-jimma", "Jimma & Bedele Reserve", "32,000", "25,600", "215,000", "7,400 / 10,200", "1,900"],
        ["hub-nekemte", "Nekemte & Gimbi Depot", "38,000", "28,900", "265,000", "9,100 / 15,400", "2,100"],
        ["hub-chiro", "Harar & Chiro Reserve", "34,000", "24,500", "210,000", "8,200 / 12,600", "2,400"],
        ["hub-robe", "Robe & Shashemene Agro-Hub", "52,000", "41,200", "380,000", "11,500 / 16,000", "2,800"],
        ["hub-yabelo", "Yabelo & Nageelle South Hub", "40,000", "29,800", "240,000", "10,400 / 18,500", "5,200"],
    ],
    col_widths=[1.25, 2.75, 1.45, 1.45, 1.3, 2.1, 1.83],
)
add_card(s26, 0.6, 5.2, 12.13, 1.65, "Hub Telemetry & Kebele Reach", [
    "Every hub tracks qaGrade ('Grade A'), kebeleDistributionCount, chiefCoordinator, and emergency hotline (+251-XX-XXX-8181).",
    "Recharts visualizations in Mana Kuusaa & RBAC dashboards track reserve utilization across all 6 hubs.",
], accent=EMERALD)


# ==============================================================================
# SLIDE 27: MANA KUUSAA — IN-KIND PLEDGE & QA LIFECYCLE
# ==============================================================================
s27 = new_std_slide(
    "25. Mana Kuusaa: In-Kind Pledges & 4-Stage QA Lifecycle",
    "From citizen/cooperative grain pledge to verified warehouse ingestion and field distribution",
    27,
    "Details addInKindManifest and updateManifestStatus workflow.",
)
add_card(s27, 0.6, 1.4, 5.95, 5.4, "In-Kind Pledge Submission (addInKindManifest)", [
    "Captures donorName, phone, clusterId, legacy_zone_id, originWoreda/Kebele, and propertyType.",
    "Records itemDescription, quantityUnits, estimatedWeightKg, and allocatedWarehouseId.",
    "Generates trackingCode (MK-2026-XXXX) + scannable QR payload and saves to offlineQueue if offline.",
], accent=EMERALD)
add_card(s27, 6.78, 1.4, 5.95, 5.4, "4-Stage Warehouse Lifecycle (updateManifestStatus)", [
    "Stage 1 (pledged): Public submission locked to 'pledged' by Supabase RLS.",
    "Stage 2 (in_transit): Dispatched from origin Woreda toward regional Mana Kuusaa hub.",
    "Stage 3 (verified_ingested): Warehouse officer confirms Grade A QA check, stamps verified_by_officer & ingestion_date.",
    "Stage 4 (distributed): Released to verified Kebele distribution lists with auditLog trail.",
], accent=PURPLE)


# ==============================================================================
# SLIDE 28: VOLUNTEER & SKILL REGISTRY
# ==============================================================================
s28 = new_std_slide(
    "26. Volunteer & Skill Registry (Tola-Ooltummaa)",
    "Community mobilization, skill matching, field deployment, and service-hour accounting",
    28,
    "Covers all actions in VolunteerSection.tsx.",
)
add_card(s28, 0.6, 1.4, 3.85, 5.4, "1. Registration (addVolunteer)", [
    "Captures contact, cluster/zone/woreda/kebele, Gadaa Age-Grade Tier, skills array, and availability.",
    "Issues unique certificate_code; works online & offline via IndexedDB.",
], accent=EMERALD)
add_card(s28, 4.74, 1.4, 3.85, 5.4, "2. Deployment (updateVolunteerStatus)", [
    "Cluster VPs & Woreda Operators review pending applicants in their scope.",
    "Transitions status: pending → approved → deployed.",
], accent=PURPLE)
add_card(s28, 8.88, 1.4, 3.85, 5.4, "3. Hour Logging (logVolunteerHours)", [
    "Supervisors record task date, cluster, description, and hours served.",
    "Increments hours_logged & logs action to immutable auditLog.",
], accent=GOLD)


# ==============================================================================
# SLIDE 29: STAFF COMMAND CENTER & 5-TIER RBAC
# ==============================================================================
s29 = new_std_slide(
    "27. Staff Command Center, 5-Tier RBAC & Audit Trail",
    "Role-scoped operations across AdminIncidentsPanel, AdminLogisticsPanel, AdminOperationsPanels, and auditLog",
    29,
    "Summarizes the 5 RBAC roles, admin sub-panels, and immutable audit trail.",
)
add_table(
    s29, 0.6, 1.4, 12.13, 2.75,
    ["Role", "Clearance", "Admin Scope & Permitted Actions"],
    [
        ["super_admin", "TIER-1 Command", "All 6 clusters: global alerts, ticker control, incidents, payments, warehouses, audit export"],
        ["cluster_vp", "TIER-2 Executive", "Assigned cluster: incident dispatch, Mana Kuusaa stock release, SMS alerts, volunteer deployment"],
        ["gadisa_auditor", "TIER-2 Oversight", "Regional oversight: quarterly audit sign-off, Gumaata Paid/Not Paid confirmation, audit logs"],
        ["zonal_manager", "TIER-3 Sub-Center", "Legacy zone triage, warehouse QA ingestion, Gumaata confirmation, volunteer hours"],
        ["woreda_operator", "TIER-4 Field Node", "Offline IndexedDB field hazard intake, local sync, volunteer coordination"],
    ],
    col_widths=[1.8, 1.95, 8.38],
)
add_card(s29, 0.6, 4.35, 5.95, 2.5, "Command Center Operational Panels", [
    "AdminIncidentsPanel: Triage pending/USSD reports, update status (verified/dispatched/resolved).",
    "AdminLogisticsPanel: Confirm Gumaata payments (Paid/Not Paid) & advance Mana Kuusaa QA stages.",
    "AdminOperationsPanels: Broadcast Early Warning SMS/Push, deploy volunteers, toggle live ticker.",
], accent=EMERALD)
add_card(s29, 6.78, 4.35, 5.95, 2.5, "Immutable RBAC Audit Trail (audit_logs)", [
    "Records every login, logout, idle timeout, failed login, lockout, payment confirmation, and dispatch.",
    "Severity tags: SUCCESS, WARNING, CRITICAL with timestamp, actor, role, clusterId, and module.",
], accent=CHARCOAL)


# ==============================================================================
# SLIDE 30: CYBERSECURITY, 9 APIs & DEPLOYMENT RUNBOOK
# ==============================================================================
s30 = new_std_slide(
    "28. Cybersecurity Architecture, 9 APIs & Deployment Runbook",
    "Defense-in-depth threat mitigation, serverless endpoint catalog, and Vercel verification checklist",
    30,
    "Final slide summarizing security controls, all 9 serverless APIs, and verification commands.",
)
add_table(
    s30, 0.6, 1.4, 12.13, 3.6,
    ["Endpoint", "Rate Limit", "Security / Auth Mechanism", "Purpose"],
    [
        ["GET /api/health", "Public", "Status flags only (no secret leaks)", "Reports operational & gateway readiness"],
        ["POST /api/auth/login", "15 / min", "timingSafeEqual + HMAC-SHA256 token", "Staff authentication & 5-attempt lockout"],
        ["POST /api/ai/triage", "30 / min", "Sanitized text + cluster allowlist", "AI/deterministic disaster triage & plan"],
        ["POST /api/alerts/dispatch", "20 / min", "ALERT_DISPATCH_SECRET Bearer/Key", "Africa's Talking SMS & sandbox alerts"],
        ["POST /api/payments/initiate", "20 / min", "Amount bounds (10–100M) + currency check", "Chapa checkout or CBE/Telebirr ref"],
        ["POST /api/payments/verify", "30 / min", "Sanitized txRef + Chapa verify API", "Verifies Chapa or direct bank transfers"],
        ["POST /api/payments/confirm", "30 / min", "HMAC Bearer token + RBAC role check", "Admin Paid/Not Paid ledger update"],
        ["POST /api/payments/webhook", "60 / min", "CHAPA_WEBHOOK_SECRET HMAC verify", "Async Chapa settlement callback"],
        ["POST /api/ussd", "120 / min", "4 KB limit + optional USSD_WEBHOOK_SECRET", "*8181# USSD menu & Supabase incident sync"],
    ],
    col_widths=[2.6, 1.05, 3.6, 4.88],
)
add_card(s30, 0.6, 5.18, 12.13, 1.7, "Defense-in-Depth & Verification Checklist", [
    "Headers & CSP (vercel.json): Strict CSP, HSTS, X-Frame-Options: DENY, nosniff, Referrer-Policy, Permissions-Policy, COOP; 30-min idle auto-logout; RLS enabled.",
    "Checks: npm audit (0 vulnerabilities) · npm run security:check (24/24 PASS) · npx tsc --noEmit · npm run build · GitHub main → Vercel auto-deploy.",
], accent=GADAA_RED)

for out in [
    Path("docs/Busa_Gonofa_Oromia_30_Slides.pptx"),
    Path("public/downloads/Busa_Gonofa_Oromia_30_Slides.pptx"),
]:
    out.parent.mkdir(parents=True, exist_ok=True)
    prs.save(out)
    print(f"Saved {out} ({len(prs.slides)} slides, {out.stat().st_size} bytes)")
