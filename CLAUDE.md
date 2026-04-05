# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a WeChat Mini Program (微信小程序) for child habit tracking. It allows parents to manage habits for their children, track daily check-ins, award points, and let children exchange points for rewards.

## Development Commands

```bash
# Run in WeChat Developer Tools
# Just open the project directory in WeChat DevTools

# Convert SVG icons to PNG (if needed)
npm run convert-icons
```

## Architecture

The app uses vanilla WeChat Mini Program framework (no external UI frameworks).

### Data Layer (`utils/`)
- **storage.js** - Local storage with child data isolation. Each child gets their own namespace (`child_{id}_{dataType}`). Handles data migration, defaults, and schema versioning.
- **business.js** - Core business logic: habit checking, points calculation, attendance tracking, exchange validation, wishlists, goals

### Pages (`pages/`)
- **home** - Today's habits, quick check-in, points display
- **habit** - Habit management (add/edit/delete)
- **exchange** - Reward catalog with purchase logic
- **growth** - Statistics, streaks, achievements
- **mine** - Child profile switching, settings
- Additional pages: `habit-edit`, `exchange-edit`, `exchange-records`, `points`, `settings`, `children`, `wishlist`, `goal`

### Key Business Rules
- Points earned from daily habit check-ins
- Weekly full attendance awards 70 bonus points
- Some exchange items unlock based on attendance streaks (last week full attendance, this week full attendance, consecutive two weeks)
- Purchase limits enforced (weekly/monthly)
- Wishlist and goal-setting for savings tracking

## Optional Backend

A simple Express server exists in `server/` for future cloud sync features (not currently used by the app).

```bash
cd server
npm install
npm start  # runs on port 3000
```

## Notes

- All data is stored locally using `wx.setStorageSync` - no cloud database
- Child switching is built into the app (multiple children support)
- The app auto-initializes with default habits and exchange items on first run