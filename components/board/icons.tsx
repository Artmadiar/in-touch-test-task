type IconProps = {
  className?: string;
  size?: number;
};

function makeIcon(d: string, defaultSize: number) {
  return function Icon({ className, size = defaultSize }: IconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden
        className={className}
      >
        <path
          d={d}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  };
}

export const PlusIcon = makeIcon("M12 5v14M5 12h14", 18);
export const PencilIcon = makeIcon(
  "M12 20h9M16.5 3.5a2.12 2.12 0 013 3L8 17l-4 1 1-4 11.5-11.5z",
  17,
);
export const CloseIcon = makeIcon("M6 6l12 12M18 6L6 18", 16);
