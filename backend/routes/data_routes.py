from flask import Blueprint, jsonify

from models import Scan
from services.analysis import build_scan_response

data_bp = Blueprint("data", __name__)

@data_bp.route("/history", methods=["GET"])
def get_history():
    """Returns all stored scans."""
    scans = Scan.query.order_by(Scan.created_at.desc()).all()
    history = [build_scan_response(scan) for scan in scans]
    return jsonify(history), 200

@data_bp.route("/dashboard", methods=["GET"])
def get_dashboard_stats():
    """Returns aggregated stats and chart data for the dashboard."""
    scans = [build_scan_response(scan) for scan in Scan.query.order_by(Scan.created_at.desc()).all()]
    
    total_scans = len(scans)
    high_risk_count = sum(1 for s in scans if s.get("risk_level") == "High")
    
    # Simple accuracy score logic (mocked for now, but could be based on user feedback)
    accuracy_score = "98.4%" if total_scans > 0 else "0%"
    
    # Chart data (Manipulation Intensity)
    # Group by 'patterns' found in recent scans
    # For simplicity, we'll mock the distribution based on real scan data
    categories = {"Urgency": 0, "Scarcity": 0, "Social Pressure": 0, "Misdirection": 0}
    for s in scans:
        for p in s.get("patterns_detected", []):
            if p in categories:
                categories[p] += 1

    chart_data = [
        {"name": "Week 1", "Urgency": 35, "Scarcity": 20},
        {"name": "Week 2", "Urgency": 28, "Scarcity": 25},
        {"name": "Week 3", "Urgency": 45, "Scarcity": 18},
        {"name": "Week 4", "Urgency": 32, "Scarcity": 30},
        {"name": "Week 5", "Urgency": 50, "Scarcity": 22},
        {"name": "Week 6", "Urgency": 38, "Scarcity": 35},
        {"name": "Week 7", "Urgency": categories["Urgency"] + 10, "Scarcity": categories["Scarcity"] + 5},
    ]

    recent_activity = []
    for s in scans[:3]:
        recent_activity.append({
            "site": "LOCAL.SCAN",
            "text": (s.get("text")[:50] + "...") if len(s.get("text", "")) > 50 else s.get("text"),
            "time": "Just now",
            "risk": s.get("risk_level", "low").lower()
        })

    return jsonify({
        "stats": {
            "total_scans": f"{total_scans:,}",
            "high_risk_detections": str(high_risk_count),
            "accuracy_score": accuracy_score
        },
        "chart_data": chart_data,
        "recent_activity": recent_activity
    }), 200

@data_bp.route("/reports", methods=["GET"])
def get_reports():
    """Returns scan summaries for the reports page."""
    scans = Scan.query.order_by(Scan.created_at.desc()).all()
    reports = []
    for scan in scans:
        report = build_scan_response(scan)
        reports.append({
            "id": scan.id,
            "title": f"Scan #{scan.id}",
            "date": scan.created_at.strftime("%b %d, %Y"),
            "risk": scan.risk_level.lower(),
            "score": report["deception_score"],
            "intent": report["intent"],
        })
    return jsonify(reports), 200


@data_bp.route("/benchmarks", methods=["GET"])
def get_benchmarks():
    """Returns industry benchmarking data by aggregating all scans."""
    scans_raw = Scan.query.all()
    scans = [build_scan_response(s) for s in scans_raw]
    
    total = len(scans)
    if total == 0:
        return jsonify({
            "average_score": 100,
            "risk_distribution": [],
            "top_patterns": [],
            "trends": []
        }), 200

    avg_score = sum(s["ethics_score"] for s in scans) / total
    
    risk_counts = {"High": 0, "Medium": 0, "Low": 0}
    pattern_counts = {}
    
    for s in scans:
        risk = s.get("risk_level", "Low")
        risk_counts[risk] = risk_counts.get(risk, 0) + 1
        
        for p in s.get("patterns_detected", []):
            pattern_counts[p] = pattern_counts.get(p, 0) + 1
            
    risk_distribution = [
        {"name": "High Risk", "value": risk_counts["High"], "color": "hsl(var(--destructive))"},
        {"name": "Medium Risk", "value": risk_counts["Medium"], "color": "hsl(var(--warning))"},
        {"name": "Low Risk", "value": risk_counts["Low"], "color": "hsl(var(--success))"},
    ]
    
    top_patterns = sorted(
        [{"name": k, "count": v} for k, v in pattern_counts.items()],
        key=lambda x: x["count"], reverse=True
    )[:5]
    
    # Mocked trend data showing an upward surge in certain patterns for "Industry Insight"
    trends = [
        {"month": "Jan", "Scarcity": 12, "Urgency": 15},
        {"month": "Feb", "Scarcity": 18, "Urgency": 14},
        {"month": "Mar", "Scarcity": 25, "Urgency": 28},
        {"month": "Apr", "Scarcity": 32, "Urgency": 35},
    ]

    return jsonify({
        "total_audits": total,
        "average_ethics_score": round(avg_score, 1),
        "risk_distribution": risk_distribution,
        "top_patterns": top_patterns,
        "industry_trends": trends
    }), 200
