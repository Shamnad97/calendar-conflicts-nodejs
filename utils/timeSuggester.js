/**
 * timeSuggester.js
 * -----------------
 * This module provides alternative meeting times when the proposed
 * event conflicts with existing events. 
 * 
 * The algorithm:
 *   1. Calculates meeting duration
 *   2. Searches forward & backward in 15-minute intervals
 *   3. Ensures suggested slots fall within working hours
 *   4. Ensures there are no conflicts (via conflictChecker)
 *   5. Returns 3 valid alternative slots
 */

const dayjs = require('dayjs');
const { checkConflicts } = require('./conflictChecker');

// Working hours are configurable via .env
// Defaults: 9 AM – 5 PM (09:00–17:00)
const WORK_START = process.env.WORK_START ? parseInt(process.env.WORK_START) : 9;
const WORK_END   = process.env.WORK_END   ? parseInt(process.env.WORK_END)   : 17;

// Time step used when searching for available slots (15 min increments)
const STEP_MINUTES = 15;

/**
 * Checks whether the given time window lies within working hours.
 *
 * @param {dayjs} start - Proposed start time
 * @param {dayjs} end   - Proposed end time
 * @returns {boolean}
 */
function withinWorkingHours(start, end) {
  const dayStart = start.hour();
  const dayEnd   = end.hour();

  // Meeting must start at or after WORK_START
  // and end at or before WORK_END
  return dayStart >= WORK_START && dayEnd <= WORK_END;
}

/**
 * Suggests up to 3 valid, conflict-free alternative time slots.
 *
 * @param {Object} proposed - Proposed meeting details
 * @param {Array} existingEvents - All existing events
 * @returns {Array} List of alternative time suggestions
 */
function suggestTimes(proposed, existingEvents) {
  const suggestions = [];         // Stores valid alternative times
  let attemptOffsetMinutes = 0;   // Tracks search distance from original time

  // Compute duration of the original meeting in minutes
  const duration = dayjs(proposed.end).diff(dayjs(proposed.start), 'minute');

  /**
   * Strategy:
   *  Move time by:
   *    +15 mins, -15 mins,
   *    +30 mins, -30 mins,
   *    +45 mins, -45 mins, ...
   *  until:
   *    - 3 valid slots found, or
   *    - maximum search range of 8 hours reached
   */
  while (suggestions.length < 3 && attemptOffsetMinutes < 8 * 60) {
    
    // Increase offset by STEP_MINUTES (15)
    attemptOffsetMinutes += STEP_MINUTES;

    // For each offset, check forward and backward from original time
    const offsets = [attemptOffsetMinutes, -attemptOffsetMinutes];

    for (const offset of offsets) {

      // Stop if 3 suggestions already found
      if (suggestions.length >= 3) break;

      // Calculate new proposed start and end times
      const newStart = dayjs(proposed.start).add(offset, 'minute');
      const newEnd   = newStart.add(duration, 'minute');

      // Ensure proposed slot is within working hours
      if (!withinWorkingHours(newStart, newEnd)) continue;

      // Build a temporary event to check for conflicts
      const testEvent = {
        start: newStart.toISOString(),
        end: newEnd.toISOString(),
        participants: proposed.participants
      };

      // Use conflictChecker to validate the slot
      const conflictCheck = checkConflicts(testEvent, existingEvents);

      // If slot is conflict-free, add to suggestions
      if (!conflictCheck.conflict) {
        suggestions.push({
          start: testEvent.start,
          end: testEvent.end
        });
      }
    }
  }

  return suggestions;
}

module.exports = { suggestTimes };
