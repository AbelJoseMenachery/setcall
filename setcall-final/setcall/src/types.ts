/** The information needed to prepare one film shoot day. */
export interface Shoot {
  productionName: string;
  date: string;
  location: string;
  generalCallTime: string;
  scenes: Scene[];
  cast: CastMember[];
}

/** A scene scheduled to be filmed during this shoot day. */
export interface Scene {
  id: string;
  sceneNumber: string;
  description: string;
  time: string;
}

/** A cast member's individual arrival time (not the scene start time). */
export interface CastMember {
  id: string;
  name: string;
  character: string;
  callTime: string;
}

export type ActiveTab = 'details' | 'scenes' | 'cast' | 'preview';
export type SaveStatus = 'saved' | 'unavailable';
