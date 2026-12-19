import React from "react";

type ButtonData = {
  label: string;
  value: string;
};

type Props = {
  buttons: ButtonData[];
  selected: string;
  onButtonClick: (value: string) => void;
};

const CategoryButtonComponent: React.FC<Props> = ({ buttons, selected, onButtonClick }) => {
  return (
    <div className="no-scrollbar flex w-full gap-1 overflow-x-auto rounded-2xl border border-white/[0.07] bg-[#0d1220]/80 p-1.5 backdrop-blur md:inline-flex md:w-auto">
      {buttons.map((button) => {
        const active = selected === button.value;
        return (
          <button
            key={button.value}
            type="button"
            onClick={() => onButtonClick(button.value)}
            className={`flex-1 whitespace-nowrap rounded-xl px-4 py-2.5 text-[13.5px] font-semibold transition-all duration-200 md:flex-none md:px-6 md:text-sm ${
              active
                ? "bg-gradient-to-r from-[#6c63ff] to-[#9b59f5] text-white shadow-[0_8px_20px_-8px_rgba(108,99,255,0.8)]"
                : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
            }`}
          >
            {button.label}
          </button>
        );
      })}
    </div>
  );
};

export default CategoryButtonComponent;