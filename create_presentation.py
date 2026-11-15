import os
import pptx
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

# 16:9 Widescreen Presentation
prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
blank_layout = prs.slide_layouts[6]

# Theme Colors
NAVY = RGBColor(11, 19, 43)        # #0B132B
DARK_CARD = RGBColor(15, 23, 42)    # #0F172A
ROYAL_BLUE = RGBColor(30, 64, 175)  # #1E40AF (Primary SIT Blue)
LIGHT_BLUE = RGBColor(56, 189, 248) # #38BDF8 (Cyan Accent)
WHITE = RGBColor(255, 255, 255)
SLATE_GRAY = RGBColor(148, 163, 184)# #94A3B8
CARD_BORDER = RGBColor(30, 58, 138) # #1E3A8A
GOLD = RGBColor(245, 158, 11)       # #F59E0B

IMG_DIR = r"d:\college-loop\presentation_images"

def add_base_slide(stage_tag, title_text):
    slide = prs.slides.add_slide(blank_layout)
    
    # Background full rectangle
    bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
    bg.fill.solid()
    bg.fill.fore_color.rgb = NAVY
    bg.line.fill.background()
    
    # Top banner card / bar
    header_box = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(0.4), Inches(11.733), Inches(1.05))
    header_box.fill.solid()
    header_box.fill.fore_color.rgb = DARK_CARD
    header_box.line.color.rgb = CARD_BORDER
    header_box.line.width = Pt(1.5)
    
    tf = header_box.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.25)
    tf.margin_top = Inches(0.1)
    
    p0 = tf.paragraphs[0]
    p0.text = stage_tag.upper()
    p0.font.size = Pt(11)
    p0.font.bold = True
    p0.font.color.rgb = LIGHT_BLUE
    p0.font.name = "Segoe UI"
    
    p1 = tf.add_paragraph()
    p1.text = title_text
    p1.font.size = Pt(20)
    p1.font.bold = True
    p1.font.color.rgb = WHITE
    p1.font.name = "Segoe UI"
    
    # Footer
    footer = slide.shapes.add_textbox(Inches(0.8), Inches(7.05), Inches(11.733), Inches(0.35))
    ftf = footer.text_frame
    fp = ftf.paragraphs[0]
    fp.text = "COLLEGE LOOP · Siddaganga Institute of Technology, Tumakuru · IDT Lab BIDTK158"
    fp.font.size = Pt(9.5)
    fp.font.color.rgb = SLATE_GRAY
    fp.font.name = "Segoe UI"
    
    return slide

# ==========================================================
# SLIDE 1: TITLE SLIDE
# ==========================================================
s1 = prs.slides.add_slide(blank_layout)
bg1 = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
bg1.fill.solid()
bg1.fill.fore_color.rgb = NAVY
bg1.line.fill.background()

# Title card box
tbox = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(0.6), Inches(11.733), Inches(6.3))
tbox.fill.solid()
tbox.fill.fore_color.rgb = DARK_CARD
tbox.line.color.rgb = CARD_BORDER
tbox.line.width = Pt(2)

# Left Column text
ltbox = s1.shapes.add_textbox(Inches(1.2), Inches(0.9), Inches(6.6), Inches(5.6))
ltf = ltbox.text_frame
ltf.word_wrap = True

p = ltf.paragraphs[0]
p.text = "INNOVATION & DESIGN THINKING (IDT) LAB PROJECT"
p.font.size = Pt(11)
p.font.bold = True
p.font.color.rgb = LIGHT_BLUE
p.font.name = "Segoe UI"

p = ltf.add_paragraph()
p.text = "COLLEGE LOOP"
p.font.size = Pt(40)
p.font.bold = True
p.font.color.rgb = WHITE
p.font.name = "Segoe UI"

p = ltf.add_paragraph()
p.text = "Hyperlocal Peer-to-Peer Student Marketplace for SIT Tumakuru"
p.font.size = Pt(16)
p.font.color.rgb = SLATE_GRAY
p.font.name = "Segoe UI"

p = ltf.add_paragraph()
p.text = "\nDEPARTMENT OF COMPUTER SCIENCE & ENGINEERING\nSiddaganga Institute of Technology (SIT), Tumakuru\nCourse Code: BIDTK158 / 21IDT19 (VTU Scheme)"
p.font.size = Pt(12)
p.font.color.rgb = WHITE
p.font.name = "Segoe UI"

p = ltf.add_paragraph()
p.text = "\nFaculty Mentor / Tutor:"
p.font.size = Pt(11)
p.font.bold = True
p.font.color.rgb = LIGHT_BLUE
p.font.name = "Segoe UI"

