"""
services/reporting.py
Professional PDF report generation for Lumina analysis reports.
"""

from __future__ import annotations

from io import BytesIO

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    ListFlowable,
    ListItem,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


def _build_styles():
    styles = getSampleStyleSheet()
    styles.add(
        ParagraphStyle(
            name="LuminaTitle",
            parent=styles["Title"],
            fontName="Helvetica-Bold",
            fontSize=24,
            leading=30,
            textColor=colors.HexColor("#0f172a"),
            spaceAfter=8,
        )
    )
    styles.add(
        ParagraphStyle(
            name="LuminaSubtitle",
            parent=styles["BodyText"],
            fontSize=10,
            leading=14,
            textColor=colors.HexColor("#475569"),
            spaceAfter=6,
        )
    )
    styles.add(
        ParagraphStyle(
            name="LuminaHeading",
            parent=styles["Heading2"],
            fontName="Helvetica-Bold",
            fontSize=13,
            leading=18,
            textColor=colors.HexColor("#111827"),
            spaceBefore=8,
            spaceAfter=6,
        )
    )
    styles.add(
        ParagraphStyle(
            name="LuminaBody",
            parent=styles["BodyText"],
            fontSize=10.5,
            leading=15,
            textColor=colors.HexColor("#334155"),
        )
    )
    styles.add(
        ParagraphStyle(
            name="LuminaSmall",
            parent=styles["BodyText"],
            fontSize=9,
            leading=12,
            textColor=colors.HexColor("#64748b"),
        )
    )
    return styles


def _risk_color(risk_level: str):
    if risk_level == "High":
        return colors.HexColor("#fee2e2"), colors.HexColor("#991b1b")
    if risk_level == "Medium":
        return colors.HexColor("#fef3c7"), colors.HexColor("#92400e")
    return colors.HexColor("#dcfce7"), colors.HexColor("#166534")


def _summary_table(report: dict, styles) -> Table:
    risk_bg, risk_fg = _risk_color(report["risk_level"])
    deception_score = report.get("deception_score", round((1 - report["ethics_score"]) * 100))

    data = [
        [
            Paragraph("<b>Risk Level</b>", styles["LuminaSmall"]),
            Paragraph(f"<b>{report['risk_level']}</b>", styles["LuminaBody"]),
            Paragraph("<b>Deception Score</b>", styles["LuminaSmall"]),
            Paragraph(f"<b>{deception_score}/100</b>", styles["LuminaBody"]),
        ]
    ]

    table = Table(data, colWidths=[1.1 * inch, 1.3 * inch, 1.2 * inch, 2.0 * inch])
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f8fafc")),
                ("BOX", (0, 0), (-1, -1), 0.75, colors.HexColor("#cbd5e1")),
                ("INNERGRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#e2e8f0")),
                ("LEFTPADDING", (0, 0), (-1, -1), 10),
                ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                ("TOPPADDING", (0, 0), (-1, -1), 8),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
                ("BACKGROUND", (1, 0), (1, 0), risk_bg),
                ("TEXTCOLOR", (1, 0), (1, 0), risk_fg),
            ]
        )
    )
    return table


def _boxed_text(title: str, text: str, styles, background="#f8fafc") -> Table:
    content = [
        [Paragraph(f"<b>{title}</b>", styles["LuminaHeading"])],
        [Paragraph(text.replace("\n", "<br/>"), styles["LuminaBody"])],
    ]
    table = Table(content, colWidths=[6.7 * inch])
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor(background)),
                ("BOX", (0, 0), (-1, -1), 0.75, colors.HexColor("#dbe3ee")),
                ("LEFTPADDING", (0, 0), (-1, -1), 12),
                ("RIGHTPADDING", (0, 0), (-1, -1), 12),
                ("TOPPADDING", (0, 0), (-1, -1), 10),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
            ]
        )
    )
    return table


