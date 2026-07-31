import { useState } from "react";

const suggestions = [
  {
    title: "Interstellar",
    rating: "8.7 ⭐",
    poster: "https://image.tmdb.org/t/p/w500/rAiYTfKGqDCRIIqo664sY9XZIvQ.jpg",
  },
  {
    title: "Inception",
    rating: "8.8 ⭐",
    poster: "https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
  },
];

export default function Chat() {
  const [messages, setMessages] = useState([
    { sender: "Alex", text: "Hey! Looking for a movie tonight?" },
  ]);

  const [input, setInput] = useState("");

  const sendMessage = () => {
    if (!input.trim()) return;

    setMessages((prev) => [
      ...prev,
      {
        sender: "You",
        text: input,
      },
    ]);

    setInput("");
  };

  const sendMovie = (movie) => {
    setMessages((prev) => [
      ...prev,
      {
        sender: "You",
        movie,
      },
    ]);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center p-8">
      <div className="bg-white w-full max-w-3xl rounded-xl shadow-lg overflow-hidden">

        <div className="bg-red-600 text-white p-4 text-xl font-bold">
          Chat with Alex
        </div>

        <div className="h-[500px] overflow-y-auto p-4 space-y-4">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={msg.sender === "You" ? "text-right" : "text-left"}
            >
              <div
                className={`inline-block rounded-xl p-3 ${
                  msg.sender === "You"
                    ? "bg-red-600 text-white"
                    : "bg-gray-200"
                }`}
              >
                <div className="font-bold mb-1">{msg.sender}</div>

                {msg.text && <div>{msg.text}</div>}

                {msg.movie && (
                  <div className="w-48 bg-white rounded-lg overflow-hidden text-black mt-2">
                    <img
                      src={msg.movie.poster}
                      alt={msg.movie.title}
                    />
                    <div className="p-2">
                      <h3 className="font-bold">
                        {msg.movie.title}
                      </h3>
                      <p>{msg.movie.rating}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t p-4">

          <div className="flex gap-2 mb-3">
            {suggestions.map((movie) => (
              <button
                key={movie.title}
                onClick={() => sendMovie(movie)}
                className="bg-red-500 text-white px-3 py-2 rounded-lg text-sm"
              >
                🎬 {movie.title}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              className="flex-1 border rounded-lg px-3 py-2"
              placeholder="Type a message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />

            <button
              onClick={sendMessage}
              className="bg-red-600 text-white px-5 rounded-lg"
            >
              Send
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}