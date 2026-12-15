interface ActionButtonProps {
  clickHandler: () => void;
  iconClassName: string;
}
const ActionButton: React.FC<ActionButtonProps> = ({
  clickHandler,
  iconClassName,
}) => {
  return (
    <button
      className="w-8 h-8 flex items-center justify-center bg-red-900 text-white  hover:bg-blue-600"
      onClick={clickHandler}
    >
      <span className="icon">
        <i className={iconClassName}></i>
      </span>
    </button>
  );
};
export default ActionButton;
