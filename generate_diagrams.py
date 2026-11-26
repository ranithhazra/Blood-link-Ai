import os
import matplotlib.pyplot as plt
import matplotlib.patches as patches

out_dir = r'c:\Users\hp\Desktop\Blood_Link-main\BloodLink_AI_Project_Report'
os.makedirs(out_dir, exist_ok=True)

def create_architecture_diagram():
    fig, ax = plt.subplots(figsize=(14, 10), dpi=300)
    ax.set_xlim(0, 14)
    ax.set_ylim(0, 11)
    ax.axis('off')

    ax.text(7, 10.5, "BLOODLINK AI – MULTI-TIER SYSTEM ARCHITECTURE", 
            ha='center', va='center', fontsize=16, fontweight='bold', color='#1e293b', fontfamily='serif')
    ax.text(7, 10.1, "High-Availability Real-Time Coordination & Healthcare Delivery Platform", 
            ha='center', va='center', fontsize=10, fontstyle='italic', color='#64748b', fontfamily='serif')

    c_client, c_client_b = '#eff6ff', '#3b82f6'
    c_sec, c_sec_b = '#fef2f2', '#ef4444'
    c_app, c_app_b = '#f0fdf4', '#22c55e'
    c_data, c_data_b = '#faf5ff', '#a855f7'

    # Tier 1: Client Presentation Layer
    rect1 = patches.FancyBboxPatch((0.5, 7.6), 13, 2.1, boxstyle="round,pad=0.15", ec=c_client_b, fc=c_client, lw=1.5)
    ax.add_patch(rect1)
    ax.text(0.8, 9.4, "TIER 1: PRESENTATION & CLIENT LAYER (React 18 + Vite 5)", fontsize=11, fontweight='bold', color='#1e3a8a')
    
    components_t1 = [
        ("Public Portal\n(Home, Find Blood, About)", 0.8, 7.8, 2.7, 1.3),
        ("Role Dashboards\n(Donor, Hospital, Blood Bank)", 3.8, 7.8, 3.2, 1.3),
        ("Mapping & Geolocation\n(Leaflet + OpenStreetMap)", 7.3, 7.8, 3.0, 1.3),
        ("Real-time Push Client\n(Socket.IO Client & Context)", 10.6, 7.8, 2.6, 1.3)
    ]
    for title, x, y, w, h in components_t1:
        box = patches.FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.1", ec='#93c5fd', fc='#ffffff', lw=1)
        ax.add_patch(box)
        ax.text(x + w/2, y + h/2, title, ha='center', va='center', fontsize=8.5, fontweight='bold', color='#1e293b')

    for x in [2.15, 5.4, 8.8, 11.9]:
        ax.annotate('', xy=(x, 6.7), xytext=(x, 7.6),
                    arrowprops=dict(arrowstyle="->", lw=1.5, color='#475569'))
    ax.text(7, 7.15, "HTTPS REST Requests (JSON) / WSS Bidirectional Socket Handshakes", 
            ha='center', va='center', fontsize=8, color='#475569', backgroundcolor='#ffffff')

    # Tier 2: Gateway, Security & Middleware
    rect2 = patches.FancyBboxPatch((0.5, 5.0), 13, 1.5, boxstyle="round,pad=0.15", ec=c_sec_b, fc=c_sec, lw=1.5)
    ax.add_patch(rect2)
    ax.text(0.8, 6.25, "TIER 2: API GATEWAY, ROUTING & SECURITY MIDDLEWARE (Express.js)", fontsize=11, fontweight='bold', color='#991b1b')

    components_t2 = [
        ("Vite Dev / Reverse Proxy\n(Port 3000 -> 5000)", 0.8, 5.2, 2.7, 0.9),
        ("JWT Auth Verification\n(Bearer Token Guard)", 3.8, 5.2, 3.0, 0.9),
        ("Role Access Controller\n(Donor/Hospital/Bank/Admin)", 7.1, 5.2, 3.2, 0.9),
        ("Fast-Fail DB Guard\n(Instant 503 on Disconnect)", 10.6, 5.2, 2.6, 0.9)
    ]
    for title, x, y, w, h in components_t2:
        box = patches.FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.1", ec='#fca5a5', fc='#ffffff', lw=1)
        ax.add_patch(box)
        ax.text(x + w/2, y + h/2, title, ha='center', va='center', fontsize=8, fontweight='bold', color='#1e293b')

    for x in [2.15, 5.3, 8.7, 11.9]:
        ax.annotate('', xy=(x, 4.3), xytext=(x, 5.0),
                    arrowprops=dict(arrowstyle="->", lw=1.5, color='#475569'))

    # Tier 3: Core Application & Real-time Services
    rect3 = patches.FancyBboxPatch((0.5, 2.3), 13, 1.8, boxstyle="round,pad=0.15", ec=c_app_b, fc=c_app, lw=1.5)
    ax.add_patch(rect3)
    ax.text(0.8, 3.85, "TIER 3: CORE APPLICATION & REAL-TIME DISPATCH ENGINE (Node.js)", fontsize=11, fontweight='bold', color='#166534')

    components_t3 = [
        ("Auth & Profile Service\n(bcrypt Password Hashing)", 0.8, 2.5, 2.7, 1.1),
        ("Intelligent Donor Matcher\n(Haversine Geo-distance)", 3.8, 2.5, 3.0, 1.1),
        ("Medical Cooldown Engine\n(90-Day Clearance Interval)", 7.1, 2.5, 3.2, 1.1),
        ("Socket.IO Event Engine\n(Targeted Room Multicast)", 10.6, 2.5, 2.6, 1.1)
    ]
    for title, x, y, w, h in components_t3:
        box = patches.FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.1", ec='#86efac', fc='#ffffff', lw=1)
        ax.add_patch(box)
        ax.text(x + w/2, y + h/2, title, ha='center', va='center', fontsize=8, fontweight='bold', color='#1e293b')

    for x in [2.15, 5.3, 8.7, 11.9]:
        ax.annotate('', xy=(x, 1.7), xytext=(x, 2.3),
                    arrowprops=dict(arrowstyle="->", lw=1.5, color='#475569'))
    ax.text(7, 1.95, "Mongoose ODM Layer (BSON / TLS Encrypted Connection Pools)", 
            ha='center', va='center', fontsize=8, color='#475569', backgroundcolor='#ffffff')

    # Tier 4: Database & Persistence Layer
    rect4 = patches.FancyBboxPatch((0.5, 0.3), 13, 1.3, boxstyle="round,pad=0.15", ec=c_data_b, fc=c_data, lw=1.5)
    ax.add_patch(rect4)
    ax.text(0.8, 1.35, "TIER 4: CLOUD PERSISTENCE & DATA LAYER (MongoDB Atlas Cloud Cluster)", fontsize=11, fontweight='bold', color='#6b21a8')

    models = [
        "Users & Auth",
        "Donors (Coords)",
        "Hospitals",
        "Blood Banks",
        "Inventory Lots",
        "Emergency Requisitions"
    ]
    for i, m in enumerate(models):
        w = 1.9
        x = 0.8 + i * 2.05
        box = patches.FancyBboxPatch((x, 0.45), w, 0.75, boxstyle="round,pad=0.08", ec='#d8b4fe', fc='#ffffff', lw=1)
        ax.add_patch(box)
        ax.text(x + w/2, 0.825, m, ha='center', va='center', fontsize=7.5, fontweight='bold', color='#1e293b')

    plt.tight_layout()
    arch_path = os.path.join(out_dir, 'BloodLink_AI_Architecture.png')
    plt.savefig(arch_path, bbox_inches='tight', dpi=300)
    plt.close()
    print(f"Architecture diagram created: {arch_path}")

