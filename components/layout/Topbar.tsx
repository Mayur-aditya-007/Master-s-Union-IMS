'use client';

import React from 'react';
import { Search, Command, QrCode, Shield, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AlertBell } from './AlertBell';
import { ModeToggle } from '@/components/ui/mode-toggle';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface TopbarProps {
  onOpenScan: () => void;
  onOpenHelp: () => void;
}

export function Topbar({ onOpenScan, onOpenHelp }: TopbarProps) {
  return (
    <header className="h-14 shrink-0 border-b border-border bg-card/60 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
      {/* Left: Quick Search Button (`⌘K`) */}
      <div className="flex-1 max-w-md">
        <button
          onClick={onOpenScan}
          type="button"
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg border border-input bg-background/80 hover:bg-accent/60 text-muted-foreground hover:text-foreground text-xs shadow-xs transition-colors cursor-pointer group"
        >
          <div className="flex items-center gap-2 truncate">
            <Search className="h-3.5 w-3.5 text-muted-foreground group-hover:text-brand-600 transition-colors" />
            <span className="truncate">Search catalog, scan QR, jump to...</span>
          </div>

          <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
            <span className="text-xs">⌘</span>K
          </kbd>
        </button>
      </div>

      {/* Right: Actions, Alerts, Theme, Avatar */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Help Protocol Dialog Trigger */}
        <TooltipProvider delayDuration={300}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="iconSm"
                onClick={onOpenHelp}
                className="text-muted-foreground hover:text-foreground"
                aria-label="5S Lab Protocol"
              >
                <HelpCircle className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p>5S Makerspace Protocols</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {/* Operational Alert Bell */}
        <AlertBell />

        {/* Light / Dark Mode Toggle */}
        <ModeToggle />

        <div className="h-4 w-px bg-border mx-1" />

        {/* User Profile Pill */}
        <div className="flex items-center gap-2 pl-1">
          <div className="h-7 w-7 rounded-full bg-brand-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
            MU
          </div>
          <div className="hidden lg:flex flex-col text-left">
            <span className="text-xs font-semibold text-foreground leading-none">
              Lab Manager
            </span>
            <span className="text-[10px] text-muted-foreground leading-none mt-0.5">
              Admin Access
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
