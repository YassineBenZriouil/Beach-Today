export type Beach = {
  id: string;
  name: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
  /** Coast orientation in degrees (0=N, 90=E, 180=S, 270=W) */
  orientation?: number;
};
