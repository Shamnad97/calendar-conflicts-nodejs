/**
 * conflictChecker.js
 * -------------------
 * This utility checks whether a proposed meeting conflicts with
 * any existing meetings for the same participants.

 * It considers:
 *   - Overlapping time intervals
 *   - Configurable buffer time between meetings
 */

const dayjs = require('dayjs');

// Default buffer between meetings (in minutes)
// Loaded from .env to allow configurability, fallback = 15 mins
const DEFAULT_BUFFER_MIN = process.env.BUFFER_MIN
  ? parseInt(process.env.BUFFER_MIN)
  : 15;

/**
 * Checks for scheduling conflicts.
 *
 * @param {Object} proposed - Proposed event (start, end, participants)
 * @param {Array} existingEvents - All existing calendar events
 * @param {number} bufferMin - Buffer time between meetings
 * @returns {Object} conflict result with details
 */

function checkConflicts(proposed, existingEvents, bufferMin = DEFAULT_BUFFER_MIN) {
  
  // Convert proposed times into Day.js objects
  const proposedStart = dayjs(proposed.start);
  const proposedEnd   = dayjs(proposed.end);

  let conflicts = [];

  // Iterate through all existing events
  for (const event of existingEvents) {

    // Filter: Only consider events where participants intersect
    const intersectingParticipants = event.participants
      .filter(p => proposed.participants.includes(p));

    // No common participants → cannot conflict
    if (intersectingParticipants.length === 0) continue;

    // Apply buffer time to the existing event window
    const eventStart = dayjs(event.start).subtract(bufferMin, 'minute');
    const eventEnd   = dayjs(event.end).add(bufferMin, 'minute');

    // Check interval overlap using optimal O(1) formula
    const overlaps =
      proposedStart.isBefore(eventEnd) &&
      proposedEnd.isAfter(eventStart);

    // If overlap exists, collect conflict details
    if (overlaps) {
      conflicts.push({
        eventId: event.id,
        participants: intersectingParticipants,
        existingEvent: event
      });
    }
  }

  // If conflicts found, return structured response
  if (conflicts.length > 0) {
    return {
      conflict: true,
      conflicts
    };
  }

  // If no conflicts, return simple result
  return { conflict: false };
}

module.exports = { checkConflicts };
