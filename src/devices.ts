export type Platform = 'ios' | 'android'
export interface DeviceModel {
  id: string; name: string; platform: Platform
  w: number; h: number      // screen size in CSS px
  bezel: number; radius: number // outer corner radius
}
export const IOS_MODELS: DeviceModel[] = [
  { id: 'iphone-16-pro', name: 'iPhone 16 Pro', platform: 'ios', w: 402, h: 874, bezel: 12, radius: 66 },
  { id: 'iphone-16-pro-max', name: 'iPhone 16 Pro Max', platform: 'ios', w: 440, h: 956, bezel: 12, radius: 70 },
  { id: 'iphone-15', name: 'iPhone 15', platform: 'ios', w: 393, h: 852, bezel: 13, radius: 62 },
  { id: 'iphone-15-pro', name: 'iPhone 15 Pro', platform: 'ios', w: 393, h: 852, bezel: 11, radius: 62 },
]
export const ANDROID_MODELS: DeviceModel[] = [
  { id: 'pixel-9-pro', name: 'Google Pixel 9 Pro', platform: 'android', w: 412, h: 915, bezel: 10, radius: 54 },
  { id: 'pixel-9-pro-xl', name: 'Google Pixel 9 Pro XL', platform: 'android', w: 448, h: 998, bezel: 10, radius: 56 },
  { id: 'galaxy-s25', name: 'Samsung Galaxy S25', platform: 'android', w: 360, h: 780, bezel: 8, radius: 42 },
  { id: 'galaxy-s25-ultra', name: 'Samsung Galaxy S25 Ultra', platform: 'android', w: 412, h: 891, bezel: 8, radius: 30 },
]
export const MODELS: Record<Platform, DeviceModel[]> = { ios: IOS_MODELS, android: ANDROID_MODELS }
