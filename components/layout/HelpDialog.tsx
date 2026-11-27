'use client';

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  QrCode,
  CheckCircle2,
  RefreshCw,
  Clock,
  Layers,
  Sparkles,
  ShieldCheck,
  Package,
} from 'lucide-react';

interface HelpDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function HelpDialog({ open, onOpenChange }: HelpDialogProps) {
  const protocols = [
    {
      step: '01',
      title: 'Scan-to-Issue in 10 Seconds',
      description:
        'Scan the bin QR code with a phone or laser barcode gun. System pre-fills item details; pick the student and confirm. Prevents unrecorded prototype hoarding.',
      icon: QrCode,
      tag: 'Fast Turnaround',
    },
    {
      step: '02',
      title: '2-Tap Returns with Condition Grading',
      description:
        'Graded as Good, Damaged, or Lost. Damaged units are isolated to the Faulty list and NEVER returned to available bins. Lost equipment flags student record.',
      icon: CheckCircle2,
      tag: 'Quality Control',
    },
    {
      step: '03',
      title: 'Automated Replenishment Engine',
      description:
        'Suggested procurement quantities = (Max Stock − Available − Pending Orders). Suppresses alerts when items are already on order with suppliers.',
      icon: RefreshCw,
      tag: 'Zero Stockouts',
    },
    {
      step: '04',
      title: 'Weekly 10-Minute Cycle Count',
      description:
        'Every Friday, lab associate spot-checks 5 random bins. Discrepancies are logged via immutable ADJUST ledger entries with mandatory audit reasons.',
      icon: Clock,
      tag: 'Ledger Audit',
    },
    {
      step: '05',
      title: 'Colour-Coded Zones & Bins (A–H)',
      description:
        '8 dedicated storage zones with anti-static bins for MCUs, fire-safe cabinets for Lithium batteries, and hanging reels for wire harnesses.',
      icon: Layers,
      tag: 'Visual Labelling',
    },
    {
      step: '06',
      title: '5S Standard & Front-Door Returns Tray',
      description:
        'Students deposit equipment into the padded "Returns Tray" at the lab exit. Lab technicians inspect and test equipment before shelf restoration.',
      icon: ShieldCheck,
      tag: 'Lab Culture',
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto p-6">
        <DialogHeader className="pb-2 border-b border-border">
          <div className="flex items-center gap-2 text-brand-600 mb-1">
            <Sparkles className="h-4 w-4" />
            <span className="text-xs font-bold uppercase tracking-wider">Masters&apos; Union Makers Lab</span>
          </div>
          <DialogTitle className="text-xl font-bold text-foreground">
            How This Keeps The Lab Organised
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Standard operating procedures for managing high-turnover components, prototyping tools, and student accountability.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
          {protocols.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.step}
                className="p-4 rounded-xl border border-border/80 bg-card/60 hover:border-brand-500/40 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="h-8 w-8 rounded-lg bg-brand-500/10 text-brand-600 flex items-center justify-center font-bold">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
                      {p.tag}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-foreground mb-1">
                    <span className="text-muted-foreground mr-1.5">{p.step}.</span>
                    {p.title}
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {p.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 p-3.5 rounded-lg bg-muted/40 border border-border text-xs text-muted-foreground flex items-center justify-between">
          <span>Need custom hardware for a student startup venture?</span>
          <span className="font-semibold text-foreground">Contact: makerslab@mastersunion.org</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
