from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any

class PolicyInformation(BaseModel):
    policy_number: Optional[str] = None
    policyholder_name: Optional[str] = None
    effective_dates: Optional[str] = None

class IncidentInformation(BaseModel):
    incident_date: Optional[str] = None
    incident_time: Optional[str] = None
    incident_location: Optional[str] = None
    incident_description: Optional[str] = None

class InvolvedParties(BaseModel):
    claimant: Optional[str] = None
    third_parties: Optional[str] = None
    contact_details: Optional[str] = None

class AssetDetails(BaseModel):
    asset_type: Optional[str] = None
    asset_id: Optional[str] = None
    estimated_damage: Optional[float] = None

class OtherInfo(BaseModel):
    claim_type: Optional[str] = None
    attachments: Optional[List[str]] = None
    initial_estimate: Optional[float] = None

class ExtractedFields(BaseModel):
    policy_information: PolicyInformation = Field(default_factory=PolicyInformation)
    incident_information: IncidentInformation = Field(default_factory=IncidentInformation)
    involved_parties: InvolvedParties = Field(default_factory=InvolvedParties)
    asset_details: AssetDetails = Field(default_factory=AssetDetails)
    other: OtherInfo = Field(default_factory=OtherInfo)

class ClaimResponse(BaseModel):
    extractedFields: ExtractedFields
    missingFields: List[str]
    recommendedRoute: str
    reasoning: str
