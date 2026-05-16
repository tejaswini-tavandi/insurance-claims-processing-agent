import re
from typing import Tuple, List, Dict, Any
from models import (
    ExtractedFields, PolicyInformation, IncidentInformation, 
    InvolvedParties, AssetDetails, OtherInfo
)

def extract_text_from_pdf(pdf_file_path: str) -> str:
    """Extracts text content from a PDF file."""
    import PyPDF2
    text = ""
    try:
        with open(pdf_file_path, "rb") as f:
            reader = PyPDF2.PdfReader(f)
            for page in reader.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
    except Exception as e:
        print(f"Error reading PDF: {e}")
    return text

def extract_text_from_txt(txt_file_path: str) -> str:
    """Reads text content from a TXT file."""
    try:
        with open(txt_file_path, "r", encoding="utf-8") as f:
            return f.read()
    except Exception as e:
        print(f"Error reading TXT: {e}")
        return ""

def extract_with_regex(patterns: List[str], text: str, default: str = "") -> str:
    """
    Helper function to try multiple regex patterns sequentially.
    Returns the first matched group to handle inconsistent formatting.
    Falls back to a default value (empty string) if no pattern matches.
    """
    for pattern in patterns:
        match = re.search(pattern, text, re.IGNORECASE | re.DOTALL)
        if match:
            return match.group(1).strip()
    return default

def extract_policy_info(text: str) -> Dict[str, str]:
    """Uses robust keyword matching to extract policy details."""
    return {
        "policy_number": extract_with_regex([
            r"Policy\s*Number\s*:\s*([A-Za-z0-9\-]+)",
            r"Policy\s*No\.?\s*:\s*([A-Za-z0-9\-]+)",
            r"Policy\s*ID\s*:\s*([A-Za-z0-9\-]+)",
            r"Policy\#\s*([A-Za-z0-9\-]+)"
        ], text),
        "policyholder_name": extract_with_regex([
            r"Policyholder\s*Name\s*:\s*([A-Za-z\s]+?)(?=\n|\r|$)",
            r"Policyholder\s*:\s*([A-Za-z\s]+?)(?=\n|\r|$)",
            r"Name\s*of\s*Insured\s*:\s*([A-Za-z\s]+?)(?=\n|\r|$)",
            r"Insured\s*:\s*([A-Za-z\s]+?)(?=\n|\r|$)"
        ], text),
        "effective_dates": extract_with_regex([
            r"Effective\s*Dates?\s*:\s*([^\n]+)",
            r"Coverage\s*Dates?\s*:\s*([^\n]+)",
            r"Valid\s*From\s*:\s*([^\n]+)"
        ], text)
    }

def extract_incident_info(text: str) -> Dict[str, str]:
    """Uses robust keyword matching to extract incident details."""
    return {
        "incident_date": extract_with_regex([
            r"Incident\s*Date\s*:\s*([^\n]+)", 
            r"Date\s*of\s*Loss\s*:\s*([^\n]+)"
        ], text),
        "incident_time": extract_with_regex([
            r"Incident\s*Time\s*:\s*([^\n]+)", 
            r"Time\s*of\s*Loss\s*:\s*([^\n]+)"
        ], text),
        "incident_location": extract_with_regex([
            r"Incident\s*Location\s*:\s*([^\n]+)", 
            r"Location\s*of\s*Loss\s*:\s*([^\n]+)"
        ], text),
        "incident_description": extract_with_regex([
            r"Incident\s*Description\s*:\s*(.*?)(?=\n[A-Z][a-z\s]+:|This document|$)",
            r"Description\s*of\s*Loss\s*:\s*(.*?)(?=\n[A-Z][a-z\s]+:|This document|$)",
            r"Details\s*:\s*(.*?)(?=\n[A-Z][a-z\s]+:|This document|$)"
        ], text)
    }

def extract_involved_parties(text: str) -> Dict[str, str]:
    """Uses robust keyword matching to extract involved parties."""
    return {
        "claimant": extract_with_regex([
            r"Claimant\s*:\s*([^\n]+)", 
            r"Claimant\s*Name\s*:\s*([^\n]+)"
        ], text),
        "third_parties": extract_with_regex([
            r"Third\s*Part(?:y|ies)\s*:\s*([^\n]+)", 
            r"Other\s*Parties\s*:\s*([^\n]+)"
        ], text),
        "contact_details": extract_with_regex([
            r"Contact\s*Details\s*:\s*([^\n]+)", 
            r"Phone\s*Number\s*:\s*([^\n]+)"
        ], text)
    }

def extract_asset_details(text: str) -> Dict[str, str]:
    """Uses robust keyword matching to extract asset details."""
    return {
        "asset_type": extract_with_regex([
            r"Asset\s*Type\s*:\s*([^\n]+)", 
            r"Vehicle\s*Type\s*:\s*([^\n]+)", 
            r"Property\s*Type\s*:\s*([^\n]+)"
        ], text),
        "asset_id": extract_with_regex([
            r"Asset\s*ID\s*:\s*([^\n]+)", 
            r"VIN\s*:\s*([^\n]+)", 
            r"Property\s*ID\s*:\s*([^\n]+)"
        ], text),
        "estimated_damage": extract_with_regex([
            r"Estimated\s*Damage\s*:\s*\$?([\d,\.]+)", 
            r"Damage\s*Estimate\s*:\s*\$?([\d,\.]+)"
        ], text)
    }