p = ltf.add_paragraph()
p.text = "Prof. S. P. GURURAJ (Assistant Professor, Dept. of CSE)"
p.font.size = Pt(13)
p.font.bold = True
p.font.color.rgb = GOLD
p.font.name = "Segoe UI"

# Right Column - Team Box
rtbox = s1.shapes.add_textbox(Inches(7.9), Inches(1.1), Inches(4.3), Inches(5.3))
rtf = rtbox.text_frame
rtf.word_wrap = True

p = rtf.paragraphs[0]
p.text = "PROJECT TEAM MEMBERS & ROLES"
p.font.size = Pt(12)
p.font.bold = True
p.font.color.rgb = LIGHT_BLUE
p.font.name = "Segoe UI"

members = [
    ("Sujal Kumar", "4SI26CS212", "Team Lead & Full-Stack Architect"),
    ("Sujal Kumar", "4SI26CS186", "Backend & Database Security Lead"),
    ("Simpal Sharma", "4SI26CS214", "UI/UX & Frontend Developer"),
    ("Srians Bishoyi", "4SI26CS223", "Fintech & Payment Integration"),
    ("Suryanshu Raj", "4SI26CS242", "Design Thinking & User Research")
]

for name, usn, role in members:
    p = rtf.add_paragraph()
    p.text = f"\n• {name} ({usn})"
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = WHITE
    p.font.name = "Segoe UI"
    
    p2 = rtf.add_paragraph()
    p2.text = f"   Role: {role}"
    p2.font.size = Pt(10.5)
    p2.font.color.rgb = SLATE_GRAY
    p2.font.name = "Segoe UI"

# ==========================================================
# SLIDE 2: STAGE 1 - EMPATHIZE (Problem Identification)
# ==========================================================
s2 = add_base_slide("STAGE 1: EMPATHIZE", "Campus Observation & Ground-Level Problem Identification")

# 4 Problem Cards
problems = [
    ("Academic Material Cost Inflation", 
     "Every semester, SIT students spend thousands purchasing VTU prescribed textbooks, drawing instruments, and electronic lab kits from town retailers. These identical items are abandoned a few months later."),
    ("Senior Asset Disposal Dilemma", 
     "Graduating 4th-year seniors hoard or discard valuable reference books, handwritten notes, lab coats, and hostel furniture (study tables, cycles) when vacating hostels (Blocks A–F) due to zero organized exchange."),
    ("Failure of Generic Apps (OLX/Quikr)", 
     "Public reselling platforms introduce non-student safety risks, logistics friction requiring travel into Tumakuru town, platform commission charges, and complete lack of campus trust."),
    ("Failure of Informal WhatsApp Groups", 
     "College WhatsApp/Telegram groups are chaotic, spam-flooded, lack category and price filters, have zero searchability, and expose student phone numbers publicly to thousands.")
]

card_coords = [
    (Inches(0.8), Inches(1.7), Inches(5.7), Inches(2.3)),
    (Inches(6.8), Inches(1.7), Inches(5.7), Inches(2.3)),
    (Inches(0.8), Inches(4.3), Inches(5.7), Inches(2.3)),
    (Inches(6.8), Inches(4.3), Inches(5.7), Inches(2.3))
]

for idx, (title, desc) in enumerate(problems):
    x, y, w, h = card_coords[idx]
    card = s2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, w, h)
    card.fill.solid()
    card.fill.fore_color.rgb = DARK_CARD
    card.line.color.rgb = CARD_BORDER
    card.line.width = Pt(1)
    
    tf = card.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.2)
    tf.margin_top = Inches(0.15)
    
    p = tf.paragraphs[0]
    p.text = f"{idx+1}. {title}"
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = LIGHT_BLUE
    
    p2 = tf.add_paragraph()
    p2.text = f"\n{desc}"
    p2.font.size = Pt(11)
    p2.font.color.rgb = WHITE

# ==========================================================
# SLIDE 3: STAGE 1 - EMPATHIZE (Full Abstract)
# ==========================================================
s3 = add_base_slide("STAGE 1: EMPATHIZE", "Complete Project Abstract (3-Paragraph Academic Synthesis)")

box3 = s3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.7), Inches(11.733), Inches(4.9))
box3.fill.solid()
box3.fill.fore_color.rgb = DARK_CARD
box3.line.color.rgb = CARD_BORDER

tf3 = box3.text_frame
tf3.word_wrap = True
tf3.margin_left = Inches(0.3)
tf3.margin_right = Inches(0.3)
tf3.margin_top = Inches(0.2)

