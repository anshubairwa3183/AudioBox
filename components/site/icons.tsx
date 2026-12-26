import type { SVGProps } from 'react';

const Icon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props} />
);
export const SpeakerIcon = () => <Icon><rect x="6" y="2.500" width="12" height="19" rx="2.500" /><circle cx="12" cy="14.500" r="3.250" /><path d="M12 7v.01" /></Icon>;
export const BluetoothIcon = () => <Icon><path d="m7 7 10 10-5 4.500v-19L17 7 7 17" /></Icon>;
export const MonitorIcon = () => <Icon><rect x="2.500" y="4" width="19" height="13" rx="2" /><path d="M8.500 20.500h7M12 17v3.500" /></Icon>;
export const PhoneIcon = () => <Icon><rect x="6.500" y="2.500" width="11" height="19" rx="2.500" /><path d="M11 18.500h2" /></Icon>;
export const HeadphonesIcon = () => <Icon><path d="M3.500 15v-3a8.500 8.500 0 0 1 17 0v3" /><rect x="3.500" y="13.500" width="4" height="7" rx="1.750" /><rect x="16.500" y="13.500" width="4" height="7" rx="1.750" /></Icon>;
export const MusicIcon = () => <Icon><path d="M9 18V5.500l11-2V16" /><circle cx="6.250" cy="18" r="2.750" /><circle cx="17.250" cy="16" r="2.750" /></Icon>;
export const BrowserIcon = () => <Icon><rect x="2.500" y="4" width="19" height="16" rx="2.500" /><path d="M2.500 9h19M6 6.500v.01M9 6.500v.01" /></Icon>;
export const GameIcon = () => <Icon><path d="M7.500 7h9a5 5 0 0 1 4.900 4l.9 4.300a2.600 2.600 0 0 1-4.600 2.100L16 15.500H8l-1.700 1.900a2.600 2.600 0 0 1-4.600-2.100L2.600 11a5 5 0 0 1 4.900-4ZM8.500 9.750v3M7 11.250h3M15 11.250h.01M17 11.250h.01" /></Icon>;
export const PlayIcon = () => <Icon fill="currentColor" stroke="none"><path d="M7.500 4.700v14.600c0 .8.900 1.300 1.500.8l11-7.300c.6-.4.6-1.200 0-1.600l-11-7.300c-.6-.5-1.500 0-1.500.8Z" /></Icon>;
export const StopIcon = () => <Icon fill="currentColor" stroke="none"><rect x="6.500" y="6.500" width="11" height="11" rx="2" /></Icon>;
export const DownloadIcon = () => <Icon><path d="M12 3.500v12m0 0 4.500-4.500M12 15.500 7.500 11M4 20.500h16" /></Icon>;
export const MinusIcon = () => <Icon><path d="M6 12h12" /></Icon>;
export const PlusIcon = () => <Icon><path d="M6 12h12M12 6v12" /></Icon>;

export const speakerIcons = [SpeakerIcon, BluetoothIcon, MonitorIcon, HeadphonesIcon];
