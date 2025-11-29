import { Generation } from '../services/api';

interface GenerationHistoryProps {
  generations: Generation[];
  onRestore: (generation: Generation) => void;
  isLoading: boolean;
}

export const GenerationHistory = ({
  generations,
  onRestore,
  isLoading,
}: GenerationHistoryProps): JSX.Element => {
  if (isLoading) {
    return (
      <div className="card dark:bg-gray-800">
        <h2 className="text-xl font-semibold mb-4 dark:text-white">Recent Generations</h2>
        <div className="flex justify-center py-8">
          <svg
            className="animate-spin h-8 w-8 text-primary-600 dark:text-primary-400"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
        </div>
      </div>
    );
  }

  if (generations.length === 0) {
    return (
      <div className="card dark:bg-gray-800">
        <h2 className="text-xl font-semibold mb-4 dark:text-white">Recent Generations</h2>
        <p className="text-gray-500 dark:text-gray-400 text-center py-8">No generations yet. Create your first one!</p>
      </div>
    );
  }

  return (
    <div className="card dark:bg-gray-800">
      <h2 className="text-xl font-semibold mb-4 dark:text-white">Recent Generations (Last 5)</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {generations.map((generation, index) => (
          <button
            key={generation.id}
            onClick={() => onRestore(generation)}
            className="group relative bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden hover:ring-2 hover:ring-primary-500 dark:hover:ring-primary-400 transition-all focus:outline-none focus:ring-2 focus:ring-primary-500 dark:focus:ring-primary-400 transform hover:scale-105 animate-fade-in"
            style={{ animationDelay: `${index * 0.1}s` }}
            aria-label={`Restore generation: ${generation.prompt}`}
          >
            <img
              src={`http://localhost:3001${generation.imageUrl}`}
              alt={generation.prompt}
              className="w-full h-40 object-cover"
            />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-opacity flex items-center justify-center">
              <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity font-medium">
                Restore
              </span>
            </div>
            <div className="p-3">
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{generation.prompt}</p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">{generation.style}</span>
                <span className="text-xs text-gray-400 dark:text-gray-500">
                  {new Date(generation.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
