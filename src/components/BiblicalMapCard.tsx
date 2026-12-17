import React from 'react';
import { Compass, MapPin, Mountain, Navigation } from 'lucide-react';
import { PlaceInfo } from '../types/study';

interface BiblicalMapCardProps {
  activePlace: PlaceInfo | null;
  relatedPlaces: PlaceInfo[];
  allPlaces: PlaceInfo[];
  onSelectPlace: (placeId: string) => void;
}

export const BiblicalMapCard: React.FC<BiblicalMapCardProps> = ({
  activePlace,
  relatedPlaces,
  allPlaces,
  onSelectPlace
}) => {
  const displayPlace = activePlace ?? relatedPlaces[0] ?? allPlaces[0] ?? null;

  if (!displayPlace) {
    return (
      <div className="p-5 bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#2E2A25] rounded-lg text-sm text-[#78716C] dark:text-[#A8A29E]">
        선택된 지명 정보가 없습니다. 본문에서 지명을 클릭해 보세요.
      </div>
    );
  }

  const isLevant = displayPlace.mapRegion === 'levant';
  const regionPlaces = allPlaces.filter((p) => p.mapRegion === displayPlace.mapRegion);

  return (
    <div className="bg-white dark:bg-[#1C1917] border border-[#E5DFD3] dark:border-[#2E2A25] rounded-lg overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#EFEAE0] dark:border-[#2E2A25] bg-[#F7F4EE] dark:bg-[#24201C] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <MapPin className="w-4 h-4 text-[#92400E] dark:text-[#FBBF24] shrink-0" />
          <h3 className="text-sm font-semibold text-[#1C1917] dark:text-[#F5F5F4] truncate">
            성경 지명 위치 지도
          </h3>
        </div>
        <span className="text-xs text-[#78716C] dark:text-[#A8A29E] font-mono-tabular whitespace-nowrap shrink-0">
          {isLevant ? '팔레스타인 · 레반트' : '지중해 · 근동'}
        </span>
      </div>

      {/* Related place quick switcher */}
      {relatedPlaces.length > 0 && (
        <div className="px-4 py-2 border-b border-[#EFEAE0] dark:border-[#2E2A25] bg-[#FBF9F5] dark:bg-[#181614] flex items-center gap-1.5 overflow-x-auto">
          <span className="text-[11px] text-[#78716C] dark:text-[#A8A29E] whitespace-nowrap shrink-0 mr-1">
            관련 지명:
          </span>
          {relatedPlaces.map((p) => {
            const isSelected = p.id === displayPlace.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectPlace(p.id)}
                className={`px-2 py-1 text-xs rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#92400E] dark:bg-[#D97706] text-white font-medium'
                    : 'bg-[#EFEAE0] dark:bg-[#292524] text-[#44403C] dark:text-[#D6D3D1] hover:bg-[#E5DFD3] dark:hover:bg-[#34302B]'
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Visual SVG Schematic Map */}
      <div className="relative bg-[#F4EFE4] dark:bg-[#181613] border-b border-[#E5DFD3] dark:border-[#2E2A25]">
        <svg
          viewBox="0 0 400 380"
          className="w-full h-56 block select-none"
          role="img"
          aria-label={`${displayPlace.name} 위치 지도`}
        >
          <defs>
            <pattern id="coordGrid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                className="stroke-[#DFD6C5] dark:stroke-[#2A2622]"
                strokeWidth="0.6"
              />
            </pattern>
          </defs>

          {/* Archival coordinate grid */}
          <rect width="400" height="380" className="fill-[#F5EFE3] dark:fill-[#1A1815]" />
          <rect width="400" height="380" fill="url(#coordGrid)" />

          {isLevant ? (
            <g>
              {/* Mediterranean Sea */}
              <path
                d="M 0,0 L 166,0 C 160,30 152,55 148,78 C 142,102 137,118 143,124 C 136,136 130,175 123,220 C 115,275 103,320 75,355 L 0,380 Z"
                className="fill-[#DCE8EE] dark:fill-[#1B2B38] stroke-[#B8CED9] dark:stroke-[#2D4456]"
                strokeWidth="1.2"
              />
              {/* Land Contour Shading */}
              <path
                d="M 185,80 C 210,85 225,135 215,195 C 205,250 205,310 185,350"
                fill="none"
                className="stroke-[#E4DAC6] dark:stroke-[#28241E]"
                strokeWidth="18"
                strokeLinecap="round"
                opacity="0.55"
              />
              {/* Sea of Galilee */}
              <ellipse
                cx="244"
                cy="118"
                rx="11"
                ry="17"
                className="fill-[#BFD9E6] dark:fill-[#223B4D] stroke-[#8FB6C9] dark:stroke-[#3D637C]"
                strokeWidth="1.1"
              />
              {/* Jordan River */}
              <path
                d="M 244,45 Q 246,80 244,101 M 244,135 Q 238,175 242,212 Q 245,250 242,282"
                fill="none"
                className="stroke-[#7FAFC7] dark:stroke-[#47738E]"
                strokeWidth="2"
                strokeLinecap="round"
              />
              {/* Dead Sea */}
              <path
                d="M 235,282 C 246,280 252,290 251,316 C 250,342 246,364 238,366 C 232,366 231,346 232,320 C 233,298 231,284 235,282 Z"
                className="fill-[#B8D2DF] dark:fill-[#223B4D] stroke-[#8FB6C9] dark:stroke-[#3D637C]"
                strokeWidth="1.1"
              />
              {/* Geographic Region Labels */}
              <text x="58" y="160" fontSize="10" className="fill-[#5D7D8E] dark:fill-[#7BA3B8]" fontStyle="italic">
                지중해 (대해)
              </text>
              <text x="206" y="88" fontSize="9" className="fill-[#8C7E6A] dark:fill-[#8C8378]" letterSpacing="1.5">
                갈릴리
              </text>
              <text x="180" y="182" fontSize="9" className="fill-[#8C7E6A] dark:fill-[#8C8378]" letterSpacing="1.5">
                사마리아
              </text>
              <text x="168" y="268" fontSize="9" className="fill-[#8C7E6A] dark:fill-[#8C8378]" letterSpacing="1.5">
                유다
              </text>
              <text x="257" y="330" fontSize="8.5" className="fill-[#5D7D8E] dark:fill-[#7BA3B8]">
                사해
              </text>
              <text x="260" y="120" fontSize="8.5" className="fill-[#5D7D8E] dark:fill-[#7BA3B8]">
                갈릴리 바다
              </text>
            </g>
          ) : (
            <g>
              {/* Mediterranean & Aegean Sea */}
              <path
                d="M 0,105 L 400,105 L 400,320 L 0,320 Z"
                className="fill-[#DCE8EE] dark:fill-[#1B2B38]"
                opacity="0.45"
              />
              {/* Italy */}
              <path
                d="M 40,80 L 66,80 L 82,132 L 94,164 L 84,174 L 68,148 L 50,115 Z"
                className="fill-[#EDE5D5] dark:fill-[#27231E] stroke-[#CBBFA9] dark:stroke-[#3F3A34]"
                strokeWidth="1"
              />
              {/* Greece */}
              <path
                d="M 122,95 L 178,105 L 175,155 L 154,185 L 136,178 L 132,145 Z"
                className="fill-[#EDE5D5] dark:fill-[#27231E] stroke-[#CBBFA9] dark:stroke-[#3F3A34]"
                strokeWidth="1"
              />
              {/* Asia Minor */}
              <path
                d="M 192,102 L 310,98 L 312,174 L 284,184 L 200,180 L 194,142 Z"
                className="fill-[#EDE5D5] dark:fill-[#27231E] stroke-[#CBBFA9] dark:stroke-[#3F3A34]"
                strokeWidth="1"
              />
              {/* Levant & Mesopotamia */}
              <path
                d="M 278,180 L 400,130 L 400,305 L 250,305 L 270,255 L 286,205 Z"
                className="fill-[#EDE5D5] dark:fill-[#27231E] stroke-[#CBBFA9] dark:stroke-[#3F3A34]"
                strokeWidth="1"
              />
              {/* Egypt */}
              <path
                d="M 0,248 L 256,256 L 268,380 L 0,380 Z"
                className="fill-[#EFE8DA] dark:fill-[#231F1B] stroke-[#CBBFA9] dark:stroke-[#3F3A34]"
                strokeWidth="1"
              />
              {/* Rivers */}
              <path
                d="M 240,260 Q 236,305 234,375"
                fill="none"
                className="stroke-[#7FAFC7] dark:stroke-[#47738E]"
                strokeWidth="1.8"
              />
              <path
                d="M 314,132 Q 345,190 388,266"
                fill="none"
                className="stroke-[#7FAFC7] dark:stroke-[#47738E]"
                strokeWidth="1.6"
              />
              <path
                d="M 332,126 Q 362,172 392,262"
                fill="none"
                className="stroke-[#7FAFC7] dark:stroke-[#47738E]"
                strokeWidth="1.6"
              />
              <text x="115" y="218" fontSize="10" className="fill-[#5D7D8E] dark:fill-[#7BA3B8]" fontStyle="italic">
                지중해
              </text>
              <text x="234" y="142" fontSize="9" className="fill-[#8C7E6A] dark:fill-[#8C8378]">
                소아시아
              </text>
              <text x="334" y="198" fontSize="8.5" className="fill-[#8C7E6A] dark:fill-[#8C8378]">
                메소포타미아
              </text>
            </g>
          )}

          {/* Reference dots */}
          {regionPlaces.map((p) => {
            const isSelected = p.id === displayPlace.id;
            const cy = isLevant ? Math.min(365, p.coords.y * 0.78) : p.coords.y;
            const cx = p.coords.x;
            if (isSelected) return null;
            return (
              <g
                key={p.id}
                onClick={() => onSelectPlace(p.id)}
                className="cursor-pointer group"
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r="3.2"
                  className="fill-[#FBF9F5] dark:fill-[#1C1917] stroke-[#78716C] dark:stroke-[#A8A29E]"
                  strokeWidth="1.2"
                />
                <text
                  x={cx + 6}
                  y={cy + 3}
                  fontSize="8.5"
                  className="fill-[#57534E] dark:fill-[#A8A29E] pointer-events-none select-none"
                >
                  {p.name}
                </text>
              </g>
            );
          })}

          {/* Selected Pin */}
          {(() => {
            const cx = displayPlace.coords.x;
            const cy = isLevant
              ? Math.min(360, displayPlace.coords.y * 0.78)
              : displayPlace.coords.y;
            const labelLeft = cx > 275;
            return (
              <g>
                <circle cx={cx} cy={cy} r="13" className="fill-[#92400E] dark:fill-[#F59E0B]" opacity="0.16" />
                <circle cx={cx} cy={cy} r="7.5" className="fill-[#92400E] dark:fill-[#F59E0B]" opacity="0.3" />
                <circle
                  cx={cx}
                  cy={cy}
                  r="5"
                  className="fill-[#92400E] dark:fill-[#F59E0B] stroke-white dark:stroke-[#141210]"
                  strokeWidth="1.8"
                />
                <g transform={`translate(${labelLeft ? cx - 84 : cx + 10}, ${cy - 11})`}>
                  <rect
                    width="74"
                    height="20"
                    rx="4"
                    className="fill-[#1C1917] dark:fill-[#F5F5F4]"
                    opacity="0.94"
                  />
                  <text
                    x="37"
                    y="13.5"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    className="fill-[#FBF9F5] dark:fill-[#141210]"
                  >
                    {displayPlace.name}
                  </text>
                </g>
              </g>
            );
          })()}

          {/* Compass & Scale Bar */}
          <g transform="translate(22, 24)">
            <circle cx="0" cy="0" r="12" className="fill-[#FBF9F5] dark:fill-[#1C1917] stroke-[#CBBFA9] dark:stroke-[#3F3A34]" strokeWidth="1" opacity="0.9" />
            <path d="M 0,-8 L 3,2 L 0,0 L -3,2 Z" className="fill-[#92400E] dark:fill-[#F59E0B]" />
            <text x="0" y="9" textAnchor="middle" fontSize="6.5" fontWeight="700" className="fill-[#44403C] dark:fill-[#D6D3D1]">
              N
            </text>
          </g>
          <g transform="translate(20, 358)">
            <line x1="0" y1="0" x2="48" y2="0" className="stroke-[#57534E] dark:stroke-[#A8A29E]" strokeWidth="1.5" />
            <line x1="0" y1="-3" x2="0" y2="3" className="stroke-[#57534E] dark:stroke-[#A8A29E]" strokeWidth="1.2" />
            <line x1="48" y1="-3" x2="48" y2="3" className="stroke-[#57534E] dark:stroke-[#A8A29E]" strokeWidth="1.2" />
            <text x="24" y="-5" textAnchor="middle" fontSize="8" className="fill-[#57534E] dark:fill-[#A8A29E]">
              {isLevant ? '약 50 km' : '약 350 km'}
            </text>
          </g>
        </svg>
      </div>

      {/* Place Metadata Details */}
      <div className="p-4 space-y-3">
        <div className="flex items-baseline justify-between gap-2 pb-2 border-b border-[#EFEAE0] dark:border-[#2E2A25]">
          <div>
            <h4 className="text-base font-bold text-[#1C1917] dark:text-[#F5F5F4] font-editorial">
              {displayPlace.name}
            </h4>
            <p className="text-xs text-[#78716C] dark:text-[#A8A29E]">
              {displayPlace.englishName}
            </p>
          </div>
          {displayPlace.elevation && (
            <span className="text-xs text-[#57534E] dark:text-[#A8A29E] font-mono-tabular">
              {displayPlace.elevation}
            </span>
          )}
        </div>

        <dl className="space-y-2.5 text-[13px]">
          <div>
            <dt className="flex items-center gap-1.5 text-xs font-semibold text-[#78716C] dark:text-[#A8A29E] mb-0.5">
              <Compass className="w-3.5 h-3.5 text-[#92400E] dark:text-[#FBBF24]" />
              현대 지역/국가
            </dt>
            <dd className="text-[#1C1917] dark:text-[#E7E5E4] leading-relaxed">
              {displayPlace.modernRegion}
            </dd>
          </div>

          <div>
            <dt className="flex items-center gap-1.5 text-xs font-semibold text-[#78716C] dark:text-[#A8A29E] mb-0.5">
              <Navigation className="w-3.5 h-3.5 text-[#92400E] dark:text-[#FBBF24]" />
              주요 성경 지명과의 거리·방향
            </dt>
            <dd className="text-[#1C1917] dark:text-[#E7E5E4] leading-relaxed">
              {displayPlace.distanceAndDirection}
            </dd>
          </div>

          <div>
            <dt className="flex items-center gap-1.5 text-xs font-semibold text-[#78716C] dark:text-[#A8A29E] mb-0.5">
              <Mountain className="w-3.5 h-3.5 text-[#92400E] dark:text-[#FBBF24]" />
              핵심 지리적 특징
            </dt>
            <dd className="text-[#44403C] dark:text-[#D6D3D1] leading-relaxed">
              {displayPlace.geographicalFeatures}
            </dd>
          </div>

          <div className="pt-2 border-t border-[#EFEAE0] dark:border-[#2E2A25]">
            <dt className="text-xs font-semibold text-[#78716C] dark:text-[#A8A29E] mb-0.5">
              성경적 의의
            </dt>
            <dd className="text-[#44403C] dark:text-[#D6D3D1] leading-relaxed">
              {displayPlace.biblicalSignificance}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
};
