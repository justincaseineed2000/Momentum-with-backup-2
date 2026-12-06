export const QUOTES: string[] = [
  "Small steps every day build unstoppable momentum.",
  "Discipline is choosing what you want most over what you want now.",
  "You don't have to be great to start, but you have to start to be great.",
  "Focus is the art of knowing what to ignore.",
  "The expert in anything was once a beginner.",
  "Progress, not perfection.",
  "Your future is created by what you do today.",
  "Study while others are sleeping; work while others are loafing.",
  "One page at a time still finishes the book.",
  "Consistency beats intensity when intensity is inconsistent.",
  "The pain of discipline is far less than the pain of regret.",
  "You are always one decision away from a totally different day.",
  "Deep work today, easy life tomorrow.",
  "Don't watch the clock; do what it does — keep going.",
  "A little progress each day adds up to big results.",
  "Motivation gets you started; habit keeps you going.",
  "Learn like you'll live forever, live like you'll die tomorrow.",
  "The best time to plant a tree was 20 years ago. The second best time is now.",
  "Success is the sum of small efforts repeated day in and day out.",
  "Your only limit is the one you set yourself.",
  "Study hard what interests you the most in the most undisciplined way possible.",
  "Every hour you invest now is an hour your future self thanks you for.",
  "Silence the noise, and the work will speak.",
  "You can't change the direction of the wind, but you can adjust your sails.",
  "It always seems impossible until it's done.",
  "Fall in love with the process and the results will come.",
  "Energy and persistence conquer all things.",
  "The secret to getting ahead is getting started.",
  "Push yourself, because no one else is going to do it for you.",
  "Great things never came from comfort zones.",
  "Doubt kills more dreams than failure ever will.",
  "Be so good they can't ignore you.",
];

export function getDailyQuoteIndex(total: number): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86400000);
  return dayOfYear % total;
}