abstract_paras = [
    ("PARAGRAPH 1: THE RECURRING CAMPUS FRICTION",
     "Every academic semester at Siddaganga Institute of Technology (SIT), Tumakuru, hundreds of graduating seniors and advancing students discard or leave behind valuable academic essentials—including prescribed VTU textbooks, handwritten lecture notes, engineering lab kits (analog and digital electronics), scientific calculators, drawing instruments, college blazers, and hostel room furniture. Simultaneously, newly admitted first-year and junior students spend excessive amounts purchasing these identical items brand new from commercial vendors outside campus, only to face the same disposal dilemma a few semesters later."),
    ("PARAGRAPH 2: LIMITATIONS OF EXISTING ALTERNATIVES",
     "Existing commercial exchange channels like OLX or Quikr fail in a closed campus ecosystem due to safety risks, scam vulnerabilities, logistical friction, and platform commission charges. Informal channels such as unorganized WhatsApp groups or hostel corridor word-of-mouth are chaotic, spam-heavy, lack cataloging, and offer no transaction history or accountability. There is no dedicated, authenticated, and secure marketplace tailored specifically to the geography, hostel blocks, and academic calendar of SIT Tumakuru."),
    ("PARAGRAPH 3: THE COLLEGE LOOP INNOVATION",
     "To solve this, College Loop was engineered as a hyperlocal, peer-to-peer campus marketplace accessible exclusively to SIT Tumakuru students verified through their University Seat Number (USN). The platform implements direct peer-to-peer UPI payments with auto-generated dynamic QR codes, mandatory seller profiling (incorporating hostel block selection), human-in-the-loop admin moderation, and an integrated dispute/support system. College Loop establishes a safe circular economy on campus, substantially cutting educational costs for juniors while ensuring zero waste.")
]

for idx, (head, text) in enumerate(abstract_paras):
    p = tf3.paragraphs[0] if idx == 0 else tf3.add_paragraph()
    p.text = f"{head}: " if idx != 0 else head
    p.font.size = Pt(10.5)
    p.font.bold = True
    p.font.color.rgb = LIGHT_BLUE
    
    p2 = tf3.add_paragraph()
    p2.text = text + ("\n" if idx < 2 else "")
    p2.font.size = Pt(10.5)
    p2.font.color.rgb = WHITE

# ==========================================================
# SLIDE 4: STAGE 2 - DEFINE (Stakeholder Personas & HMW)
# ==========================================================
s4 = add_base_slide("STAGE 2: DEFINE", "Stakeholder Personas & 'How Might We' Problem Statement")

# Left Column - Personas (3 Cards)
p_data = [
    ("Persona A: The Junior Buyer (e.g., 2nd Year CSE)",
     "• Profile: Resident of Hostel Block A, strict semester allowance.\n• Needs: Affordable VTU Math-III / DS textbooks & lab kits at 50-70% lower prices.\n• Requirement: Verified student sellers and quick handoffs at campus hostel gates."),
    ("Persona B: The Senior Seller (e.g., 4th Year ECE)",
     "• Profile: Vacating Hostel Block B, moving out of Tumakuru in 5 days.\n• Needs: Rapid mobile listing, zero platform cuts, and cash directly in bank account.\n• Requirement: Instant UPI settlement without awkward bargaining or non-student fraud."),
    ("Persona C: Campus Moderator (Faculty & Administration)",
     "• Profile: College discipline, anti-ragging, and student welfare governance.\n• Needs: Real-time oversight, scam prevention, and dispute resolution mechanisms.\n• Requirement: Centralized admin dashboard with complete audit trails.")
]

for idx, (title, body) in enumerate(p_data):
    y = Inches(1.7 + idx * 1.65)
    c = s4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), y, Inches(6.8), Inches(1.45))
    c.fill.solid()
    c.fill.fore_color.rgb = DARK_CARD
    c.line.color.rgb = CARD_BORDER
    
    tf = c.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.15)
    tf.margin_top = Inches(0.1)
    
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(11.5)
    p.font.bold = True
    p.font.color.rgb = LIGHT_BLUE
    
    p2 = tf.add_paragraph()
    p2.text = body
    p2.font.size = Pt(10)
    p2.font.color.rgb = WHITE

# Right Column - HMW Box
hmw_box = s4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(7.8), Inches(1.7), Inches(4.7), Inches(4.9))
hmw_box.fill.solid()
hmw_box.fill.fore_color.rgb = DARK_CARD
hmw_box.line.color.rgb = ROYAL_BLUE
hmw_box.line.width = Pt(2)

htf = hmw_box.text_frame
htf.word_wrap = True
htf.margin_left = Inches(0.25)
htf.margin_top = Inches(0.3)

p = htf.paragraphs[0]
p.text = "THE 'HOW MIGHT WE' (HMW) STATEMENT"
p.font.size = Pt(13)
p.font.bold = True
p.font.color.rgb = GOLD

