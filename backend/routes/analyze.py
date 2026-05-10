from flask import Blueprint, jsonify, request, send_file

from db import db
from models import Scan
from services.analysis import build_analysis_report, build_scan_response
from services.reporting import generate_pdf_report
from services.rewrite_engine import build_rewrite_result
from services.web_scraper import scrape_url_text

analyze_bp = Blueprint("analyze", __name__)


@analyze_bp.route("/analyze", methods=["POST"])
def analyze():
    """
    POST /analyze
    Expects JSON: { "text": "..." }
    """
    data = request.get_json(silent=True)

    if not data or "text" not in data:
        return jsonify({"error": "Missing 'text' field in request body."}), 400

    text = data.get("text", "")
    if not isinstance(text, str) or not text.strip():
        return jsonify({"error": "'text' must be a non-empty string."}), 400

    text = text.strip()

    report = build_analysis_report(text)

    scan = Scan(
        text=text,
        risk_level=report["risk_level"],
        ethics_score=report["ethics_score"],
    )
    db.session.add(scan)
    db.session.commit()

    return jsonify(build_scan_response(scan)), 200


@analyze_bp.route("/analyze-url", methods=["POST"])
def analyze_url():
    """
    POST /analyze-url
    Expects JSON: { "url": "https://..." }
    """
    data = request.get_json(silent=True)

    if not data or "url" not in data:
        return jsonify({"error": "Missing 'url' field in request body."}), 400

    url = data.get("url", "")
    if not isinstance(url, str) or not url.strip() or not url.startswith("http"):
        return jsonify({"error": "Provide a valid 'url' string starting with http."}), 400

    try:
        # Scrape the text
        text = scrape_url_text(url.strip())
        
        # Analyze the scraped text
        if not text:
            return jsonify({"error": "No text could be extracted from the URL."}), 400
            
        report = build_analysis_report(text)

        scan = Scan(
            text=f"[URL: {url}]\n{text[:500]}...",
            risk_level=report["risk_level"],
            ethics_score=report["ethics_score"],
        )
        db.session.add(scan)
        db.session.commit()

        response_data = build_scan_response(scan)
        response_data["source_url"] = url
        
        return jsonify(response_data), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@analyze_bp.route("/generate-report", methods=["POST"])
def generate_report():
    """
    POST /generate-report
    Accepts JSON with either:
      { "scan_id": 1 }
    or
      { "text": "..." }
    or
      { "report": { ...full report data... } }
    """
    payload = request.get_json(silent=True) or {}

    report = payload.get("report")
    if report:
        report_data = report
    elif payload.get("scan_id") is not None:
        scan = Scan.query.get(payload["scan_id"])
        if scan is None:
            return jsonify({"error": "Scan not found."}), 404
        report_data = build_scan_response(scan)
    else:
        text = payload.get("text", "")
        if not isinstance(text, str) or not text.strip():
            return jsonify({"error": "Provide either 'scan_id', 'text', or 'report'."}), 400
        report_data = build_analysis_report(text.strip())

    pdf_buffer = generate_pdf_report(report_data)
    filename = f"lumina-report-{payload.get('scan_id', 'analysis')}.pdf"

    return send_file(
        pdf_buffer,
        mimetype="application/pdf",
        as_attachment=True,
        download_name=filename,
    )


@analyze_bp.route("/rewrite", methods=["POST"])
def rewrite_text():
    """
    POST /rewrite
    Expects JSON: { "text": "..." }
    Returns a strict rewrite table payload.
    """
    payload = request.get_json(silent=True) or {}
    text = payload.get("text", "")

    if not isinstance(text, str) or not text.strip():
        return jsonify({"error": "'text' must be a non-empty string."}), 400

    result = build_rewrite_result(text.strip())
    return jsonify(result), 200
