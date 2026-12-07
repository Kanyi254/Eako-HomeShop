# backend/app/api/v1/promotions.py
from flask import jsonify
from datetime import datetime
from app.api.v1 import api_v1_bp
from app.models.promotion import Promotion


@api_v1_bp.route('/promotions', methods=['GET'])
def get_promotions():
    """Get active promotions that are currently running (date window aware)"""
    now = datetime.utcnow()
    promotions = (
        Promotion.query
        .filter(Promotion.is_active.is_(True))
        .order_by(Promotion.display_order.asc())
        .all()
    )

    live = [
        p for p in promotions
        if (p.start_date is None or p.start_date <= now)
        and (p.end_date is None or p.end_date >= now)
    ]

    return jsonify({
        'success': True,
        'data': [p.to_dict() for p in live]
    })
