export const MOOD_LIST = [
  "Joyful", "Calm", "Sad", "Anxious", "Energized", "Content", "Frustrated", "Grateful",
  "Excited", "Hopeful", "Confident", "Proud", "Motivated", "Inspired", "Peaceful", "Relaxed",
  "Loved", "Blessed", "Optimistic", "Focused", "Creative", "Curious", "Brave", "Determined",
  "Cheerful", "Positive", "Refreshed", "Overjoyed", "Thrilled", "Ecstatic", "Delighted",
  "Amazed", "Shocked", "Surprised", "Confused", "Lonely", "Heartbroken", "Disappointed",
  "Angry", "Irritated", "Nervous", "Restless", "Tired", "Exhausted", "Sleepy", "Bored",
  "Jealous", "Guilty", "Ashamed", "Nostalgic", "Secure", "Safe", "Supported", "Appreciated",
  "Empowered", "Fearful", "Relieved", "Satisfied"
];

export interface User {
  id: number;
  name: string;
  mobileNumber: string;
}

export interface MoodEntry {
  id: number;
  mood: string;
  note: string;
  guidance: string;
  date: string;
}