p = htf.add_paragraph()
p.text = '\n"How might we create a safe, authenticated, and hyperlocal circular economy for SIT Tumakuru students to buy, sell, and reuse campus essentials directly with zero middlemen and zero commission fees?"'
p.font.size = Pt(14)
p.font.bold = True
p.font.color.rgb = WHITE

p = htf.add_paragraph()
p.text = "\nCore Constraints Solved:"
p.font.size = Pt(11)
p.font.bold = True
p.font.color.rgb = LIGHT_BLUE

constraints = [
    "1. Strict Campus Boundary: Restricted to 1SI/4SI USNs.",
    "2. Zero Escrow Risk: Direct peer-to-peer UPI transfer.",
    "3. Spatial Precision: Localized by SIT Hostel Blocks A-F.",
    "4. Human-in-the-Loop Moderation: Admin listing review."
]
for c in constraints:
    p = htf.add_paragraph()
    p.text = c
    p.font.size = Pt(10)
    p.font.color.rgb = SLATE_GRAY

# ==========================================================
# SLIDE 5: STAGE 2 - DEFINE (Functional Requirements Table)
# ==========================================================
s5 = add_base_slide("STAGE 2: DEFINE", "Summary of Functional Requirements (Complete Table)")

req_table = s5.shapes.add_table(6, 2, Inches(0.8), Inches(1.7), Inches(11.733), Inches(4.9)).table
req_table.columns[0].width = Inches(3.2)
req_table.columns[1].width = Inches(8.533)

# Header Row
req_table.cell(0, 0).text = "Functional Requirement"
req_table.cell(0, 1).text = "Technical Purpose & Execution in College Loop"

req_rows = [
    ("USN Authentication & Validation", "Validates university seat numbers against SIT Tumakuru patterns (1SI... / 4SI...) to restrict platform access strictly to campus students."),
    ("Seller Profile Guard", "Enforces mandatory submission of Phone, Email, Hostel Block (Block A-F / Day Scholar), and UPI ID before listing creation."),
    ("Dynamic UPI QR Engine", "Generates real-time, order-specific upi://pay QR codes and mobile deep links (GPay/PhonePe/Paytm) with seller VPA and exact amount."),
    ("Dual-Party Payment Verification", "Two-step protocol: Buyer marks 'I have paid', Seller confirms 'Payment Received', automatically transitioning item to Sold."),
    ("Admin Moderation Portal", "Empowers campus admins to approve or reject listings with explicit rejection reasons prior to public marketplace visibility.")
]

for row_idx, (fn, purpose) in enumerate(req_rows, start=1):
    req_table.cell(row_idx, 0).text = fn
    req_table.cell(row_idx, 1).text = purpose

for row in req_table.rows:
    for cell in row.cells:
        cell.fill.solid()
        cell.fill.fore_color.rgb = DARK_CARD
        for p in cell.text_frame.paragraphs:
            p.font.size = Pt(10.5)
            p.font.color.rgb = WHITE
            p.font.name = "Segoe UI"

for cell in req_table.rows[0].cells:
    cell.fill.fore_color.rgb = ROYAL_BLUE
    for p in cell.text_frame.paragraphs:
        p.font.bold = True
        p.font.size = Pt(11)

# ==========================================================
# SLIDE 6: STAGE 3 - IDEATE (AI Tools Exploration Table)
# ==========================================================
s6 = add_base_slide("STAGE 3: IDEATE", "Exploration & Documentation of AI Capabilities")

ai_table = s6.shapes.add_table(5, 4, Inches(0.8), Inches(1.7), Inches(11.733), Inches(4.9)).table
ai_table.columns[0].width = Inches(2.2)
ai_table.columns[1].width = Inches(1.8)
ai_table.columns[2].width = Inches(2.6)
ai_table.columns[3].width = Inches(5.133)

ai_headers = ["AI Tool Name", "Official Link", "Core Purpose", "Exact Use Case in College Loop Project"]
for c_idx, h in enumerate(ai_headers):
    ai_table.cell(0, c_idx).text = h

ai_data = [
    ("Google Antigravity / Gemini", "antigravity.google", "Agentic Coding & Full-Stack Logic", "Synthesized Next.js 15 App Router server actions, resolved compiler bugs, wrote SIT USN validation regex, and structured UPI URI protocols."),
    ("v0 by Vercel", "v0.dev", "Generative UI Prototyping", "Generated responsive component layouts for dark-mode marketplace feeds, product detail views, dynamic modal sheets, and accessible card grids."),
    ("Supabase AI Assistant", "supabase.com", "Database Schema & Security", "Wrote PostgreSQL tables, cascading foreign keys, Row Level Security (RLS) policies, and RPC stored functions (get_seller_contact, confirm_order_payment)."),
    ("ChatGPT (OpenAI)", "chatgpt.com", "Design Thinking Formulation", "Formulated 'How Might We' statements, empathy survey interview templates, and simulated edge-case testing scenarios for campus user flows.")
]

