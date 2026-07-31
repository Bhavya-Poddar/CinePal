import bg from "../assets/cinepal.jpg";

export default function Layout({ children }) {
  return (
    <div
      className="min-h-screen bg-cover bg-center bg-fixed relative"
      style={{
        backgroundImage: `url(${bg})`,
      }}
    >
      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-black/75 backdrop-blur-[1px]" />

      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}