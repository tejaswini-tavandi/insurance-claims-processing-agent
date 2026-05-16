from models import ExtractedFields
from typing import List, Tuple

FRAUD_KEYWORDS = ["fraud", "inconsistent", "staged", "suspicious", "fraudulent"]

def route_claim(fields: ExtractedFields, missing_fields: List[str]) -> Tuple[str, str]:
    """
    Applies routing rules and returns the recommended route and reasoning.
    
    Routing Rules:
    - estimated_damage < 25000 => Fast-track
    - Missing mandatory fields => Manual Review
    - If description contains: fraud, inconsistent, staged, suspicious, fraudulent => Investigation Flag
    - If claim_type == injury => Specialist Queue
    """
    description = fields.incident_information.incident_description or ""
    description_lower = description.lower()
    
    # 1. Investigation Flag
    if any(keyword in description_lower for keyword in FRAUD_KEYWORDS):
        return "Investigation Flag", "Incident description contains suspicious or fraud-related keywords."

    # 2. Specialist Queue
    claim_type = fields.other.claim_type or ""
    if claim_type.lower() == "injury":
        return "Specialist Queue", "Claim type is 'injury', requires specialized handling."

    # 3. Manual Review
    if len(missing_fields) > 0:
        return "Manual Review", f"Missing mandatory fields: {', '.join(missing_fields)}."

    # 4. Fast-track
    estimated_damage = fields.asset_details.estimated_damage
    if estimated_damage is not None and estimated_damage < 25000:
        return "Fast-track", "All mandatory fields present and estimated damage is below 25000 threshold."

     # 5. Default
    return "Manual Review", "Requires standard manual assessment."