def create_user_workflow_diagram():
    fig, ax = plt.subplots(figsize=(12, 6), dpi=300)
    ax.set_xlim(0, 12)
    ax.set_ylim(0, 6)
    ax.axis('off')

    ax.text(6, 5.6, "BLOODLINK AI – ROLE-BASED USER WORKFLOW", 
            ha='center', va='center', fontsize=14, fontweight='bold', color='#0f172a', fontfamily='serif')

    steps = [
        ("Portal Landing\n& Discovery\n(Search Repos)", 1.0, 3.2, 1.8, 1.2, '#e0f2fe', '#0284c7'),
        ("Role Authentication\n(JWT Login / Register\nDonor/Hospital/Bank)", 3.4, 3.2, 2.0, 1.2, '#fef3c7', '#d97706'),
        ("Role Dashboard\n(Donor Clearance,\nHospital Requisition,\nBank Inventory)", 6.0, 3.2, 2.2, 1.2, '#dcfce7', '#16a34a'),
        ("Operational Action\n(Dispatch Emergency,\nPledge Depot Stock,\nAccept Request)", 8.8, 3.2, 2.2, 1.2, '#fee2e2', '#dc2626')
    ]

    for title, x, y, w, h, bg, border in steps:
        box = patches.FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.1", ec=border, fc=bg, lw=1.5)
        ax.add_patch(box)
        ax.text(x + w/2, y + h/2, title, ha='center', va='center', fontsize=8.5, fontweight='bold', color='#1e293b')

    for x_start in [2.8, 5.4, 8.2]:
        ax.annotate('', xy=(x_start + 0.6, 3.8), xytext=(x_start, 3.8),
                    arrowprops=dict(arrowstyle="->", lw=2, color='#475569'))

    # Sub-workflows
    roles = [
        ("DONOR:\n• View eligibility & cooldown\n• Receive emergency alerts\n• Accept matches & view history", 1.5, 0.5, 2.8, 1.8, '#f0fdf4', '#22c55e'),
        ("HOSPITAL:\n• Broadcast emergency needs\n• Specify blood group/component\n• Track donor & bank pledges", 4.6, 0.5, 2.8, 1.8, '#eff6ff', '#3b82f6'),
        ("BLOOD BANK:\n• Track units across blood groups\n• Update stock levels in real time\n• Fulfill emergency hospital calls", 7.7, 0.5, 2.8, 1.8, '#faf5ff', '#a855f7')
    ]

    for text, x, y, w, h, bg, border in roles:
        box = patches.FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.1", ec=border, fc=bg, lw=1)
        ax.add_patch(box)
        ax.text(x + 0.15, y + h - 0.25, text, ha='left', va='top', fontsize=7.5, color='#1e293b', linespacing=1.3)

    plt.tight_layout()
    path = os.path.join(out_dir, 'BloodLink_AI_User_Workflow.png')
    plt.savefig(path, bbox_inches='tight', dpi=300)
    plt.close()
    print(f"User workflow diagram created: {path}")

