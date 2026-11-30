// The one sentence users see when an AI provider call fails. Provider error
// text, status codes, key fragments and stack traces must never reach the
// client: log the real error server-side with console.error and return this.
export const AI_UNAVAILABLE_MESSAGE =
  'This AI feature is temporarily unavailable. Please try again shortly.'

/**
 * An error whose message was written by us for the user (e.g. "Try a clearer
 * photo"), so it is safe to show. Anything else is treated as a provider error
 * and replaced with AI_UNAVAILABLE_MESSAGE.
 */
export class UserFacingAiError extends Error {}
