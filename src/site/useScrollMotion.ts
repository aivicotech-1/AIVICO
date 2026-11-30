import { useEffect } from 'react';
import { setupScrollMotion } from './scrollMotion';
export function useScrollMotion() { useEffect(setupScrollMotion, []); }
