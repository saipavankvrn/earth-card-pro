def calculate_score(n, p, k, ph, oc, moisture):
    """
    Calculate an overall soil health score out of 100 based on weighted metrics:
      - pH (20%)
      - Nitrogen (N) (20%)
      - Phosphorus (P) (20%)
      - Potassium (K) (20%)
      - Organic Carbon (OC) (10%)
      - Moisture (10%)
    """
    # Safe float casting fallback
    try: n = float(n)
    except (TypeError, ValueError): n = 0.0
    try: p = float(p)
    except (TypeError, ValueError): p = 0.0
    try: k = float(k)
    except (TypeError, ValueError): k = 0.0
    try: ph = float(ph)
    except (TypeError, ValueError): ph = 7.0
    try: oc = float(oc)
    except (TypeError, ValueError): oc = 0.0
    try: moisture = float(moisture)
    except (TypeError, ValueError): moisture = 0.0

    score = 0.0

    # 1. pH Score (20 points max)
    # Optimal: 6.0 - 7.5
    # Moderate: 5.5 - 6.0 or 7.5 - 8.0
    # Critical: < 5.5 or > 8.0
    if 6.0 <= ph <= 7.5:
        score += 20.0
    elif 5.5 <= ph < 6.0 or 7.5 < ph <= 8.0:
        score += 12.0
    else:
        score += 4.0

    # 2. Nitrogen N Score (20 points max)
    # Optimal: 250 - 500 kg/ha
    if 250.0 <= n <= 500.0:
        score += 20.0
    elif n < 250.0:
        score += (n / 250.0) * 20.0
    else: # n > 500
        score += 16.0  # Excess nitrogen is penalized slightly

    # 3. Phosphorus P Score (20 points max)
    # Optimal: 15 - 35 kg/ha
    if 15.0 <= p <= 35.0:
        score += 20.0
    elif p < 15.0:
        score += (p / 15.0) * 20.0
    else: # p > 35
        score += 16.0

    # 4. Potassium K Score (20 points max)
    # Optimal: 120 - 280 kg/ha
    if 120.0 <= k <= 280.0:
        score += 20.0
    elif k < 120.0:
        score += (k / 120.0) * 20.0
    else: # k > 280
        score += 16.0

    # 5. Organic Carbon OC Score (10 points max)
    # Optimal: 0.50% - 0.75%
    if 0.50 <= oc <= 0.75:
        score += 10.0
    elif oc < 0.50:
        score += (oc / 0.50) * 10.0
    else: # oc > 0.75
        score += 8.0

    # 6. Moisture Score (10 points max)
    # Optimal: 20% - 40%
    if 20.0 <= moisture <= 40.0:
        score += 10.0
    elif moisture < 20.0:
        score += (moisture / 20.0) * 10.0
    else: # moisture > 40
        score += 6.0  # Waterlogged soil

    return round(score, 1)


def generate_recommendations(n, p, k, ph, oc):
    """
    Generate agricultural recommendation recommendations if parameter values fall outside the ideal range.
    """
    try: n = float(n)
    except (TypeError, ValueError): n = 0.0
    try: p = float(p)
    except (TypeError, ValueError): p = 0.0
    try: k = float(k)
    except (TypeError, ValueError): k = 0.0
    try: ph = float(ph)
    except (TypeError, ValueError): ph = 7.0
    try: oc = float(oc)
    except (TypeError, ValueError): oc = 0.0

    recs = []

    # Nitrogen (N)
    if n < 250.0:
        recs.append({
            'parameter': 'Nitrogen',
            'current_value': n,
            'optimal_range': '250–500 kg/ha',
            'status_level': 'critical',
            'advice_text': 'Apply Urea or Neem-coated Urea to increase soil nitrogen content. Consult local agricultural guidelines for crop-specific dosage.',
            'severity': 'high'
        })
    elif n > 500.0:
        recs.append({
            'parameter': 'Nitrogen',
            'current_value': n,
            'optimal_range': '250–500 kg/ha',
            'status_level': 'optimal',
            'advice_text': 'Nitrogen is high. Avoid excess nitrogenous fertilizer (Urea) applications to prevent crop lodging and environmental run-off.',
            'severity': 'low'
        })

    # Phosphorus (P)
    if p < 15.0:
        recs.append({
            'parameter': 'Phosphorus',
            'current_value': p,
            'optimal_range': '15–35 kg/ha',
            'status_level': 'critical',
            'advice_text': 'Apply Single Super Phosphate (SSP) or Di-Ammonium Phosphate (DAP) to enhance root development and early plant growth.',
            'severity': 'high'
        })

    # Potassium (K)
    if k < 120.0:
        recs.append({
            'parameter': 'Potassium',
            'current_value': k,
            'optimal_range': '120–280 kg/ha',
            'status_level': 'critical',
            'advice_text': 'Apply Muriate of Potash (MOP) to improve plant stress tolerance, pest resistance, and yield quality.',
            'severity': 'high'
        })

    # pH
    if ph < 6.0:
        status = 'critical' if ph < 5.5 else 'moderate'
        severity = 'high' if ph < 5.5 else 'medium'
        recs.append({
            'parameter': 'pH',
            'current_value': ph,
            'optimal_range': '6.0–7.5',
            'status_level': status,
            'advice_text': 'Soil is acidic. Apply Agricultural Lime (calcium carbonate) or dolomite to neutralize acidity and raise soil pH.',
            'severity': severity
        })
    elif ph > 7.5:
        status = 'critical' if ph > 8.0 else 'moderate'
        severity = 'high' if ph > 8.0 else 'medium'
        recs.append({
            'parameter': 'pH',
            'current_value': ph,
            'optimal_range': '6.0–7.5',
            'status_level': status,
            'advice_text': 'Soil is alkaline. Apply Gypsum (calcium sulphate) to reduce alkalinity and improve soil structure.',
            'severity': severity
        })

    # Organic Carbon (OC)
    if oc < 0.50:
        recs.append({
            'parameter': 'Organic Carbon',
            'current_value': oc,
            'optimal_range': '0.50%–0.75%',
            'status_level': 'moderate',
            'advice_text': 'Incorporate Farmyard Manure (FYM), compost, or plant green manure crops (e.g., dhaincha, sunn hemp) to enhance soil organic carbon and micro-flora.',
            'severity': 'medium'
        })

    return recs