def create_donor_matching_diagram():
    fig, ax = plt.subplots(figsize=(12, 7), dpi=300)
    ax.set_xlim(0, 12)
    ax.set_ylim(0, 7)
    ax.axis('off')

    ax.text(6, 6.6, "INTELLIGENT DONOR MATCHING & COOLDOWN LOGIC", 
            ha='center', va='center', fontsize=14, fontweight='bold', color='#0f172a', fontfamily='serif')

    steps = [
        ("Step 1: Emergency Blood Requisition\nHospital posts patient blood request\n(Blood Group, Component, Coords, Urgency)", 6, 5.6, 6.0, 0.9, '#fee2e2', '#ef4444'),
        ("Step 2: Compatibility Matrix Filter\nCheck ABO/Rh blood group compatibility rules\n(e.g., O- universal donor, AB+ universal recipient)", 6, 4.4, 6.0, 0.9, '#fef3c7', '#f59e0b'),
        ("Step 3: Medical Cooldown Validation\nCheck days since last donation: (Date.now - lastDonationDate) >= 90 days\nExclude active cooldown donors; flag eligible donors", 6, 3.2, 6.0, 0.9, '#dcfce7', '#10b981'),
        ("Step 4: Haversine Geospatial Geodesic Filter\nd = 2R · arcsin(√(sin²(Δφ/2) + cos φ1 · cos φ2 · sin²(Δλ/2)))\nFilter eligible donors within requisition search radius (default 10 km)", 6, 2.0, 6.0, 0.9, '#e0f2fe', '#0ea5e9'),
        ("Step 5: Socket.IO Targeted Multicast Alert\nPush notification emitted to matched donor rooms with distance\nIn-app alert banner & real-time dispatch response", 6, 0.8, 6.0, 0.9, '#f3e8ff', '#a855f7')
    ]

    for title, cx, cy, w, h, bg, border in steps:
        x, y = cx - w/2, cy - h/2
        box = patches.FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.1", ec=border, fc=bg, lw=1.5)
        ax.add_patch(box)
        ax.text(cx, cy, title, ha='center', va='center', fontsize=8, fontweight='bold', color='#0f172a', linespacing=1.2)

    for y_arrow in [5.15, 3.95, 2.75, 1.55]:
        ax.annotate('', xy=(6, y_arrow - 0.25), xytext=(6, y_arrow + 0.05),
                    arrowprops=dict(arrowstyle="->", lw=2, color='#475569'))

    plt.tight_layout()
    path = os.path.join(out_dir, 'BloodLink_AI_Donor_Matching_Workflow.png')
    plt.savefig(path, bbox_inches='tight', dpi=300)
    plt.close()
    print(f"Donor matching diagram created: {path}")

