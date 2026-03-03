type Props = {
    difficulty: "madali" | "katamtaman" | "mahirap";
    onChange: (difficulty: "madali" | "katamtaman" | "mahirap") => void;
  };
  
  export default function DifficultySelector({ difficulty, onChange }: Props) {
    return (
      <div className="flex gap-3">
        {(["madali", "katamtaman", "mahirap"] as const).map((level) => (
          <button
            key={level}
            onClick={() => onChange(level)}
            className={`px-4 py-2 rounded ${
              difficulty === level
                ? "bg-blue-600 text-white"
                : "bg-gray-200"
            }`}
          >
            {level}
          </button>
        ))}
      </div>
    );
  }