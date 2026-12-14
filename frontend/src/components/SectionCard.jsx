export function SectionCard({ imgPath, name, onClick }) {
  return (
    <button
      onClick={onClick}
      type="button"
      className="flex flex-col justify-between h-[182px] w-[182px] lg:w-[190px] lg:h-[190px] bg-[#F2F8FD] border border-[#123854]/30 rounded-xl overflow-hidden cursor-pointer"
    >
      {" "}
      <div className="flex-1 flex items-center justify-center overflow-hidden">
        <img
          src={imgPath}
          alt={name}
          className="max-w-[182px] max-h-[140px] lg:max-w-[190px] lg:max-h-[147px]"
        />
      </div>
      <div className="bg-[#123854] h-10.5 overflow-hidden rounded-b-xl flex p-3 items-center justify-between">
        <span className="text-sm text-white">{name}</span>
        <img src="/arrow.svg" alt="arrow" className="max-w-4 max-h-4" />
      </div>
    </button>
  );
}
