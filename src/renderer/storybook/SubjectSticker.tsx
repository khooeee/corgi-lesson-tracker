import ball from './art/ball.webp';
import book from './art/book.webp';
import flask from './art/flask.webp';
import goggles from './art/goggles.webp';
import notes from './art/notes.webp';
import palette from './art/palette.webp';
import pencil from './art/pencil.webp';
import piano from './art/piano.webp';
import star from './art/star.webp';

const subjects: [RegExp, string][] = [
  [/\b(piano|keyboard)\b/i, piano],
  [/\b(art|arts|painting|drawing|crafts?)\b/i, palette],
  [/\b(swim|swimming)\b/i, goggles],
  [/\b(music|violin|guitar|cello|choir|singing|flute|band|drums?)\b/i, notes],
  [/\b(science|biology|chemistry|physics)\b/i, flask],
  [/\b(math|maths|mathematics|writing|geometry|algebra)\b/i, pencil],
  [/\b(reading|books?|english|literature|language|history)\b/i, book],
  [/\b(soccer|football)\b/i, ball],
];

/** The same name gets the same sticker on the timetable and in daily practice. */
export function SubjectSticker({ name }: { name: string }) {
  const sticker = subjects.find(([pattern]) => pattern.test(name))?.[1] ?? star;
  return <img className="sticker" src={sticker} alt="" draggable={false} />;
}