def create_emergency_workflow_diagram():
    fig, ax = plt.subplots(figsize=(12, 6), dpi=300)
    ax.set_xlim(0, 12)
    ax.set_ylim(0, 6)
    ax.axis('off')

    ax.text(6, 5.6, "EMERGENCY BLOOD REQUISITION LIFECYCLE (FINITE STATE MACHINE)", 
            ha='center', va='center', fontsize=14, fontweight='bold', color='#0f172a', fontfamily='serif')

    states = [
        ("OPEN\n(Requisition Created,\nDonors Alerted)", 1.5, 3.2, 2.2, 1.2, '#fee2e2', '#ef4444'),
        ("DONOR_MATCHED\n(Donor Accepted Requisition;\nHospital Details Exchanged)", 5.0, 3.2, 2.5, 1.2, '#fef3c7', '#f59e0b'),
        ("FULFILLED\n(Donation Completed,\nCooldown Initiated,\nCertificate Issued)", 8.8, 3.2, 2.4, 1.2, '#dcfce7', '#10b981')
    ]

    for title, x, y, w, h, bg, border in states:
        box = patches.FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.1", ec=border, fc=bg, lw=1.5)
        ax.add_patch(box)
        ax.text(x + w/2, y + h/2, title, ha='center', va='center', fontsize=8.5, fontweight='bold', color='#0f172a', linespacing=1.2)

    ax.annotate('', xy=(5.0, 3.8), xytext=(3.7, 3.8),
                arrowprops=dict(arrowstyle="->", lw=2, color='#475569'))
    ax.text(4.35, 4.1, "Donor Accepts\nvia UI Modal", ha='center', va='center', fontsize=7.5, color='#475569')

    ax.annotate('', xy=(8.8, 3.8), xytext=(7.5, 3.8),
                arrowprops=dict(arrowstyle="->", lw=2, color='#475569'))
    ax.text(8.15, 4.1, "Hospital Confirms\nTransfusion", ha='center', va='center', fontsize=7.5, color='#475569')

    # Cancellation flow
    cancel_box = patches.FancyBboxPatch((5.15, 0.8), 2.2, 1.1, boxstyle="round,pad=0.1", ec='#64748b', fc='#f1f5f9', lw=1.5)
    ax.add_patch(cancel_box)
    ax.text(6.25, 1.35, "CANCELLED\n(Requirement Resolved\nor Patient Discharged)", ha='center', va='center', fontsize=8, fontweight='bold', color='#475569')

    ax.annotate('', xy=(5.3, 1.9), xytext=(2.6, 3.2),
                arrowprops=dict(arrowstyle="->", lw=1.5, color='#dc2626', linestyle='dashed'))
    ax.text(3.4, 2.1, "Cancelled by Hospital", fontsize=7.5, color='#dc2626')

    plt.tight_layout()
    path = os.path.join(out_dir, 'BloodLink_AI_Emergency_Workflow.png')
    plt.savefig(path, bbox_inches='tight', dpi=300)
    plt.close()
    print(f"Emergency workflow diagram created: {path}")

