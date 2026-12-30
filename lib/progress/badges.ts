import type { StreakState } from "./streak";

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  requirement: string;
}

export interface BadgeStatus extends BadgeDefinition {
  earned: boolean;
}

export interface BadgeInput {
  completedCount: number;
  totalLessons: number;
  streak: StreakState;
}

export function getBadges(input: BadgeInput): BadgeStatus[] {
  const { completedCount, totalLessons, streak } = input;
  const percent = totalLessons > 0 ? (completedCount / totalLessons) * 100 : 0;
  const allComplete = totalLessons > 0 && completedCount >= totalLessons;

  const defs: Array<BadgeDefinition & { earned: boolean }> = [
    {
      id: "first-step",
      title: "প্রথম ধাপ",
      description: "আপনি শেখার যাত্রা শুরু করেছেন।",
      requirement: "কমপক্ষে ১টি lesson সম্পন্ন করুন।",
      earned: completedCount >= 1,
    },
    {
      id: "getting-started",
      title: "শুরু হয়ে গেছে",
      description: "নিয়মিত শেখার একটি ভালো শুরু।",
      requirement: "কমপক্ষে ৫টি lesson সম্পন্ন করুন।",
      earned: completedCount >= 5,
    },
    {
      id: "consistent-learner",
      title: "ধারাবাহিক শিক্ষার্থী",
      description: "আপনি একটানা কয়েক দিন শিখেছেন।",
      requirement: "কমপক্ষে ৩ দিনের learning streak অর্জন করুন।",
      earned: streak.longestStreak >= 3,
    },
    {
      id: "dedicated-learner",
      title: "নিবেদিত শিক্ষার্থী",
      description: "এক সপ্তাহের ধারাবাহিকতা খুব শক্ত অভ্যাস।",
      requirement: "কমপক্ষে ৭ দিনের learning streak অর্জন করুন।",
      earned: streak.longestStreak >= 7,
    },
    {
      id: "halfway-there",
      title: "অর্ধেক পথ পেরিয়েছেন",
      description: "আপনি প্রকাশিত lesson-এর অর্ধেক শেষ করেছেন।",
      requirement: "প্রকাশিত lesson-এর কমপক্ষে ৫০% সম্পন্ন করুন।",
      earned: percent >= 50,
    },
    {
      id: "curriculum-finisher",
      title: "Curriculum Finisher",
      description: "আপনি প্রকাশিত সব lesson সম্পন্ন করেছেন।",
      requirement: "সব প্রকাশিত lesson সম্পন্ন করুন।",
      earned: allComplete,
    },
  ];

  return defs;
}
