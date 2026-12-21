import React from "react";
import { useState, useEffect } from "react";

interface VideoProps {
  videoUrl: string;
}

interface VideoDataResponse {
  items: Array<{
    snippet: {
      title: string;
    };
    statistics: {
      viewCount: string;
    };
  }>;
}

const Video: React.FC<VideoProps> = ({ videoUrl }) => {
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [videoTitle, setVideoTitle] = useState<string>("Loading...");
  const [videoViews, setVideoViews] = useState<string>("Loading...");

  const getVideoId = (url: string): string | null => {
    const match = url.match(
      /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/,
    );
    return match ? match[1] : null;
  };

  const videoId = getVideoId(videoUrl);
  const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;

  useEffect(() => {
    if (videoId) {
      const fetchVideoData = async (): Promise<void> => {
        try {
          const response = await fetch(
            `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${videoId}&key=${API_KEY}`,
          );
          const data: VideoDataResponse = await response.json();
          if (data.items && data.items.length > 0) {
            const videoData = data.items[0];
            setVideoTitle(videoData.snippet.title);
            setVideoViews(
              `${parseInt(videoData.statistics.viewCount).toLocaleString()} views`,
            );
          }
        } catch (error) {
          console.error("Error fetching video data:", error);
        }
      };

      fetchVideoData();
    }
  }, [API_KEY, videoId]);

  if (!videoId) {
    return (
      <div className="text-center text-red-500">
        <p>Invalid YouTube URL provided.</p>
      </div>
    );
  }

  const videoThumbnail = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
  const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1`;

  return (
    <div className="flex flex-col items-center justify-center py-1">
      <div
        className="relative w-full max-w-4xl rounded-xl overflow-hidden shadow-md border border-white/20 hover:shadow-lg transition-shadow"
        onMouseEnter={(e) => e.currentTarget.classList.add("hovered")}
        onMouseLeave={(e) => e.currentTarget.classList.remove("hovered")}
      >
        {!isVideoPlaying ? (
          <div className="relative w-full h-0" style={{ paddingTop: "56.25%" }}>
            <img
              src={videoThumbnail}
              alt="Video Thumbnail"
              className="absolute top-0 left-0 w-full h-full object-cover rounded-xl"
            />
            <div className="absolute top-0 left-0 w-full h-full bg-black/70 rounded-xl"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <button
                onClick={() => setIsVideoPlaying(true)}
                className="bg-black/70 p-4 rounded-full hover:bg-black/80 transition-colors cursor-pointer"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-16 w-16 hover:scale-110 transition-transform text-gray-300"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </button>
            </div>
          </div>
        ) : (
          <div
            className="relative w-full max-w-4xl mx-auto"
            style={{ paddingTop: "56.25%" }}
          >
            <iframe
              className="absolute top-0 left-0 w-full h-full rounded-xl shadow-lg border border-white/10"
              src={embedUrl}
              title="MichalBr - YouTube video player"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
            <button
              onClick={() => setIsVideoPlaying(false)}
              className="absolute top-4 right-4 bg-black/70 text-gray-300 p-2 rounded-full hover:bg-black/80 transition-colors cursor-pointer"
            >
              ✖
            </button>
          </div>
        )}
      </div>
      <div className="mt-4 flex justify-between w-full max-w-4xl">
        <h3 className="text-lg font-semibold text-gray-300 select-none">
          {videoTitle}
        </h3>
        <p className="text-sm text-gray-400 select-none">{videoViews}</p>
      </div>
    </div>
  );
};

export default Video;



/*







Určitě ano. Komponenta už teď používá dobrý princip (tzv. lite YouTube embed – místo těžkého iframe načte nejdříve jen náhledový obrázek), ale je v ní několik míst, která se dají výrazně vylepšit z hlediska odolnosti, výkonu, čistoty kódu a Tailwindu.

Hlavní věci k vylepšení
Robustnější extrakce videoId: Současný regex si neporadí s YouTube Shorts ([youtube.com/shorts/](https://youtube.com/shorts/)...), embed/... nebo s URL, kde je ?t=... před v= či za ním v parametru youtu.be/ID?si=... (ve vašem regexu chybí ošetření otazníku ? u youtu.be).

Fallback pro náhledový obrázek: Ne všechna videa (zvlášť starší nebo v nižším rozlišení) mají dostupný maxresdefault.jpg. Pokud neexistuje, YouTube vrátí šedou 120×90 placeholder fotku (nebo 404). Přidáním onError fallbacku na hqdefault.jpg tomu předejdete.

Lepší práce se stavy (loading / error / AbortController): Při rychlé změně videoUrl může starý fetch přepsat data novějšího videa. AbortController tento race condition vyřeší. Navíc je dobré ošetřit stav, kdy API nevrátí nic nebo selže (teď zůstane viset "Loading...").

Čistší Tailwind bez zbytečných triků:

Místo h-0 a paddingTop: "56.25%" použijte moderní třídu aspect-video.

Odstraňte manuální onMouseEnter / onMouseLeave manipulaci s DOM (classList.add("hovered")) – v Reactu se to dělá přes Tailwind třídy group a group-hover:....

Tlačítku pro zavření a přehrání přidejte aria-label pro přístupnost (a11y).

Bezpečnostní / API poznámka: Volat YouTube Data API přímo z frontendu pomocí VITE_YOUTUBE_API_KEY znamená, že klíč je viditelný v prohlížeči. Ujistěte se, že máte v Google Cloud Console nastavené omezení klíče na vaši doménu (HTTP referrer), nebo si data stahujte přes vlastní backend / proxy. Také zvažte použití youtube-nocookie.com pro lepší soukromí uživatelů.









import React, { useState, useEffect, useMemo } from "react";

interface VideoProps {
  videoUrl: string;
}

interface VideoDataResponse {
  items?: Array<{
    snippet: {
      title: string;
    };
    statistics: {
      viewCount: string;
    };
  }>;
}

const getVideoId = (url: string): string | null => {
  const regex =
    /(?:youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = url.match(regex);
  return match ? match[1] : null;
};

const formatViews = (count: string): string => {
  const num = Number(count);
  if (Number.isNaN(num)) return "";
  return `${new Intl.NumberFormat("cs-CZ").format(num)} zhlédnutí`;
};

const Video: React.FC<VideoProps> = ({ videoUrl }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoTitle, setVideoTitle] = useState<string>("Načítání...");
  const [videoViews, setVideoViews] = useState<string>("");
  const [thumbnailSrc, setThumbnailSrc] = useState<string>("");

  const videoId = useMemo(() => getVideoId(videoUrl), [videoUrl]);
  const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;

  // Reset přehrávání a náhledu při změně URL
  useEffect(() => {
    setIsPlaying(false);
    if (videoId) {
      setThumbnailSrc(`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`);
    }
  }, [videoId]);

  useEffect(() => {
    if (!videoId) return;

    if (!apiKey) {
      setVideoTitle("YouTube Video");
      setVideoViews("");
      return;
    }

    const controller = new AbortController();

    const fetchVideoData = async () => {
      setVideoTitle("Načítání...");
      setVideoViews("");

      try {
        const response = await fetch(
          `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${videoId}&key=${apiKey}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: VideoDataResponse = await response.json();
        const videoData = data.items?.[0];

        if (videoData) {
          setVideoTitle(videoData.snippet.title);
          setVideoViews(formatViews(videoData.statistics.viewCount));
        } else {
          setVideoTitle("Video nenalezeno");
        }
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          console.error("Error fetching video data:", error);
          setVideoTitle("Nepodařilo se načíst název videa");
        }
      }
    };

    fetchVideoData();

    return () => controller.abort();
  }, [apiKey, videoId]);

  if (!videoId) {
    return (
      <div className="text-center text-red-500 py-4">
        <p>Neplatná YouTube URL adresa.</p>
      </div>
    );
  }

  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`;

  const handleThumbnailError = () => {
    // Pokud maxresdefault neexistuje, spadne na hqdefault
    if (thumbnailSrc.includes("maxresdefault.jpg")) {
      setThumbnailSrc(`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-2 w-full">
      <div className="group relative w-full max-w-4xl aspect-video rounded-xl overflow-hidden shadow-md border border-white/20 hover:shadow-lg transition-shadow bg-black">
        {!isPlaying ? (
          <>
            <img
              src={thumbnailSrc}
              onError={handleThumbnailError}
              alt={videoTitle}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/50 group-hover:bg-black/40 transition-colors" />
            <div className="absolute inset-0 flex items-center justify-center">
              <button
                type="button"
                onClick={() => setIsPlaying(true)}
                aria-label={`Přehrát video: ${videoTitle}`}
                className="bg-black/70 p-4 rounded-full hover:bg-black/90 transition-colors cursor-pointer"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-14 w-14 text-gray-200 transition-transform group-hover:scale-110"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </button>
            </div>
          </>
        ) : (
          <>
            <iframe
              className="w-full h-full"
              src={embedUrl}
              title={videoTitle || "MichalBr - YouTube video player"}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
            <button
              type="button"
              onClick={() => setIsPlaying(false)}
              aria-label="Zavřít video"
              className="absolute top-3 right-3 bg-black/75 text-gray-200 w-9 h-9 flex items-center justify-center rounded-full hover:bg-black/95 transition-colors cursor-pointer"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </>
        )}
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-4 w-full max-w-4xl">
        <h3 className="text-lg font-semibold text-gray-300 truncate">
          {videoTitle}
        </h3>
        {videoViews && (
          <p className="text-sm text-gray-400 shrink-0">{videoViews}</p>
        )}
      </div>
    </div>
  );
};

export default Video;


*/