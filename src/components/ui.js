export const cx = (...a) => a.filter(Boolean).join(' ');
const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5eead4]';
export const btn = cx('rounded-md border border-[#3a4152] bg-[#161a24] px-3 py-2 text-sm text-[#e7e9ee] hover:bg-[#1c2130] disabled:cursor-not-allowed disabled:opacity-50', focus);
export const btnMain = cx('rounded-md bg-[#5eead4] px-4 py-2 text-sm font-semibold text-[#0b0e14] hover:bg-[#8af3e2] disabled:cursor-not-allowed disabled:opacity-50', focus);
export const card = 'rounded-xl border border-[#1e2330] bg-[#11141c] p-4';
export const field = 'w-full min-w-0 rounded-md border border-[#3a4152] bg-[#0e1119] p-2 text-sm text-[#e7e9ee] focus:border-[#5eead4] focus:outline-none';
