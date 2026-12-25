/** Such as "1 file" or "2 files". */
export function count(total: number, one: string, many: string): string {
  return `${total} ${total === 1 ? one : many}`;
}