def extract_other_info(text: str) -> Dict[str, str]:
    """Uses robust keyword matching to extract other remaining details."""
    return {
        "claim_type": extract_with_regex([
            r"Claim\s*Type\s*:\s*([^\n]+)", 
            r"Type\s*of\s*Claim\s*:\s*([^\n]+)"
        ], text),
        "attachments": extract_with_regex([
            r"Attachments\s*:\s*([^\n]+)", 
            r"Included\s*Files\s*:\s*([^\n]+)"
        ], text),
        "initial_estimate": extract_with_regex([
            r"Initial\s*Estimate\s*:\s*\$?([\d,\.]+)", 
            r"First\s*Estimate\s*:\s*\$?([\d,\.]+)"
        ], text)
    }

def extract_fields(text: str) -> Dict[str, str]:
    """
    Main extraction function. 
    Combines fields from all helper extraction functions into a single flat dictionary.
    Supports inconsistent formatting by using fallback logic and multiple regex patterns.
    """
    result = {}
    result.update(extract_policy_info(text))
    result.update(extract_incident_info(text))
    result.update(extract_involved_parties(text))
    result.update(extract_asset_details(text))
    result.update(extract_other_info(text))
    return result

def extract_fields_from_text(text: str) -> ExtractedFields:
    """Wrapper to maintain compatibility with Pydantic models used in main.py."""
    data = extract_fields(text)
    
    def _parse_float(val: str):
        if val:
            try:
                return float(val.replace(",", ""))
            except ValueError:
                pass
        return None
            
    def _parse_list(val: str):
        if val and val.lower() != 'none':
            return [v.strip() for v in val.split(',')]
        return []

    return ExtractedFields(
        policy_information=PolicyInformation(
            policy_number=data.get("policy_number") or None,
            policyholder_name=data.get("policyholder_name") or None,
            effective_dates=data.get("effective_dates") or None
        ),
        incident_information=IncidentInformation(
            incident_date=data.get("incident_date") or None,
            incident_time=data.get("incident_time") or None,
            incident_location=data.get("incident_location") or None,
            incident_description=data.get("incident_description") or None
        ),
        involved_parties=InvolvedParties(
            claimant=data.get("claimant") or None,
            third_parties=data.get("third_parties") or None,
            contact_details=data.get("contact_details") or None
        ),
        asset_details=AssetDetails(
            asset_type=data.get("asset_type") or None,
            asset_id=data.get("asset_id") or None,
            estimated_damage=_parse_float(data.get("estimated_damage"))
        ),
        other=OtherInfo(
            claim_type=data.get("claim_type") or None,
            attachments=_parse_list(data.get("attachments")),
            initial_estimate=_parse_float(data.get("initial_estimate"))
        )
    )

def identify_missing_fields(fields: ExtractedFields) -> List[str]:
    """Validates the extracted fields against the list of mandatory fields."""
    missing = []
    
    # Check Policy Info
    if not fields.policy_information.policy_number: missing.append("policy_number")
    if not fields.policy_information.policyholder_name: missing.append("policyholder_name")
    if not fields.policy_information.effective_dates: missing.append("effective_dates")
    
    # Check Incident Info
    if not fields.incident_information.incident_date: missing.append("incident_date")
    if not fields.incident_information.incident_time: missing.append("incident_time")
    if not fields.incident_information.incident_location: missing.append("incident_location")
    if not fields.incident_information.incident_description: missing.append("incident_description")
    
    # Check Involved Parties
    if not fields.involved_parties.claimant: missing.append("claimant")
    if not fields.involved_parties.third_parties: missing.append("third_parties")
    if not fields.involved_parties.contact_details: missing.append("contact_details")
    
    # Check Asset Details
    if not fields.asset_details.asset_type: missing.append("asset_type")
    if not fields.asset_details.asset_id: missing.append("asset_id")
    if fields.asset_details.estimated_damage is None: missing.append("estimated_damage")
    
    # Check Other
    if not fields.other.claim_type: missing.append("claim_type")
    if not fields.other.attachments: missing.append("attachments")
    if fields.other.initial_estimate is None: missing.append("initial_estimate")
    
    return missing

if __name__ == "__main__":
    sample_test_string = """
    Policy ID: POL-XYZ-123
    Name of Insured: Jane Doe
    Coverage Dates: 01/01/2024 to 12/31/2024
    
    Date of Loss: 10/12/2024
    Time of Loss: 08:30 AM
    Location of Loss: Interstate 95, Mile 45
    Description of Loss: Driver side swiped by a truck changing lanes without signaling.
    
    Claimant Name: Jane Doe
    Other Parties: Trucking Co LLC
    Phone Number: 555-987-6543
    
    Vehicle Type: 2022 Honda Civic
    VIN: HND1234567890XYZ
    Damage Estimate: $3,200.50
    
    Type of Claim: Auto Collision
    Included Files: photos.zip, police_report.pdf
    First Estimate: $3,000.00
    """
    
    print("Testing standalone extraction:")
    extracted = extract_fields(sample_test_string)
    import json
    print(json.dumps(extracted, indent=2))
