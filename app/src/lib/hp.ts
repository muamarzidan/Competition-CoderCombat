export function hpBarColor(hp: number): string {
  if (hp > 70) return 'bg-primary';
  if (hp >= 30) return 'bg-accent';
  return 'bg-danger';
};
