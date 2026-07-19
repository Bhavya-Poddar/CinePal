import Login from "../components/auth/Login";
import Register from "../components/auth/Register";

const AuthPage = () => {

  return (
    <main className="relative min-h-screen bg-[#f2efe8]">
      <div
        className="absolute left-1/2 top-7 z-50-translate-x-1/2 text-center ">

        <h1
          className="font-serif text-3xl font-bold tracking-[0.45em] text-black">
          CINEPAL
        </h1>


        <div className="mx-auto my-2 h-px w-48 bg-black/30" />


        <p
          className=" text-[8px] font-semibold tracking-[0.4em] text-neutral-600">
          YOUR CINEMA. YOUR COMMUNITY.
        </p>
      </div>

      <div className="grid min-h-screen lg:grid-cols-2">
        <Login />
        <Register />
      </div>

      <div className="absolute bottom-10 left-1/2 top-32 z-40 hidden-translate-x-1/2 lg:flex lg:flex-col lg:items-center">

        <div className="w-px flex-1 bg-black/20" />

        <span
          className="
            my-4
            [writing-mode:vertical-rl]
            text-[9px]
            font-semibold
            tracking-[0.5em]
            text-neutral-600
          "
        >
          FILM IS OUR LANGUAGE
        </span>

        <div className="w-px flex-1 bg-black/20" />

      </div>

    </main>

  );

};

export default AuthPage;