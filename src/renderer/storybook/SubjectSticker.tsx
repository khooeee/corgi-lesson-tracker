import { useContext } from 'react';
import ball from './art/ball.webp';
import book from './art/book.webp';
import flask from './art/flask.webp';
import globe from './art/globe.webp';
import goggles from './art/goggles.webp';
import notes from './art/notes.webp';
import owl from './art/owl.webp';
import palette from './art/palette.webp';
import pencil from './art/pencil.webp';
import piano from './art/piano.webp';
import robot from './art/robot.webp';
import sneaker from './art/sneaker.webp';
import star from './art/star.webp';
import { SubjectAliases } from './SubjectAliases';

const subjects: [RegExp, string][] = [
  [/\brobotics\b/i, robot],
  [/\bphilosophy\b/i, owl],
  [/\bgeography\b/i, globe],
  [/\btriathlon\b/i, sneaker],
  [/\b(piano|keyboard)\b/i, piano],
  [/\b(art|arts|painting|drawing|crafts?)\b/i, palette],
  [/\b(swim|swimming)\b/i, goggles],
  [/\b(music|musicianship|violin|guitar|cello|choir|singing|flute|band|drums?)\b/i, notes],
  [/\b(science|biology|chemistry|physics)\b/i, flask],
  [/\b(math|maths|mathematics|writing|geometry|algebra)\b/i, pencil],
  [/\b(reading|books?|english|literature|language|history)\b/i, book],
  [/\b(soccer|football)\b/i, ball],
];

function stickerFor(name: string | undefined) {
  if (!name) return;
  return subjects.find(([pattern]) => pattern.test(name))?.[1];
}

/** The same name gets the same sticker on the timetable and in daily practice. */
export function SubjectSticker({ name }: { name: string }) {
  const alias = useContext(SubjectAliases)[name.trim().toLowerCase()];
  const sticker = stickerFor(alias) ?? stickerFor(name) ?? star;
  return <img className="sticker" src={sticker} alt="" draggable={false} />;
}
