import svgPaths from "./svg-yvdtzabhrg";

function Group() {
  return (
    <svg className="block size-full" fill="none" viewBox="0 0 364 378">
      <g id="Group">
        <path d={svgPaths.topLeft} fill="#04A2FB" id="Vector" />
        <path d={svgPaths.bars} fill="#0068FF" id="Vector_2" />
        <path d={svgPaths.topRight} fill="#0068FF" id="Vector_3" />
      </g>
    </svg>
  );
}

export default function Group1() {
  return (
    <div className="relative w-full h-full" data-name="Group">
      <Group />
    </div>
  );
}