for r_idx, row in enumerate(ai_data, start=1):
    for c_idx, val in enumerate(row):
        ai_table.cell(r_idx, c_idx).text = val

for row in ai_table.rows:
    for cell in row.cells:
        cell.fill.solid()
        cell.fill.fore_color.rgb = DARK_CARD
        for p in cell.text_frame.paragraphs:
            p.font.size = Pt(10)
            p.font.color.rgb = WHITE
            p.font.name = "Segoe UI"

for cell in ai_table.rows[0].cells:
    cell.fill.fore_color.rgb = ROYAL_BLUE
    for p in cell.text_frame.paragraphs:
        p.font.bold = True
        p.font.size = Pt(10.5)

# ==========================================================
# SLIDE 7: STAGE 3 - IDEATE (Technical Architecture)
# ==========================================================
s7 = add_base_slide("STAGE 3: IDEATE", "Production System Architecture & Technology Stack")

arch_cards = [
    ("CLIENT LAYER (Next.js 15 + React 19)", 
     "• Mobile-first responsive UI built with Tailwind CSS v4.\n• Component primitives powered by Radix UI & Lucide Icons.\n• SIT Institutional Dark Theme (#0F172A backdrop with #1E40AF primary blue).\n• Zero-bundle client components with dynamic QR Canvas rendering."),
    ("SERVER & API LAYER (SSR & Server Actions)", 
     "• Next.js App Router with secure Server Actions for mutative operations.\n• Middleware session guard verifying authenticated student sessions.\n• Direct UPI URI Protocol generator: upi://pay?pa={upi_id}&pn={name}&am={amount}.\n• Dynamic deep links triggering native mobile apps (GPay, PhonePe, Paytm)."),
    ("DATABASE & STORAGE LAYER (Supabase PostgreSQL)", 
     "• Relational schema: profiles, listings, categories, wishlists, orders, tickets.\n• Strict Row Level Security (RLS) policies preventing data scraping.\n• Secure Definer Functions (get_seller_contact, confirm_order_payment).\n• Supabase Object Storage bucket (listing-images) for multi-photo uploads."),
    ("HOSTING & CI/CD PIPELINE (Vercel Cloud)", 
     "• Automated deployment pipeline linked directly to GitHub main branch.\n• Edge-optimized Serverless function execution across global nodes.\n• Environment variable segregation keeping Supabase keys secure.\n• Live Production URL: https://college-loop-eight.vercel.app")
]

for idx, (title, body) in enumerate(arch_cards):
    x, y, w, h = card_coords[idx]
    card = s7.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, w, h)
    card.fill.solid()
    card.fill.fore_color.rgb = DARK_CARD
    card.line.color.rgb = CARD_BORDER
    
    tf = card.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.2)
    tf.margin_top = Inches(0.15)
    
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = LIGHT_BLUE
    
    p2 = tf.add_paragraph()
    p2.text = f"\n{body}"
    p2.font.size = Pt(10)
    p2.font.color.rgb = WHITE

# ==========================================================
# HELPER FOR 4-QUADRANT SCREENSHOT COLLAGE SLIDES
# ==========================================================
def add_collage_slide(stage_tag, title_text, img_info):
    slide = add_base_slide(stage_tag, title_text)
    
    # 4 Quadrants positions
    q_coords = [
        (Inches(0.8), Inches(1.6), Inches(5.7), Inches(2.5)),
        (Inches(6.8), Inches(1.6), Inches(5.7), Inches(2.5)),
        (Inches(0.8), Inches(4.35), Inches(5.7), Inches(2.5)),
        (Inches(6.8), Inches(4.35), Inches(5.7), Inches(2.5))
    ]
    
    for idx, (page_num, label, desc) in enumerate(img_info):
        qx, qy, qw, qh = q_coords[idx]
        
        # Frame
        frame = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, qx, qy, qw, qh)
        frame.fill.solid()
        frame.fill.fore_color.rgb = DARK_CARD
        frame.line.color.rgb = CARD_BORDER
        frame.line.width = Pt(1)
        
        # Insert Image
        img_path = os.path.join(IMG_DIR, f"page_{page_num}.png")
        if os.path.exists(img_path):
            slide.shapes.add_picture(img_path, qx + Inches(0.1), qy + Inches(0.1), qw - Inches(0.2), qh - Inches(0.6))
        
        # Bottom label bar
        lbl = slide.shapes.add_textbox(qx + Inches(0.1), qy + qh - Inches(0.55), qw - Inches(0.2), Inches(0.45))
        ltf = lbl.text_frame
        ltf.word_wrap = True
        ltf.margin_top = 0
        ltf.margin_left = 0
        
        p = ltf.paragraphs[0]
        p.text = f"{label}: "
        p.font.bold = True
        p.font.size = Pt(9.5)
        p.font.color.rgb = LIGHT_BLUE
        
        p2 = ltf.add_paragraph()
        p2.text = desc
        p2.font.size = Pt(8.5)
        p2.font.color.rgb = WHITE
        
    return slide

