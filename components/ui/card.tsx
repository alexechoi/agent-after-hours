import {cn} from '@/lib/utils';
export const Card=({className,...p}:React.HTMLAttributes<HTMLElement>&{as?:never})=><section className={cn('rounded-xl border border-border bg-card text-card-foreground shadow-sm',className)} {...p}/>;
