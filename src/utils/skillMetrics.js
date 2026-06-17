export function getAverageRating(reviews = []) {
  if (!reviews.length) return 0;
  const total = reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0);
  return Number((total / reviews.length).toFixed(1));
}

export function getPositiveRate(reviews = []) {
  if (!reviews.length) return 0;
  const positiveCount = reviews.filter((review) => Number(review.rating) >= 4).length;
  return Number(((positiveCount / reviews.length) * 100).toFixed(0));
}

export function getReputationScore(skill) {
  const averageRating = getAverageRating(skill.reviews);
  const positiveRate = getPositiveRate(skill.reviews);
  const completionWeight = Math.min(skill.completedCount * 2, 40);
  return Math.round(averageRating * 12 + positiveRate * 0.35 + completionWeight);
}

export function getRankingScore(skill) {
  const positiveRate = getPositiveRate(skill.reviews);
  const averageRating = getAverageRating(skill.reviews);
  return skill.completedCount * 3 + positiveRate * 0.45 + averageRating * 8;
}

export function getStatusLabel(status, options) {
  return options.find((item) => item.value === status)?.label || status;
}

export function getWeekStart() {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

export function getMonthStart() {
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
  firstDay.setHours(0, 0, 0, 0);
  return firstDay;
}

export function isWithinRange(dateStr, startDate) {
  if (!dateStr) return false;
  const date = new Date(dateStr);
  return date >= startDate;
}

export function formatDate(date) {
  return date.toISOString().slice(0, 10);
}