# ==========================================================
# SLIDE 8: STAGE 4 - PROTOTYPE (Collage 1: Guest & Onboarding)
# ==========================================================
add_collage_slide(
    "STAGE 4: PROTOTYPE",
    "Guest Onboarding, USN Validation & Role Selection (Collage 1)",
    [
        (1, "Top-Left: Page 1 (/signup)", "Registration enforcing SIT USN regex (1SI22CS012 / 4SI...) with live format feedback."),
        (2, "Top-Right: Page 2 (/login)", "Credential login restricted strictly to registered SIT students."),
        (5, "Bottom-Left: Page 5 (/choose-mode)", "Post-auth bifurcation screen: 'I want to Buy' vs. 'I want to Sell'."),
        (20, "Bottom-Right: Page 20 (/dashboard)", "Unified student hub displaying active listings, open orders & support tickets.")
    ]
)

# ==========================================================
# SLIDE 9: STAGE 4 - PROTOTYPE (Collage 2: Buyer Experience & UPI)
# ==========================================================
add_collage_slide(
    "STAGE 4: PROTOTYPE",
    "Buyer Experience, Product Discovery & Direct UPI QR Flow (Collage 2)",
    [
        (3, "Top-Left: Page 3 (/browse)", "Marketplace feed with category & price filters (Gear Cycle ₹1000, Lab Coat ₹250)."),
        (14, "Top-Right: Page 14 (/listings/[id])", "Item detail page with multiple photos, condition rating (Fair/Good), and price."),
        (16, "Bottom-Left: Page 16 (/buy)", "Auto-generated dynamic UPI QR code with GPay/PhonePe deep links & 'I have paid' button."),
        (15, "Bottom-Right: Page 15 (/contact)", "Seller contact sheet revealing Hostel Block B and direct WhatsApp / Phone call buttons.")
    ]
)

# ==========================================================
# SLIDE 10: STAGE 4 - PROTOTYPE (Collage 3: Seller Dashboard)
# ==========================================================
add_collage_slide(
    "STAGE 4: PROTOTYPE",
    "Seller Dashboard, Quality Guardrails & Product Management (Collage 3)",
    [
        (22, "Top-Left: Page 22 (/profile)", "Seller Guardrail: Mandatory Phone, Hostel Block A, and UPI ID setup before listing."),
        (12, "Top-Right: Page 12 (/sell/new)", "Create listing form with title, description, condition, price, and multi-photo upload."),
        (11, "Bottom-Left: Page 11 (/sell)", "'My Products' inventory table displaying Available / Sold status badges & controls."),
        (19, "Bottom-Right: Page 19 (/browse)", "Navigation drawer showing logged-in USN 4SI26CS212 and instant mode switcher.")
    ]
)

# ==========================================================
# SLIDE 11: STAGE 4 - PROTOTYPE (Collage 4: Admin Moderation)
# ==========================================================
add_collage_slide(
    "STAGE 4: PROTOTYPE",
    "Campus Admin Governance, Transaction Auditing & Support (Collage 4)",
    [
        (6, "Top-Left: Page 6 (/admin)", "Admin overview: 7 registered students, 8 completed transactions, and demo data seeder."),
        (7, "Top-Right: Page 7 (/admin/users)", "Student user directory managing verified USNs (1SI24..., 4SI26...) and role elevation."),
        (9, "Bottom-Left: Page 9 (/admin/transactions)", "Transaction audit log displaying buyer, seller, amount, and order status."),
        (10, "Bottom-Right: Page 10 (/admin/support)", "In-house support ticket interface resolving payment queries and marking tickets resolved.")
    ]
)

