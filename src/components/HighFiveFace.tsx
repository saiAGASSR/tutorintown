"use client";

import { useId } from "react";

// Traced in the 1200 × 800 high-five viewBox. The far eyes stop at the
// student's hair and the tutor's glasses, leaving both silhouettes intact.
const profiles = {
  student: {
    lids: [
      {
        skin: "M249 304C250 277 266 263 282 266C300 268 308 294 307 303C296 311 260 321 249 304Z",
        lash: "M253 300Q271 315 302 300M259 304L250 301M259 303L253 297",
      },
      {
        skin: "M331 290C318 274 325 251 336 254Q345 262 352 281L354 289Q340 293 331 290Z",
        lash: "M331 285Q342 291 351 281M348 284L353 278",
      },
    ],
    cheek: "M302 344Q315 329 334 323Q365 311 366 330L369 365Q358 383 331 368Q305 359 302 344Z",
    lip: "M307 344Q319 342 339 333Q353 326 359 325Q357 344 345 350Q323 359 307 344Z",
    smile: "M308 344C317 351 347 343 359 326",
    shine: "M334 348Q342 346 346 343",
  },
  teacher: {
    lids: [
      {
        skin: "M878 193Q878 173 888 168Q895 170 893 184L887 193L881 196Z",
        lash: "M880 188Q883 193 891 185",
      },
      {
        skin: "M916 205C914 172 943 166 952 194L953 205Q947 216 930 212Q921 211 916 205Z",
        lash: "M920 202Q930 213 950 202",
      },
    ],
    cheek: "M870 250Q884 255 906 257Q929 258 933 261Q916 279 899 294Q875 298 870 288Z",
    lip: "M871 250Q886 255 907 256L933 261Q912 278 886 276Q870 275 871 250Z",
    smile: "M872 253C875 269 910 270 932 261",
    shine: "M883 270Q890 273 898 271",
  },
};

export function HighFiveFace({ teacher }: { teacher: boolean }) {
  const id = useId();
  const face = teacher ? profiles.teacher : profiles.student;
  return (
    <g aria-hidden="true" pointerEvents="none" strokeLinecap="round">
      <defs>
        <filter id={id + "soft"} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="1.25" />
        </filter>
        <radialGradient id={id + "lid"} cx="48%" cy="60%" r="61%">
          <stop stopColor="#ffb384" />
          <stop offset=".56" stopColor="#ee915e" />
          <stop offset=".87" stopColor="#cd6b3e" />
          <stop offset="1" stopColor="#ea8252" />
        </radialGradient>
        <radialGradient id={id + "cheek"} cx="51%" cy="54%" r="56%">
          <stop stopColor="#e47147" />
          <stop offset=".62" stopColor="#f88e5a" />
          <stop offset=".83" stopColor="#fa955c" />
          <stop offset="1" stopColor="#fa9362" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "lip"} x2="0" y2="1">
          <stop stopColor="#9a321f" />
          <stop offset=".55" stopColor="#ba402b" />
          <stop offset=".82" stopColor="#fc8370" />
          <stop offset="1" stopColor="#db583f" />
        </linearGradient>
      </defs>
      {face.lids.map(({ skin, lash }) => (
        <g key={skin} className="eyelids">
          <path d={skin} fill={`url(#${id}lid)`} filter={`url(#${id}soft)`} />
          <path d={lash} fill="none" stroke="#a04b2f" strokeWidth="6" opacity=".36" filter={`url(#${id}soft)`} />
          <path d={lash} fill="none" stroke="#381915" strokeWidth={teacher ? 2.5 : 3} />
        </g>
      ))}
      <g className="quiet-smile">
        <path d={face.cheek} fill={`url(#${id}cheek)`} filter={`url(#${id}soft)`} />
        <path d={face.lip} fill={`url(#${id}lip)`} />
        <path d={face.smile} fill="none" stroke="#5e1d14" strokeWidth="3" />
        <path d={face.shine} fill="none" stroke="#ffb29a" strokeWidth="1.7" opacity=".8" />
      </g>
    </g>
  );
}
