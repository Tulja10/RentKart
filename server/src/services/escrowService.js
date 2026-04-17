/**
 * Escrow FSM Service
 * Strict finite state machine for rental lifecycle.
 * No state skipping allowed — each transition is validated.
 * 
 * State diagram:
 *   REQUESTED  → APPROVED   (seller approves)
 *   REQUESTED  → REJECTED   (seller rejects)
 *   APPROVED   → INSPECTION (buyer starts physical inspection)
 *   INSPECTION → BORROWED   (buyer accepts condition → rental starts)
 *   INSPECTION → CANCELLED  (buyer rejects condition → request cancelled)
 *   BORROWED   → RETURNED   (buyer returns tool)
 *   RETURNED   → COMPLETED  (seller confirms OK → deposit released)
 *   RETURNED   → DAMAGED    (seller reports damage → deposit deducted)
 *   Any active → DISPUTED   (either party raises dispute)
 */

// Valid state transitions map
const VALID_TRANSITIONS = {
  REQUESTED:  ['APPROVED', 'REJECTED', 'DISPUTED'],
  APPROVED:   ['INSPECTION', 'DISPUTED'],
  INSPECTION: ['BORROWED', 'CANCELLED', 'DISPUTED'],
  BORROWED:   ['RETURNED', 'DISPUTED'],
  RETURNED:   ['COMPLETED', 'DAMAGED', 'DISPUTED'],
  // Terminal states — no further transitions
  COMPLETED:  [],
  DAMAGED:    ['DISPUTED'],
  DISPUTED:   [],
  REJECTED:   [],
  CANCELLED:  [],
};

/**
 * Check if a state transition is valid
 * @param {string} currentStatus - Current rental status
 * @param {string} newStatus - Desired new status
 * @returns {boolean}
 */
const isValidTransition = (currentStatus, newStatus) => {
  const allowed = VALID_TRANSITIONS[currentStatus];
  if (!allowed) return false;
  return allowed.includes(newStatus);
};

/**
 * Validate and return the new status, or throw an error
 * @param {string} currentStatus
 * @param {string} newStatus
 * @throws {Error} if transition is invalid
 */
const validateTransition = (currentStatus, newStatus) => {
  if (!isValidTransition(currentStatus, newStatus)) {
    const err = new Error(
      `Invalid state transition: ${currentStatus} → ${newStatus}. ` +
      `Allowed transitions from ${currentStatus}: [${VALID_TRANSITIONS[currentStatus]?.join(', ') || 'none'}]`
    );
    err.statusCode = 400;
    throw err;
  }
  return newStatus;
};

/**
 * Determine deposit status based on rental status
 * @param {string} rentalStatus
 * @param {boolean} isDamaged - Whether damage was reported
 * @returns {string} deposit status
 */
const getDepositStatus = (rentalStatus, isDamaged = false) => {
  switch (rentalStatus) {
    case 'COMPLETED':
      return 'RELEASED';
    case 'DAMAGED':
      return 'DEDUCTED';
    case 'CANCELLED':
    case 'REJECTED':
      return 'RELEASED'; // No rental happened, release deposit
    default:
      return 'LOCKED';
  }
};

/**
 * Get required actor for a given transition
 * @param {string} newStatus
 * @returns {'buyer'|'seller'|'either'}
 */
const getRequiredActor = (newStatus) => {
  switch (newStatus) {
    case 'APPROVED':
    case 'REJECTED':
    case 'COMPLETED':
    case 'DAMAGED':
      return 'seller';
    case 'INSPECTION':
    case 'BORROWED':
    case 'CANCELLED':
    case 'RETURNED':
      return 'buyer';
    case 'DISPUTED':
      return 'either';
    default:
      return 'either';
  }
};

module.exports = {
  VALID_TRANSITIONS,
  isValidTransition,
  validateTransition,
  getDepositStatus,
  getRequiredActor,
};
