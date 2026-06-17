import { computed, ref, watch } from 'vue';
import { resetSkills as resetStoredSkills, loadSkills, saveSkills } from '../services/storageService';
import { getRankingScore, getWeekStart, getMonthStart, isWithinRange, formatDate } from '../utils/skillMetrics';

const emptyFilters = {
  category: '全部',
  area: '全部',
};

export function useSkillMarket() {
  const skills = ref(loadSkills());
  const selectedSkillId = ref(skills.value[0]?.id || '');
  const filters = ref({ ...emptyFilters });

  watch(
    skills,
    (nextSkills) => {
      saveSkills(nextSkills);
      if (nextSkills.length && !nextSkills.some((skill) => skill.id === selectedSkillId.value)) {
        selectedSkillId.value = nextSkills[0].id;
      }
    },
    { deep: true }
  );

  const filteredSkills = computed(() => {
    return skills.value.filter((skill) => {
      const matchesCategory = filters.value.category === '全部' || skill.category === filters.value.category;
      const matchesArea = filters.value.area === '全部' || skill.area === filters.value.area;
      return matchesCategory && matchesArea;
    });
  });

  const selectedSkill = computed(() => {
    return skills.value.find((skill) => skill.id === selectedSkillId.value) || filteredSkills.value[0] || null;
  });

  const rankings = computed(() => {
    return [...skills.value].sort((first, second) => getRankingScore(second) - getRankingScore(first));
  });

  const marketStats = computed(() => {
    const completed = filteredSkills.value.reduce((sum, skill) => sum + skill.completedCount, 0);
    const open = filteredSkills.value.filter((skill) => skill.status === 'open').length;
    const reviews = filteredSkills.value.reduce((sum, skill) => sum + skill.reviews.length, 0);
    return { total: filteredSkills.value.length, completed, open, reviews };
  });

  const recentStats = computed(() => {
    const weekStart = getWeekStart();
    const monthStart = getMonthStart();

    const newSkillsThisWeek = filteredSkills.value.filter((skill) =>
      isWithinRange(skill.createdAt, weekStart)
    ).length;

    const completedThisWeek = filteredSkills.value.reduce((sum, skill) => {
      const dates = skill.completedDates || [];
      return sum + dates.filter((date) => isWithinRange(date, weekStart)).length;
    }, 0);

    const activeMatched = filteredSkills.value.filter((skill) => skill.status === 'matched').length;

    const reviewsThisMonth = filteredSkills.value.reduce((sum, skill) => {
      return sum + skill.reviews.filter((review) => isWithinRange(review.createdAt, monthStart)).length;
    }, 0);

    return {
      newSkillsThisWeek,
      completedThisWeek,
      activeMatched,
      reviewsThisMonth,
      weekStartLabel: formatDate(weekStart),
      monthStartLabel: formatDate(monthStart),
    };
  });

  function selectSkill(skillId) {
    selectedSkillId.value = skillId;
  }

  function createSkill(payload) {
    const skill = {
      ...payload,
      id: `skill-${Date.now()}`,
      status: 'open',
      completedCount: 0,
      completedDates: [],
      reviews: [],
      createdAt: new Date().toISOString(),
    };

    skills.value = [skill, ...skills.value];
    selectedSkillId.value = skill.id;
  }

  function updateStatus(skillId, status) {
    skills.value = skills.value.map((skill) => {
      if (skill.id !== skillId) return skill;
      const wasNotCompleted = skill.status !== 'completed';
      const isNowCompleted = status === 'completed';
      const completedIncrement = isNowCompleted && wasNotCompleted ? 1 : 0;
      const completedDates = skill.completedDates || [];
      const newCompletedDates = isNowCompleted && wasNotCompleted
        ? [...completedDates, formatDate(new Date())]
        : completedDates;
      return { ...skill, status, completedCount: skill.completedCount + completedIncrement, completedDates: newCompletedDates };
    });
  }

  function addReview(skillId, review) {
    skills.value = skills.value.map((skill) => {
      if (skill.id !== skillId) return skill;
      return {
        ...skill,
        reviews: [
          {
            ...review,
            id: `review-${Date.now()}`,
            createdAt: new Date().toISOString().slice(0, 10),
          },
          ...skill.reviews,
        ],
      };
    });
  }

  function resetFilters() {
    filters.value = { ...emptyFilters };
  }

  function resetSkills() {
    skills.value = resetStoredSkills();
    selectedSkillId.value = skills.value[0]?.id || '';
    resetFilters();
  }

  return {
    filters,
    filteredSkills,
    marketStats,
    recentStats,
    rankings,
    selectedSkill,
    selectedSkillId,
    skills,
    addReview,
    createSkill,
    resetFilters,
    resetSkills,
    selectSkill,
    updateStatus,
  };
}
