export interface ActivityItem {
  id: string;
  label: string;
  icon: string;
}
interface ActivityBarProps {
  items: ActivityItem[];
  activeId: string | null;
  onSelect: (id: string) => void;
}
export const ActivityBar: React.FC<ActivityBarProps> = ({
  items,
  activeId,
  onSelect,
}) => {
  return (
    <div className="flex w-10 flex-col items-center bg-ink-950">
      {items.map((item) => {
        return (
          <button
            key={item.id}
            title={item.label}
            onClick={() => onSelect(item.id)}
            className={`flex h-12 w-10 items-center justify-center  text-xl ${
              item.id === activeId
                ? " bg-white/10 text-cream"
                : "border-transparent text-cream/50 hover:text-cream"
            }`}
          >
            <i className={item.icon} aria-hidden="true"></i>
          </button>
        );
      })}
    </div>
  );
};
