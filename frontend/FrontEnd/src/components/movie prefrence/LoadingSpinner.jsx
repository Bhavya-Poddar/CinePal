import React from "react";

export default function LoadingSpinner({
  text = "Loading movies..."
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20">

      <div className="relative">

        <div className="h-16 w-16 animate-spin rounded-full border-4 border-gray-200 border-t-[#9c3025]" />

      </div>

      <h2 className="mt-6 text-2xl font-bold text-[#171717]">
        {text}
      </h2>

      <p className="mt-2 text-gray-500">
        Please wait while we fetch recommendations.
      </p>

    </div>
  );
}