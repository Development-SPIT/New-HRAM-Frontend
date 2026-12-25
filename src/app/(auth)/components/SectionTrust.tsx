function Overlay() {
  return (
    <div className="absolute bg-[rgba(255,255,255,0.05)] left-[24px] rounded-[10px] size-[40px] top-[24px]" data-name="Overlay">
      <div className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-['Inter:Regular',sans-serif] font-normal h-[24px] justify-center leading-[0] left-[calc(50%+0.15px)] not-italic text-[#e8e8f0] text-[19.2px] text-center top-[calc(50%-1px)] w-[5.648px]">
        <p className="leading-[normal]">🏢</p>
      </div>
    </div>
  );
}

function BackgroundBorder() {
  return (
    <div className="absolute bg-gradient-to-b from-[#f8fafc] to-[#f1f5f9] border border-[rgba(255,255,255,0.08)] border-solid h-[190.39px] left-0 right-[786.67px] rounded-[18px] top-0" data-name="Background+Border">
      <Overlay />
      {/* <div className="-translate-y-1/2 absolute flex flex-row font-['Bricolage_Grotesque:Bold',sans-serif] font-bold h-[18px] justify-center leading-[0] left-[24px] right-[236.79px] text-[#1f1f1f] dark:text-gray-100 text-[15px] top-[83px] tracking-[-0.3px]" style={{ fontVariationSettings: "'opsz' 14, 'wdth' 100" }}> */}
      {/* </div> */}
      <div className="-translate-y-1/2 absolute flex flex-col font-['Bricolage_Grotesque:Bold',sans-serif] font-bold h-[18px] justify-center leading-[0] left-[24px] not-italic right-[24.27px] text-[13px] text-black dark:text-gray-100 top-[83px]">
        <p className="leading-[normal] whitespace-nowrap text-[15px] tracking-[-0.3px]" style={{ fontVariationSettings: "'opsz' 14, 'wdth' 100" }}>Built for all sizes</p>
      </div>
      <div className="-translate-y-1/2 absolute flex flex-col font-['Inter:Regular',sans-serif] font-normal h-[57.6px] justify-center leading-[0] left-[24px] not-italic right-[24.27px] text-[13px] text-black dark:text-gray-100 top-[132.8px]">
        <p className="leading-[20.8px] mb-0">From small teams to enterprises managing employees across multiple branches and departments</p>
      </div>
    </div>
  );
}

function Overlay1() {
  return (
    <div className="absolute bg-[rgba(255,255,255,0.05)] left-[24px] rounded-[10px] size-[40px] top-[24px]" data-name="Overlay">
      <div className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-['Inter:Regular',sans-serif] font-normal h-[24px] justify-center leading-[0] left-[calc(50%+0.16px)] not-italic text-[#e8e8f0] text-[19.2px] text-center top-1/2 w-[10.535px]">
        <p className="leading-[normal]">🔒</p>
      </div>
    </div>
  );
}

function BackgroundBorder1() {
  return (
    <div className="absolute bg-gradient-to-b from-[#f8fafc] to-[#f1f5f9] border border-[rgba(255,255,255,0.08)] border-solid h-[190.39px] left-[393.33px] right-[393.34px] rounded-[18px] top-0" data-name="Background+Border">
      <Overlay1 />
      <div className="-translate-y-1/2 absolute flex flex-col font-['Bricolage_Grotesque:Bold',sans-serif] font-bold h-[18px] justify-center leading-[0] left-[24px] right-[212.84px] text-[#1f1f1f] dark:text-gray-100 text-[15px] top-[83px] tracking-[-0.3px]" style={{ fontVariationSettings: "'opsz' 14, 'wdth' 100" }}>
        <p className="leading-[normal] whitespace-nowrap">{`Secure & compliant`}</p>
      </div>
      <div className="-translate-y-1/2 absolute flex flex-col font-['Inter:Regular',sans-serif] font-normal h-[57.6px] justify-center leading-[0] left-[24px] not-italic right-[51.71px] text-[13px] text-black dark:text-gray-100 top-[132.8px]">
        <p className="leading-[20.8px] mb-0">Role-based access, audit trails, and compliance ready reporting keep your employee data safe and auditable.</p>
        
      </div>
    </div>
  );
}

function Overlay2() {
  return (
    <div className="absolute bg-[rgba(255,255,255,0.05)] left-[24px] rounded-[10px] size-[40px] top-[24px]" data-name="Overlay">
      <div className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-['Inter:Regular',sans-serif] font-normal h-[24px] justify-center leading-[0] left-[calc(50%+0.14px)] not-italic text-[#e8e8f0] text-[19.2px] text-center top-[calc(50%-1px)] w-[5.648px]">
        <p className="leading-[normal]">🎯</p>
      </div>
    </div>
  );
}

function BackgroundBorder2() {
  return (
    <div className="absolute bg-gradient-to-b from-[#f8fafc] to-[#f1f5f9] border border-[rgba(255,255,255,0.08)] border-solid h-[190.39px] left-[786.66px] right-0 rounded-[18px] top-0" data-name="Background+Border">
      <Overlay2 />
      <div className="-translate-y-1/2 absolute flex flex-col font-['Bricolage_Grotesque:Bold',sans-serif] font-bold h-[18px] justify-center leading-[0] left-[24px] right-[234.98px] text-[#1f1f1f] dark:text-gray-100 text-[15px] top-[83px] tracking-[-0.3px]" style={{ fontVariationSettings: "'opsz' 14, 'wdth' 100" }}>
        <p className="leading-[normal] whitespace-nowrap">Free 30-day trial</p>
      </div>
      <div className="-translate-y-1/2 absolute flex flex-col font-['Inter:Regular',sans-serif] font-normal h-[57.6px] justify-center leading-[0] left-[24px] not-italic right-[25.9px] text-[13px] text-black dark:text-gray-100 top-[132.8px]">
        <p className="leading-[20.8px] mb-0">Try any plan free for 30 days. No credit card required. Migrate your data at any time, with no lock in.</p>
      </div>
    </div>
  );
}

export default function SectionTrust() {
  return (
    <div className="relative size-full" data-name="Section - TRUST">
      <BackgroundBorder />
      <BackgroundBorder1 />
      <BackgroundBorder2 />
    </div>
  );
}