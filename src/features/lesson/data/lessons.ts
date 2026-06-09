export type LessonWord = {
  id: string;
  english: string;
  japanese: string;
  question: string;
  emoji: string;
  cardTint: string;
  gentleHint: string;
};

export type Lesson = {
  id: string;
  title: string;
  words: LessonWord[];
  rewardExperience: number;
};

const fruitLesson: Lesson = {
  id: "fruit-hello-1",
  title: "くだもののことば",
  rewardExperience: 10,
  words: [
    {
      id: "apple",
      english: "Apple",
      japanese: "りんご",
      question: "えいごでりんごってなんていうの？",
      emoji: "🍎",
      cardTint: "#F5B8B8",
      gentleHint: "ルルは、りんごのえいごをしりたいみたい。"
    },
    {
      id: "grape",
      english: "Grape",
      japanese: "ぶどう",
      question: "えいごでぶどうってなんていうの？",
      emoji: "🍇",
      cardTint: "#CDB9E8",
      gentleHint: "ルルは、ぶどうのえいごをしりたいみたい。"
    },
    {
      id: "tangerine",
      english: "Tangerine",
      japanese: "みかん",
      question: "えいごでみかんってなんていうの？",
      emoji: "🍊",
      cardTint: "#F7C57D",
      gentleHint: "ルルは、みかんのえいごをしりたいみたい。"
    }
  ]
};

export const lessons: Lesson[] = [fruitLesson];

export const firstLesson = fruitLesson;

export function getLessonById(lessonId: string): Lesson {
  return lessons.find((lesson) => lesson.id === lessonId) ?? firstLesson;
}

export function getWordAtIndex(lesson: Lesson, index: number): LessonWord {
  return lesson.words[Math.min(index, lesson.words.length - 1)] ?? lesson.words[0]!;
}
