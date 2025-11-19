
const { events } = require('../data/events');              // In-memory list of existing events
const conflictChecker = require('../utils/conflictChecker'); // Conflict detection utility
const timeSuggester  = require('../utils/timeSuggester');    // Time suggestion utility

/**
 * POST /api/check-conflicts
 * --------------------------
 * Validates input and returns whether the proposed meeting
 * conflicts with existing events involving the same participants.
 */
exports.checkConflicts = (req, res) => {
  const proposed = req.body;

  // Basic input validation
  // Ensure required fields: start, end, participants[]
  if (
    !proposed ||
    !proposed.start ||
    !proposed.end ||
    !Array.isArray(proposed.participants)
  ) {
    return res.status(400).json({
      error: 'Invalid payload. Expect start, end, participants[]'
    });
  }

  // Use the conflictChecker utility to analyze the event
  const result = conflictChecker.checkConflicts(proposed, events);

  // Return the structured conflict response
  return res.json(result);
};

/**
 * POST /api/suggest-times
 * ------------------------
 * Validates input and provides up to three alternative time slots
 * that do NOT conflict with any existing meetings.
 */
exports.suggestTimes = (req, res) => {
  const proposed = req.body;

  // Basic input validation
  if (
    !proposed ||
    !proposed.start ||
    !proposed.end ||
    !Array.isArray(proposed.participants)
  ) {
    return res.status(400).json({
      error: 'Invalid payload. Expect start, end, participants[]'
    });
  }

  // Generate alternative time suggestions using timeSuggester utility
  const suggestions = timeSuggester.suggestTimes(proposed, events);

  return res.json({ suggestions });
};
