/**
 * Medical Compatibility Discovery Matrix
 * 
 * IMPORTANT MEDICAL DISCLAIMER:
 * Compatibility matching is provided for preliminary donor discovery only.
 * ABO and Rh matching does not substitute for cross-matching and final screening
 * by qualified blood bank professionals. Blood availability or transfusion
 * success is never guaranteed.
 */

// Mapping of Patient Blood Group to Compatible Donor Blood Groups (Red Blood Cell compatibility)
export const COMPATIBLE_DONORS_FOR_RECIPIENT = {
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'A-': ['A-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], // Universal Recipient
  'AB-': ['AB-', 'A-', 'B-', 'O-'],
  'O+': ['O+', 'O-'],
  'O-': ['O-'], // Universal Donor, but can only receive O-
};

// Mapping of Donor Blood Group to Compatible Recipient Blood Groups
export const COMPATIBLE_RECIPIENTS_FOR_DONOR = {
  'O-': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], // Universal Donor
  'O+': ['O+', 'A+', 'B+', 'AB+'],
  'A-': ['A-', 'A+', 'AB-', 'AB+'],
  'A+': ['A+', 'AB+'],
  'B-': ['B-', 'B+', 'AB-', 'AB+'],
  'B+': ['B+', 'AB+'],
  'AB-': ['AB-', 'AB+'],
  'AB+': ['AB+'],
};

/**
 * Returns list of compatible donor blood groups for a patient's blood group
 */
export const getCompatibleDonorGroups = (recipientBloodGroup) => {
  if (!recipientBloodGroup) return [];
  const normalized = recipientBloodGroup.trim().toUpperCase();
  return COMPATIBLE_DONORS_FOR_RECIPIENT[normalized] || [normalized];
};

/**
 * Checks if a donor blood group is preliminary compatible with recipient
 */
export const isDonorCompatible = (donorBloodGroup, recipientBloodGroup) => {
  if (!donorBloodGroup || !recipientBloodGroup) return false;
  const compatibleList = getCompatibleDonorGroups(recipientBloodGroup);
  return compatibleList.includes(donorBloodGroup.trim().toUpperCase());
};

