"use client";

import React, { useState } from "react";
import EditorialHero from "@/components/common/EditorialHero";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Play, Image as ImageIcon, PlayCircle, MessageCircle } from "lucide-react";
import galleryData from "@/data/gallery.json";
import GalleryLightbox from "@/components/common/GalleryLightbox";
import VideoModal from "@/components/common/VideoModal";
import SectionHeading from "@/components/common/SectionHeading";

interface GalleryVideo {
  id: string;
  title: string;
  subtitle: string;
  thumbnail: string;
  duration: string;
  videoUrl: string;
}

const videos = (galleryData.featuredVideos.videos as GalleryVideo[]).filter(
  (video, index, list) => video.videoUrl?.trim() && list.findIndex(v => v.videoUrl === video.videoUrl) === index
);

const categoryAliases = new Map([
  ["bridal-jewellery", "bridal"],
  ["traditional-jewellery", "traditional"],
  ["gold-necklaces", "necklaces"],
  ["jhumkas-earrings", "earrings"],
  ["bangles-ornaments", "bangles"],
]);
const categories = [...galleryData.categories, { id: "traditional", label: "Traditional" }];

export default function GalleryView({ category = "all" }: { category?: string }) {
  const initial = categoryAliases.get(category) ?? category;
  const [activeMediaTab, setActiveMediaTab] = useState<"images" | "videos">("images");
  const router = useRouter();
  const activeCategory = categories.some(c => c.id === initial) ? initial : "all";
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<GalleryVideo | null>(null);

  // Filter items based on active category
  const filteredItems = galleryData.items.filter((item) => {
    if (activeCategory === "all") return true;
    if (activeCategory === "traditional") return ["bridal", "bangles", "earrings", "necklaces"].includes(item.category);
    return item.tags?.includes(activeCategory) || item.category === activeCategory;
  });

  const lightboxImages = filteredItems.map((item) => ({
    src: item.illustration ?? item.image,
    alt: item.title,
    title: item.title,
    description: item.illustration ? "AI design illustration. Ask us about materials and availability." : item.description,
  }));

  const handleOpenVideo = (video: GalleryVideo) => {
    setSelectedVideo(video);
    setVideoModalOpen(true);
  };

  return (
    <div className="w-full text-[#544038] bg-white">
      <EditorialHero image="/images/services/emerald-collar.webp" eyebrow={galleryData.hero.sectionSubtitle}
        title={galleryData.hero.title} description="Explore jewellery styles and repair techniques. AI illustrations are labelled so you can distinguish them from gallery photos." />

      {/* MAIN GALLERY BODY */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-5 space-y-5">

      {videos.length > 0 && (
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-4">
          <span className="hidden sm:block h-[1px] w-20 bg-[#C18A32]/50" />
          <div className="inline-flex items-center p-1.5 bg-[#ffffff] rounded-2xl border border-[#C18A32]/40 shadow-sm">
            <button
              onClick={() => setActiveMediaTab("images")}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-serif text-sm font-bold transition-all ${
                activeMediaTab === "images"
                  ? "bg-[#650D1B] text-[#ffffff] shadow-sm"
                  : "text-[#650D1B] hover:bg-[#f4f4f5]"
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Images</span>
            </button>

            <button
              onClick={() => setActiveMediaTab("videos")}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-serif text-sm font-bold transition-all ${
                activeMediaTab === "videos"
                  ? "bg-[#650D1B] text-[#ffffff] shadow-sm"
                  : "text-[#650D1B] hover:bg-[#f4f4f5]"
              }`}
            >
              <PlayCircle className="w-4 h-4" />
              <span>Videos</span>
            </button>
          </div>
          <span className="hidden sm:block h-[1px] w-20 bg-[#C18A32]/50" />
        </div>
      </section>

      )}

      {activeMediaTab === "images" && (
        <section className="space-y-7 py-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#dfcdb9] pb-5">
            <h2 className="font-serif text-3xl font-semibold text-[#590f1e]" aria-live="polite">
              {filteredItems.length} {filteredItems.length === 1 ? "design" : "designs"}
            </h2>
            <label className="flex max-w-full flex-wrap items-center gap-3 text-sm font-semibold">
              Category
              <select value={activeCategory} className="min-h-12 max-w-full rounded-md border border-[#bb9764] bg-white px-3"
                onChange={event => {
                  setLightboxOpen(false);
                  const id = event.target.value;
                  router.push(id === "all" ? "/gallery" : "/gallery?cat=" + id, { scroll: false });
                }}>
                {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.label}</option>)}
              </select>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:gap-x-7">
            {filteredItems.map((item, idx) => (
              <article key={item.id} className="flex flex-col items-start">
                <button className="group w-full text-left" onClick={() => { setLightboxIndex(idx); setLightboxOpen(true); }}>
                  <span className="relative block aspect-[3/2] overflow-hidden rounded-md bg-[#f9f2e7]">
                    <Image src={item.illustration ?? item.image} alt="" fill unoptimized className="object-cover motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-105" />
                  </span>
                  {item.illustration && <span className="mt-3 block text-xs font-medium text-[#825525]">AI design illustration</span>}
                  <span className="mb-2 mt-2 block font-serif text-xl font-semibold leading-tight text-[#590f1e] sm:text-2xl">{item.title}</span>
                </button>
                <a href={"https://wa.me/918595355297?text=" + encodeURIComponent("Hello, I would like to discuss this style: " + item.title)}
                  className="mt-auto inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#590f1e] hover:underline">
                  <MessageCircle size={16} /> Discuss design
                </a>
              </article>
            ))}
          </div>
        </section>
      )}

      {activeMediaTab === "videos" && videos.length > 0 && (
      <section className="px-4 sm:px-6 lg:px-8 pt-6">
        <div className="max-w-7xl mx-auto space-y-10">
          <SectionHeading
            subtitle={galleryData.featuredVideos.sectionSubtitle}
            title={galleryData.featuredVideos.title}
            description={galleryData.featuredVideos.subtitle}
            showDivider
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {videos.map((vid) => (
              <div
                key={vid.id}
                onClick={() => handleOpenVideo(vid)}
                className="bg-[#ffffff] rounded-3xl border-2 border-[#C18A32]/40 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer group flex flex-col"
              >
                {/* Video Thumbnail with Play Button & Duration */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-black/10">
                  <Image
                    src={vid.thumbnail}
                    alt={vid.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Play Button Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/20 transition-colors">
                    <div className="w-12 h-12 rounded-full bg-white/90 border-2 border-[#C18A32] shadow-lg flex items-center justify-center text-[#650D1B] group-hover:scale-110 group-hover:bg-[#650D1B] group-hover:text-white transition-all">
                      <Play className="w-5 h-5 ml-0.5 fill-current" />
                    </div>
                  </div>

                  {/* Duration Badge Bottom Right */}
                  <span className="absolute bottom-2 right-2 bg-black/75 text-white text-[11px] font-mono font-semibold px-2 py-0.5 rounded shadow">
                    {vid.duration}
                  </span>
                </div>

                {/* Video Details */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#650D1B] group-hover:text-[#4A101B]">
                      {vid.title}
                    </h3>
                    <p className="text-xs text-[#65564E] mt-1">{vid.subtitle}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C18A32] mt-3 group-hover:text-[#650D1B]">
                    <span>Watch Video</span>
                    <span>→</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}
      </div>

      {/* Global Modals */}
      <GalleryLightbox
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        images={lightboxImages}
        currentIndex={lightboxIndex}
        onNext={() => setLightboxIndex((prev) => (prev + 1) % lightboxImages.length)}
        onPrev={() =>
          setLightboxIndex((prev) => (prev - 1 + lightboxImages.length) % lightboxImages.length)
        }
      />

      <VideoModal
        isOpen={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
        video={selectedVideo}
      />
    </div>
  );
}