# ==========================================================
# HELPER FOR 4-POINT VIVA DEFENSE SLIDES
# ==========================================================
def add_viva_slide(stage_tag, title_text, viva_points):
    slide = add_base_slide(stage_tag, title_text)
    
    v_coords = [
        (Inches(0.8), Inches(1.65), Inches(5.7), Inches(2.4)),
        (Inches(6.8), Inches(1.65), Inches(5.7), Inches(2.4)),
        (Inches(0.8), Inches(4.3), Inches(5.7), Inches(2.4)),
        (Inches(6.8), Inches(4.3), Inches(5.7), Inches(2.4))
    ]
    
    for idx, (num_str, q_title, slide_summary, viva_spoken) in enumerate(viva_points):
        vx, vy, vw, vh = v_coords[idx]
        vbox = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, vx, vy, vw, vh)
        vbox.fill.solid()
        vbox.fill.fore_color.rgb = DARK_CARD
        vbox.line.color.rgb = CARD_BORDER
        vbox.line.width = Pt(1)
        
        tf = vbox.text_frame
        tf.word_wrap = True
        tf.margin_left = Inches(0.2)
        tf.margin_top = Inches(0.12)
        
        p = tf.paragraphs[0]
        p.text = f"{num_str}. {q_title}"
        p.font.size = Pt(11.5)
        p.font.bold = True
        p.font.color.rgb = LIGHT_BLUE
        
        p = tf.add_paragraph()
        p.text = f"• Slide Summary: {slide_summary}"
        p.font.size = Pt(9.5)
        p.font.color.rgb = WHITE
        
        p = tf.add_paragraph()
        p.text = f'• Spoken Defense: "{viva_spoken}"'
        p.font.size = Pt(9)
        p.font.color.rgb = SLATE_GRAY
        
    return slide

# ==========================================================
# SLIDE 12: STAGE 5 - TEST (Viva Points 1 to 4)
# ==========================================================
add_viva_slide(
    "STAGE 5: TEST & EVALUATE",
    "IDT Lab Viva Defense: AI Capabilities & Problem Discovery (Points 1–4)",
    [
        ("Point 1", "Exploring AI Capabilities",
         "Agentic code synthesis, automated debugging, and full-stack software development acceleration.",
         "We used agentic AI to synthesize Next.js 15 server actions, write PostgreSQL RLS policies, and debug async race conditions, shortening our development cycle from weeks to days."),
        ("Point 2", "List of Free-to-Try AI Tools Explored",
         "Google Antigravity/Gemini, v0 by Vercel, Supabase AI, ChatGPT 4o-mini.",
         "We leveraged v0 for UI wireframes, ChatGPT/Gemini for persona mapping, and Supabase AI for database triggers without cloud infrastructure costs."),
        ("Point 3", "AI Tools Documentation (Name, Link, Purpose)",
         "Structured log maintained covering prompts, code outputs, and architecture mappings.",
         "We maintained logs of our prompts: Antigravity for server actions and UPI protocols, v0 for responsive components, and Supabase AI for secure stored procedures."),
        ("Point 4", "Real-World Problem Identification Techniques",
         "Empathy interviews, campus ethnographic observation, journey mapping, 5-Whys analysis.",
         "We observed student behavior at SIT hostel gates during semester ends, conducted cross-branch interviews, and used 5-Whys analysis to diagnose why OLX and WhatsApp fail on campus.")
    ]
)

# ==========================================================
# SLIDE 13: STAGE 5 - TEST (Viva Points 5 to 8)
# ==========================================================
add_viva_slide(
    "STAGE 5: TEST & EVALUATE",
    "IDT Lab Viva Defense: Field Research & Problem Scenarios (Points 5–8)",
    [
        ("Point 5", "Analyze Sample AI Problem Scenario",
         "A 3rd-sem EC student needs an analog kit; an 8th-sem senior in Block C leaves one behind.",
         "A junior needs an analog lab kit worth ₹1,200 from town, but a passing-out senior in Block C discards one as scrap. College Loop bridges this exact resource gap."),
        ("Point 6", "Example Problems Identified",
         "High VTU book costs, severe hostel waste, scam risks in unverified groups, platform fees.",
         "We identified four core frictions: academic inflation, physical clutter in SIT hostels, lack of student identity verification, and payment settlement friction."),
        ("Point 7", "Field Data Collection & User Need Analysis",
         "Survey across SIT hostels and day scholars (Sample size: 50+ students).",
         "50+ SIT students were surveyed: 92% had unused academic items, 88% preferred buying from campus seniors, and 95% demanded zero-commission UPI payments."),
        ("Point 8", "Interview Templates & User Feedback Sheets",
         "Focused on trust criteria, price thresholds, and handoff safety.",
         "Our interview sheets revealed that students will not transact unless they know the seller is an authentic SIT student verified by USN living in their hostel vicinity.")
    ]
)

