
'use client';

import { EventEmitter } from 'events';

// The events package must be installed for this to work in the client bundle
export const errorEmitter = new EventEmitter();