def _patterns_table(report: dict, styles) -> Table:
    evidence = report.get("detected_signals") or []

    rows = [[
        Paragraph("<b>Signal</b>", styles["LuminaBody"]),
        Paragraph("<b>Strength</b>", styles["LuminaBody"]),
        Paragraph("<b>Phrase / Why It Matters</b>", styles["LuminaBody"]),
    ]]

    if evidence:
        for item in evidence:
            rows.append(
                [
                    Paragraph(item["signal"], styles["LuminaBody"]),
                    Paragraph(item["strength"], styles["LuminaBody"]),
                    Paragraph(f"<b>{item['phrase']}</b><br/>{item['why_it_matters']}", styles["LuminaBody"]),
                ]
            )
    else:
        rows.append(
            [
                Paragraph("None", styles["LuminaBody"]),
                Paragraph("Weak", styles["LuminaBody"]),
                Paragraph("No strong rule-based dark-pattern indicators were detected.", styles["LuminaBody"]),
            ]
        )

    table = Table(rows, colWidths=[1.8 * inch, 1.0 * inch, 3.9 * inch], repeatRows=1)
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#e2e8f0")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#0f172a")),
                ("BACKGROUND", (0, 1), (-1, -1), colors.white),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f8fafc")]),
                ("BOX", (0, 0), (-1, -1), 0.75, colors.HexColor("#cbd5e1")),
                ("INNERGRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#e2e8f0")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 8),
                ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                ("TOPPADDING", (0, 0), (-1, -1), 8),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    return table


def _numbered_list(items: list[str], styles) -> ListFlowable:
    return ListFlowable(
        [ListItem(Paragraph(item, styles["LuminaBody"]), leftIndent=6) for item in items],
        bulletType="1",
        start="1",
        leftIndent=18,
    )


def generate_pdf_report(report: dict) -> BytesIO:
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=0.7 * inch,
        rightMargin=0.7 * inch,
        topMargin=0.7 * inch,
        bottomMargin=0.7 * inch,
        title="Lumina Intelligence Report",
        author="Lumina",
    )

    styles = _build_styles()
    story = [
        Paragraph("Lumina Intelligence Report", styles["LuminaTitle"]),
        Paragraph(
            "Professional dark-pattern audit for user-facing text, promotional copy, and conversion language.",
            styles["LuminaSubtitle"],
        ),
        Spacer(1, 8),
        _summary_table(report, styles),
        Spacer(1, 12),
        _boxed_text("Explanation", report.get("explanation", ""), styles),
        Spacer(1, 12),
        _boxed_text("Input Text", report["text"], styles, background="#ffffff"),
        Spacer(1, 14),
        Paragraph("Detected Signals", styles["LuminaHeading"]),
        _patterns_table(report, styles),
        Spacer(1, 14),
        _boxed_text("Reasoning", report.get("reasoning", ""), styles),
        Spacer(1, 12),
        _boxed_text(
            "User Impact",
            (
                f"Confusion: {report.get('user_impact', {}).get('confusion', 'Low')}<br/>"
                f"Pressure: {report.get('user_impact', {}).get('pressure', 'Low')}<br/>"
                f"Trust: {report.get('user_impact', {}).get('trust', 'High')}"
            ),
            styles,
            background="#fffdf5",
        ),
        Spacer(1, 12),
        _boxed_text(
            "Intent and Confidence",
            (
                f"Intent: {report.get('intent', 'Neutral')}<br/>"
                f"AI Confidence: {report.get('ai_confidence', 0)}%"
            ),
            styles,
            background="#f8fafc",
        ),
        Spacer(1, 12),
        _boxed_text(
            "Breakdown Visualization",
            "<br/>".join(
                f"{label}: {value}%"
                for label, value in (report.get("breakdown") or {}).items()
            ) or "No breakdown available.",
            styles,
            background="#ffffff",
        ),
        Spacer(1, 12),
        Paragraph("Next Protocols", styles["LuminaHeading"]),
        _numbered_list(
            report.get("recommendations") or ["Keep the language transparent, specific, and easy to understand."],
            styles,
        ),
        Spacer(1, 12),
        _boxed_text("Honest Rewrite", report.get("honest_rewrite", report["text"]), styles, background="#f8fafc"),
        Spacer(1, 12),
        Paragraph(
            "Methodology Note: This report is generated from Lumina's rule-based forensic analysis layer. "
            "It is designed to support product review and ethical copy iteration rather than act as a legal determination.",
            styles["LuminaSmall"],
        ),
    ]

    doc.build(story)
    buffer.seek(0)
    return buffer