# ==========================================================
# SLIDE 14: STAGE 5 - TEST (Viva Points 9 to 12)
# ==========================================================
add_viva_slide(
    "STAGE 5: TEST & EVALUATE",
    "IDT Lab Viva Defense: Formulation, Justification & Scope (Points 9–12)",
    [
        ("Point 9", "Documentation with Supporting Evidence",
         "Survey distributions, screenshots of WhatsApp groups, photos of abandoned hostel books.",
         "Our evidence package includes survey response distributions, chaotic WhatsApp screenshots, and actual transaction audit logs from our live Vercel production deployment."),
        ("Point 10", "Converting Problems into Focused Problem Statements",
         "Formulated using Point-of-View (POV) and How-Might-We (HMW) frameworks.",
         "We framed our POV: 'SIT students need a verified, zero-commission campus exchange because public platforms lack security, proximity, and trust.' This drove our feature set."),
        ("Point 11", "Justify the Chosen Problem with Presentation",
         "Evaluated against Design Thinking pillars: Desirability, Feasibility, and Viability.",
         "This problem is Desirable (high recurring student demand), Feasible (runs seamlessly on Next.js/Supabase/UPI rails), and Viable (zero operating capital required)."),
        ("Point 12", "Finalized Problem Statement with Objectives & Scope",
         "Hyperlocal circular economy exclusively for SIT Tumakuru with UPI exchange.",
         "Our objective was to deliver a production-grade, deployed platform that validates student USNs, enforces admin approvals, and enables direct payments to seller UPI.")
    ]
)

# ==========================================================
# SLIDE 15: CONCLUSION, SUSTAINABILITY & ACKNOWLEDGEMENTS
# ==========================================================
s15 = add_base_slide("STAGE 5: CONCLUSION", "Campus Sustainability Impact, Acknowledgements & Live Links")

# Left Box - Deliverables & Impact
imp_box = s15.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.7), Inches(5.7), Inches(4.9))
imp_box.fill.solid()
imp_box.fill.fore_color.rgb = DARK_CARD
imp_box.line.color.rgb = CARD_BORDER

itf = imp_box.text_frame
itf.word_wrap = True
itf.margin_left = Inches(0.2)
itf.margin_top = Inches(0.2)

p = itf.paragraphs[0]
p.text = "KEY DELIVERABLES & SUSTAINABILITY IMPACT"
p.font.size = Pt(13)
p.font.bold = True
p.font.color.rgb = LIGHT_BLUE

impact_points = [
    ("• 50–70% Student Cost Savings:", " Juniors save significantly on textbooks, calculators, and lab gear compared to commercial store prices."),
    ("• Circular Campus Ecology:", " Diverts hundreds of kilograms of books, lab hardware, and furniture from Tumakuru landfills every semester."),
    ("• Trusted Campus Handoffs:", " 100% USN-verified exchanges conducted safely at SIT hostel gates (Blocks A–F), canteen, or library."),
    ("• Financial Sovereignty:", " Direct bank-to-bank UPI transfers with zero platform cuts or escrow lock-ins.")
]

for title, body in impact_points:
    p = itf.add_paragraph()
    p.text = f"\n{title}"
    p.font.bold = True
    p.font.size = Pt(11)
    p.font.color.rgb = WHITE
    p2 = itf.add_paragraph()
    p2.text = body
    p2.font.size = Pt(10)
    p2.font.color.rgb = SLATE_GRAY

# Right Box - Acknowledgement & Links
ack_box = s15.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.8), Inches(1.7), Inches(5.7), Inches(4.9))
ack_box.fill.solid()
ack_box.fill.fore_color.rgb = DARK_CARD
ack_box.line.color.rgb = CARD_BORDER

atf = ack_box.text_frame
atf.word_wrap = True
atf.margin_left = Inches(0.25)
atf.margin_top = Inches(0.2)

p = atf.paragraphs[0]
p.text = "SPECIAL ACKNOWLEDGEMENT"
p.font.size = Pt(13)
p.font.bold = True
p.font.color.rgb = GOLD

p = atf.add_paragraph()
p.text = "\nWe express our sincere gratitude to our tutor Prof. S. P. GURURAJ (Assistant Professor, Dept. of CSE) for his continuous mentorship, review, and valuable insights throughout the Innovation & Design Thinking (IDT) laboratory sessions."
p.font.size = Pt(11)
p.font.color.rgb = WHITE

p = atf.add_paragraph()
p.text = "\nPROJECT REPOSITORIES & LIVE DEPLOYMENT:"
p.font.size = Pt(11.5)
p.font.bold = True
p.font.color.rgb = LIGHT_BLUE

p = atf.add_paragraph()
p.text = "• Live Application URL:\n  https://college-loop-eight.vercel.app\n\n• GitHub Source Code:\n  https://github.com/sujalsitlabs/college-loop"
p.font.size = Pt(11)
p.font.color.rgb = WHITE

p = atf.add_paragraph()
p.text = "\nThank you! The team is now open for evaluation & live demo."
p.font.size = Pt(12)
p.font.bold = True
p.font.color.rgb = GOLD

# Save presentation
output_pptx = r"d:\college-loop\College_Loop_IDT_Presentation.pptx"
prs.save(output_pptx)
print("SUCCESSFULLY CREATED PPTX AT:", output_pptx)