def create_database_er_diagram():
    fig, ax = plt.subplots(figsize=(13, 8), dpi=300)
    ax.set_xlim(0, 13)
    ax.set_ylim(0, 8)
    ax.axis('off')

    ax.text(6.5, 7.6, "BLOODLINK AI – DATABASE ENTITY RELATIONSHIP SCHEMA", 
            ha='center', va='center', fontsize=14, fontweight='bold', color='#0f172a', fontfamily='serif')

    entities = [
        ("User", 0.5, 4.5, 2.5, 2.4, '#eff6ff', '#3b82f6', [
            "_id: ObjectId (PK)",
            "name: String",
            "email: String (Unique)",
            "password: String (bcrypt)",
            "role: Enum (donor, hospital, etc)",
            "donorProfileId: Ref -> Donor",
            "hospitalId: Ref -> Hospital",
            "bloodBankId: Ref -> BloodBank"
        ]),
        ("Donor", 3.7, 4.5, 2.7, 2.4, '#f0fdf4', '#22c55e', [
            "_id: ObjectId (PK)",
            "name: String",
            "bloodGroup: Enum (A+, O-, etc)",
            "phone: String",
            "location: {lat, lng}",
            "lastDonationDate: Date",
            "donationCount: Number",
            "donationHistory: Array"
        ]),
        ("Hospital", 7.1, 4.5, 2.5, 2.4, '#fef2f2', '#ef4444', [
            "_id: ObjectId (PK)",
            "name: String",
            "address: String",
            "phone: String",
            "location: {lat, lng}",
            "totalRequests: Number",
            "fulfilledRequests: Number"
        ]),
        ("BloodBank", 10.1, 4.5, 2.4, 2.4, '#faf5ff', '#a855f7', [
            "_id: ObjectId (PK)",
            "name: String",
            "address: String",
            "phone: String",
            "location: {lat, lng}",
            "operatingHours: String",
            "verified: Boolean"
        ]),
        ("EmergencyRequest", 3.7, 1.0, 3.8, 2.7, '#fff7ed', '#ea580c', [
            "_id: ObjectId (PK)",
            "hospitalId: Ref -> Hospital",
            "bloodGroup: Enum (A+, O-, etc)",
            "component: Enum (WHOLE_BLOOD, etc)",
            "unitsRequired: Number",
            "urgency: Enum (CRITICAL, URGENT)",
            "status: Enum (OPEN, DONOR_MATCHED, etc)",
            "location: {lat, lng}",
            "matchedDonorId: Ref -> Donor"
        ]),
        ("BloodInventory", 8.2, 1.0, 3.8, 2.7, '#f0fdfa', '#0d9488', [
            "_id: ObjectId (PK)",
            "bloodBankId: Ref -> BloodBank",
            "bloodGroup: Enum (A+, O-, etc)",
            "component: Enum (WHOLE_BLOOD, etc)",
            "units: Number",
            "expiryDate: Date",
            "status: Enum (AVAILABLE, EXPIRING, etc)"
        ])
    ]

    for title, x, y, w, h, bg, border, fields in entities:
        box = patches.FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.1", ec=border, fc=bg, lw=1.5)
        ax.add_patch(box)
        ax.text(x + w/2, y + h - 0.25, title, ha='center', va='center', fontsize=9.5, fontweight='bold', color='#0f172a')
        
        line_y = y + h - 0.45
        ax.plot([x + 0.1, x + w - 0.1], [line_y, line_y], color=border, lw=1)
        
        for i, field in enumerate(fields):
            ax.text(x + 0.15, line_y - 0.22 * (i + 1), field, ha='left', va='center', fontsize=6.8, color='#334155')

    # Connecting relations
    # User -> Donor
    ax.annotate('', xy=(3.7, 5.7), xytext=(3.0, 5.7), arrowprops=dict(arrowstyle="<->", lw=1.2, color='#3b82f6'))
    # Donor -> EmergencyRequest
    ax.annotate('', xy=(4.8, 3.7), xytext=(4.8, 4.5), arrowprops=dict(arrowstyle="->", lw=1.2, color='#22c55e'))
    # Hospital -> EmergencyRequest
    ax.annotate('', xy=(6.8, 3.7), xytext=(7.8, 4.5), arrowprops=dict(arrowstyle="->", lw=1.2, color='#ef4444'))
    # BloodBank -> BloodInventory
    ax.annotate('', xy=(10.5, 3.7), xytext=(11.0, 4.5), arrowprops=dict(arrowstyle="->", lw=1.2, color='#a855f7'))

    plt.tight_layout()
    path = os.path.join(out_dir, 'BloodLink_AI_Database_ER.png')
    plt.savefig(path, bbox_inches='tight', dpi=300)
    plt.close()
    print(f"Database ER diagram created: {path}")

create_architecture_diagram()
create_user_workflow_diagram()
create_donor_matching_diagram()
create_emergency_workflow_diagram()
create_database_er_diagram()
print("All 5 diagrams successfully generated!")
