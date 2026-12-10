import os
import io
from datetime import datetime
from reportlab.lib.pagesizes import letter, A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image as RLImage
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

def generate_digital_receipt_pdf(pickup_dict: dict) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, rightMargin=36, leftMargin=36, topMargin=36, bottomMargin=36)
    
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'ReceiptTitle',
        parent=styles['Heading1'],
        fontSize=20,
        textColor=colors.HexColor('#059669'), # Emerald-600
        alignment=1, # Center
        spaceAfter=14
    )
    normal_style = styles['Normal']
    bold_style = ParagraphStyle('BoldNormal', parent=styles['Normal'], fontName='Helvetica-Bold')

    story = []
    
    story.append(Paragraph("ECOCYCLE", title_style))
    story.append(Paragraph("Official Doorstep Scrap Collection Receipt", ParagraphStyle('Sub', alignment=1, fontSize=11, textColor=colors.gray, spaceAfter=20)))
    story.append(Spacer(1, 10))
    
    # Receipt metadata table
    ref = pickup_dict.get("booking_reference", "EC-REF")
    receipt_no = pickup_dict.get("digital_receipt_number", f"REC-{ref}")
    date_str = str(pickup_dict.get("pickup_date", datetime.utcnow().strftime("%Y-%m-%d")))
    
    data = [
        [Paragraph("<b>Receipt Number:</b>", normal_style), Paragraph(receipt_no, normal_style), Paragraph("<b>Date:</b>", normal_style), Paragraph(date_str, normal_style)],
        [Paragraph("<b>Booking Ref:</b>", normal_style), Paragraph(ref, normal_style), Paragraph("<b>Payment Mode:</b>", normal_style), Paragraph(pickup_dict.get("payment_mode", "UPI").upper(), normal_style)],
        [Paragraph("<b>Citizen Name:</b>", normal_style), Paragraph(pickup_dict.get("citizen_name", "Citizen"), normal_style), Paragraph("<b>Collector:</b>", normal_style), Paragraph(pickup_dict.get("collector_name", "EcoCycle Collector"), normal_style)],
    ]
    t1 = Table(data, colWidths=[110, 150, 100, 150])
    t1.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#f8fafc')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#e2e8f0')),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#e2e8f0')),
        ('PADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t1)
    story.append(Spacer(1, 15))
    
    # Waste Details table
    category = pickup_dict.get("category_name", "Scrap Material")
    weight = f"{pickup_dict.get('actual_weight_kg') or pickup_dict.get('estimated_weight_kg', 0)} kg"
    amount = f"₹ {pickup_dict.get('final_amount') or pickup_dict.get('estimated_amount', 0):.2f}"
    carbon = f"{pickup_dict.get('carbon_saved_kg', 0):.2f} kg CO2e"
    points = f"{pickup_dict.get('eco_points_awarded', 0)} Points"
    
    item_data = [
        [Paragraph("<b>Material Category</b>", bold_style), Paragraph("<b>Weight</b>", bold_style), Paragraph("<b>CO2 Saved</b>", bold_style), Paragraph("<b>Eco Points</b>", bold_style), Paragraph("<b>Total Payout</b>", bold_style)],
        [Paragraph(category, normal_style), Paragraph(weight, normal_style), Paragraph(carbon, normal_style), Paragraph(points, normal_style), Paragraph(amount, bold_style)]
    ]
    t2 = Table(item_data, colWidths=[150, 80, 100, 80, 100])
    t2.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#10b981')),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#d1d5db')),
        ('PADDING', (0,0), (-1,-1), 8),
        ('ALIGN', (1,0), (-1,-1), 'CENTER'),
    ]))
    story.append(t2)
    story.append(Spacer(1, 25))
    
    story.append(Paragraph("Thank you for contributing to India's Clean & Circular Economy!", ParagraphStyle('FooterMsg', alignment=1, fontName='Helvetica-Oblique', textColor=colors.HexColor('#059669'))))
    story.append(Paragraph("Smart India Hackathon 2026 | Verified by Municipal Solid Waste Governance", ParagraphStyle('FooterSub', alignment=1, fontSize=9, textColor=colors.gray, spaceBefore=4)))
    
    doc.build(story)
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes
