'use client';
import * as React from 'react';
import * as D from '@radix-ui/react-dialog';
import {cn} from '@/lib/utils';
export const Dialog=D.Root;
export const DialogTitle=({className,...p}:React.ComponentProps<typeof D.Title>)=><D.Title className={cn('text-lg font-semibold tracking-tight',className)} {...p}/>;
export function DialogContent({className,children,...p}:React.ComponentProps<typeof D.Content>){return <D.Portal><D.Overlay className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px]"/><D.Content className={cn('fixed left-1/2 top-1/2 z-50 grid w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl border border-border bg-background p-6 shadow-lg max-h-[90dvh] overflow-y-auto',className)} {...p}>{children}<D.Close aria-label="Close" className="absolute right-4 top-4 rounded-sm text-muted-foreground opacity-70 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer">×</D.Close></D.Content></D.Portal>;}
