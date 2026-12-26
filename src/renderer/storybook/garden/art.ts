const pictures = import.meta.glob<string>('../art/garden/*.webp', { eager: true, import: 'default' });

export function art(name: string) {
  return pictures[`../art/garden/${name}.webp`];
}
